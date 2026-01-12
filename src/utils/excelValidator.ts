import type * as XLSX from 'xlsx';
import type {
  ValidationResult,
  ValidationError,
  ValidationWarning,
  ExcelSessionRow
} from '../types';
import { REQUIRED_SESSION_COLUMNS } from './excelParser';

// Validate overall Excel workbook structure
export function validateExcelStructure(workbook: XLSX.WorkBook): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: ValidationWarning[] = [];

  // V001: Check for Sessions sheet
  if (!workbook.SheetNames.includes('Sessions')) {
    errors.push({
      type: 'MISSING_SHEET',
      sheet: 'Sessions',
      message: "Missing required sheet 'Sessions'. Your Excel file must have a sheet named 'Sessions' containing your workout data.",
      fatal: true
    });
    return { valid: false, errors, warnings };
  }

  // Get Sessions sheet and its headers
  const sessionsSheet = workbook.Sheets['Sessions'];
  const headers = getSheetHeaders(sessionsSheet);

  // V002-V007: Check for required columns
  for (const column of REQUIRED_SESSION_COLUMNS) {
    if (!headers.includes(column)) {
      errors.push({
        type: 'MISSING_COLUMN',
        sheet: 'Sessions',
        column,
        message: `Missing required column '${column}' in sheet 'Sessions'. Please add this column to your spreadsheet.`,
        fatal: true
      });
    }
  }

  // Check if there's any data (V013)
  const range = sessionsSheet['!ref'];
  if (!range || getRowCount(range) < 2) {
    errors.push({
      type: 'EMPTY_DATA',
      sheet: 'Sessions',
      message: "The 'Sessions' sheet has no data rows. Please add at least one workout entry.",
      fatal: true
    });
  }

  // Warn about optional sheets
  if (!workbook.SheetNames.includes('Machines')) {
    warnings.push({
      type: 'MISSING_OPTIONAL_SHEET',
      sheet: 'Machines',
      message: "No 'Machines' sheet found. Machine list will be derived from your workout history."
    });
  }

  if (!workbook.SheetNames.includes('UserProfile')) {
    warnings.push({
      type: 'MISSING_OPTIONAL_SHEET',
      sheet: 'UserProfile',
      message: "No 'UserProfile' sheet found. Please set up your profile in the app for better recommendations."
    });
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings
  };
}

// Validate individual session rows
export function validateSessionRows(rows: ExcelSessionRow[]): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: ValidationWarning[] = [];

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const rowNum = i + 2; // Excel rows are 1-indexed, plus header row

    // V008: Validate date
    if (!isValidDate(row.Date)) {
      warnings.push({
        type: 'INVALID_DATE',
        sheet: 'Sessions',
        row: rowNum,
        message: `Invalid date in row ${rowNum}: "${row.Date}". This row will be skipped.`
      });
    }

    // Check for future dates
    if (isValidDate(row.Date) && isFutureDate(row.Date)) {
      warnings.push({
        type: 'FUTURE_DATE',
        sheet: 'Sessions',
        row: rowNum,
        message: `Future date detected in row ${rowNum}: "${row.Date}". Is this intentional?`
      });
    }

    // V009: Validate sets
    const sets = Number(row.Sets);
    if (isNaN(sets) || sets < 1 || sets > 20 || !Number.isInteger(sets)) {
      warnings.push({
        type: 'INVALID_SETS',
        sheet: 'Sessions',
        row: rowNum,
        message: `Invalid sets value in row ${rowNum}: "${row.Sets}". Expected integer 1-20.`
      });
    }

    // V010: Validate reps
    const reps = Number(row.Reps);
    if (isNaN(reps) || reps < 1 || reps > 100 || !Number.isInteger(reps)) {
      warnings.push({
        type: 'INVALID_REPS',
        sheet: 'Sessions',
        row: rowNum,
        message: `Invalid reps value in row ${rowNum}: "${row.Reps}". Expected integer 1-100.`
      });
    }

    // V011: Validate weight
    const weight = Number(row.Weight);
    if (isNaN(weight) || weight < 0 || weight > 2000) {
      warnings.push({
        type: 'INVALID_WEIGHT',
        sheet: 'Sessions',
        row: rowNum,
        message: `Invalid weight value in row ${rowNum}: "${row.Weight}". Expected number 0-2000.`
      });
    }

    // V012: Check for empty required fields
    if (!row.Machine || String(row.Machine).trim() === '') {
      warnings.push({
        type: 'EMPTY_REQUIRED',
        sheet: 'Sessions',
        row: rowNum,
        message: `Empty 'Machine' value in row ${rowNum}. This row may not be processed correctly.`
      });
    }

    if (!row.Exercise || String(row.Exercise).trim() === '') {
      warnings.push({
        type: 'EMPTY_REQUIRED',
        sheet: 'Sessions',
        row: rowNum,
        message: `Empty 'Exercise' value in row ${rowNum}. This row may not be processed correctly.`
      });
    }

    // Validate string lengths
    if (row.Machine && String(row.Machine).length > 100) {
      warnings.push({
        type: 'VALUE_TOO_LONG',
        sheet: 'Sessions',
        row: rowNum,
        message: `Machine name in row ${rowNum} exceeds 100 characters.`
      });
    }

    if (row.Exercise && String(row.Exercise).length > 100) {
      warnings.push({
        type: 'VALUE_TOO_LONG',
        sheet: 'Sessions',
        row: rowNum,
        message: `Exercise name in row ${rowNum} exceeds 100 characters.`
      });
    }

    if (row.Notes && String(row.Notes).length > 500) {
      warnings.push({
        type: 'VALUE_TOO_LONG',
        sheet: 'Sessions',
        row: rowNum,
        message: `Notes in row ${rowNum} exceed 500 characters. They will be truncated.`
      });
    }
  }

  return { valid: errors.length === 0, errors, warnings };
}

// Validate data before export
export function validateForExport(sessions: import('../types').WorkoutSession[]): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: ValidationWarning[] = [];

  if (sessions.length === 0) {
    errors.push({
      type: 'EMPTY_DATA',
      message: 'No sessions to export.',
      fatal: true
    });
    return { valid: false, errors, warnings };
  }

  for (const session of sessions) {
    if (!session.id) {
      warnings.push({
        type: 'MISSING_ID',
        message: `Session on ${session.date} has no ID. One will be generated.`
      });
    }

    if (!session.date) {
      errors.push({
        type: 'INVALID_DATA',
        message: 'Session found with no date.',
        fatal: true
      });
    }

    if (session.exercises.length === 0) {
      warnings.push({
        type: 'EMPTY_SESSION',
        message: `Session on ${session.date} has no exercises.`
      });
    }

    for (const exercise of session.exercises) {
      if (!exercise.machine) {
        errors.push({
          type: 'INVALID_DATA',
          message: `Exercise "${exercise.name}" in session ${session.date} has no machine.`,
          fatal: true
        });
      }

      if (!exercise.name) {
        errors.push({
          type: 'INVALID_DATA',
          message: `Exercise in session ${session.date} has no name.`,
          fatal: true
        });
      }
    }
  }

  // Check for duplicate session IDs
  const ids = sessions.map(s => s.id).filter(Boolean);
  const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
  if (duplicates.length > 0) {
    warnings.push({
      type: 'DUPLICATE_IDS',
      message: `Duplicate session IDs found: ${[...new Set(duplicates)].join(', ')}. They will be made unique.`
    });
  }

  return {
    valid: errors.filter(e => e.fatal).length === 0,
    errors,
    warnings
  };
}

// Helper: Get headers from a worksheet
function getSheetHeaders(sheet: XLSX.WorkSheet): string[] {
  const headers: string[] = [];
  const range = sheet['!ref'];

  if (!range) return headers;

  // Parse the range to get the column count
  const match = range.match(/([A-Z]+)(\d+):([A-Z]+)(\d+)/);
  if (!match) return headers;

  const startCol = columnToNumber(match[1]);
  const endCol = columnToNumber(match[3]);

  for (let col = startCol; col <= endCol; col++) {
    const cellAddress = numberToColumn(col) + '1';
    const cell = sheet[cellAddress];
    if (cell && cell.v) {
      headers.push(String(cell.v).trim());
    }
  }

  return headers;
}

// Helper: Get row count from range
function getRowCount(range: string): number {
  const match = range.match(/([A-Z]+)(\d+):([A-Z]+)(\d+)/);
  if (!match) return 0;
  return parseInt(match[4]) - parseInt(match[2]) + 1;
}

// Helper: Convert column letter to number
function columnToNumber(col: string): number {
  let num = 0;
  for (let i = 0; i < col.length; i++) {
    num = num * 26 + col.charCodeAt(i) - 64;
  }
  return num;
}

// Helper: Convert number to column letter
function numberToColumn(num: number): string {
  let col = '';
  while (num > 0) {
    const remainder = (num - 1) % 26;
    col = String.fromCharCode(65 + remainder) + col;
    num = Math.floor((num - 1) / 26);
  }
  return col;
}

// Helper: Check if date is valid
function isValidDate(date: string | Date): boolean {
  if (date instanceof Date) {
    return !isNaN(date.getTime());
  }

  const parsed = new Date(date);
  return !isNaN(parsed.getTime());
}

// Helper: Check if date is in the future
function isFutureDate(date: string | Date): boolean {
  const parsed = date instanceof Date ? date : new Date(date);
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  return parsed > today;
}
