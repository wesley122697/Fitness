import * as XLSX from 'xlsx';
import type {
  ExcelData,
  ExcelSessionRow,
  WorkoutSession,
  Exercise,
  Machine,
  MuscleGroup,
  UserProfile
} from '../types';
import { validateExcelStructure, validateSessionRows } from './excelValidator';

// Required columns for Sessions sheet
export const REQUIRED_SESSION_COLUMNS = ['Date', 'Machine', 'Exercise', 'Sets', 'Reps', 'Weight'];
export const OPTIONAL_SESSION_COLUMNS = ['MuscleGroup', 'Notes', 'Completed', 'SessionID'];

// Parse Excel file and return structured data
export async function parseExcelFile(file: File): Promise<{ data: ExcelData | null; validation: import('../types').ValidationResult }> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const workbook = XLSX.read(arrayBuffer, { type: 'array', cellDates: true });

    // Validate structure first
    const validation = validateExcelStructure(workbook);

    if (!validation.valid) {
      return { data: null, validation };
    }

    // Parse sessions sheet
    const sessionsSheet = workbook.Sheets['Sessions'];
    const rawRows = XLSX.utils.sheet_to_json<ExcelSessionRow>(sessionsSheet, {
      raw: false,
      dateNF: 'yyyy-mm-dd'
    });

    // Validate row data
    const rowValidation = validateSessionRows(rawRows);
    validation.errors.push(...rowValidation.errors);
    validation.warnings.push(...rowValidation.warnings);

    if (rowValidation.errors.some(e => e.fatal)) {
      validation.valid = false;
      return { data: null, validation };
    }

    // Transform to internal model
    const sessions = transformRowsToSessions(rawRows);

    // Parse optional machines sheet
    let machines: Machine[] = [];
    if (workbook.SheetNames.includes('Machines')) {
      machines = parseMachinesSheet(workbook.Sheets['Machines']);
    } else {
      // Derive machines from session data
      machines = deriveMachinesFromSessions(sessions);
    }

    // Parse optional user profile sheet
    let userProfile: Partial<UserProfile> | undefined;
    if (workbook.SheetNames.includes('UserProfile')) {
      userProfile = parseUserProfileSheet(workbook.Sheets['UserProfile']);
    }

    return {
      data: {
        sessions,
        machines,
        userProfile,
        rawSessionRows: rawRows
      },
      validation
    };
  } catch (error) {
    return {
      data: null,
      validation: {
        valid: false,
        errors: [{
          type: 'PARSE_ERROR',
          message: `Failed to parse Excel file: ${error instanceof Error ? error.message : 'Unknown error'}`,
          fatal: true
        }],
        warnings: []
      }
    };
  }
}

// Transform flat Excel rows into grouped WorkoutSessions
function transformRowsToSessions(rows: ExcelSessionRow[]): WorkoutSession[] {
  const sessionMap = new Map<string, WorkoutSession>();

  for (const row of rows) {
    const dateStr = normalizeDate(row.Date);
    const sessionId = row.SessionID || dateStr;

    if (!sessionMap.has(sessionId)) {
      sessionMap.set(sessionId, {
        id: sessionId,
        date: dateStr,
        exercises: [],
        notes: '',
        completed: true
      });
    }

    const session = sessionMap.get(sessionId)!;

    const exercise: Exercise = {
      name: row.Exercise,
      machine: row.Machine,
      sets: Number(row.Sets) || 0,
      reps: Number(row.Reps) || 0,
      weight: Number(row.Weight) || 0,
      date: dateStr,
      muscleGroup: normalizeMuscleGroup(row.MuscleGroup),
      completed: row.Completed !== false
    };

    session.exercises.push(exercise);

    if (row.Notes && !session.notes?.includes(row.Notes)) {
      session.notes = session.notes ? `${session.notes}; ${row.Notes}` : row.Notes;
    }

    if (row.Completed === false) {
      session.completed = false;
    }
  }

  // Sort sessions by date (most recent first)
  return Array.from(sessionMap.values()).sort((a, b) =>
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );
}

// Parse Machines sheet
function parseMachinesSheet(sheet: XLSX.WorkSheet): Machine[] {
  const rows = XLSX.utils.sheet_to_json<{
    MachineName: string;
    MuscleGroup: string;
    Location?: string;
    Available?: boolean;
  }>(sheet);

  return rows.map(row => ({
    name: row.MachineName,
    muscleGroup: normalizeMuscleGroup(row.MuscleGroup) || 'Full Body',
    location: row.Location,
    available: row.Available !== false
  }));
}

// Parse UserProfile sheet (key-value format)
function parseUserProfileSheet(sheet: XLSX.WorkSheet): Partial<UserProfile> {
  const rows = XLSX.utils.sheet_to_json<{ Field: string; Value: string | number }>(sheet);
  const profile: Partial<UserProfile> = {};

  for (const row of rows) {
    const field = row.Field?.toLowerCase();
    const value = row.Value;

    switch (field) {
      case 'name':
        profile.name = String(value);
        break;
      case 'age':
        profile.age = Number(value);
        break;
      case 'weight':
        profile.weight = Number(value);
        break;
      case 'height':
        profile.height = Number(value);
        break;
      case 'experience':
        if (['beginner', 'intermediate', 'advanced'].includes(String(value).toLowerCase())) {
          profile.experience = String(value).toLowerCase() as UserProfile['experience'];
        }
        break;
      case 'goals':
        profile.goals = String(value).split(',').map(g => g.trim());
        break;
      case 'workoutdays':
        if (!profile.preferences) profile.preferences = { workoutDays: 3, focusAreas: [] };
        profile.preferences.workoutDays = Number(value);
        break;
      case 'focusareas':
        if (!profile.preferences) profile.preferences = { workoutDays: 3, focusAreas: [] };
        profile.preferences.focusAreas = String(value).split(',').map(a => a.trim());
        break;
    }
  }

  return profile;
}

// Derive machines from session history when no Machines sheet exists
function deriveMachinesFromSessions(sessions: WorkoutSession[]): Machine[] {
  const machineMap = new Map<string, Machine>();

  for (const session of sessions) {
    for (const exercise of session.exercises) {
      if (exercise.machine && !machineMap.has(exercise.machine)) {
        machineMap.set(exercise.machine, {
          name: exercise.machine,
          muscleGroup: exercise.muscleGroup || inferMuscleGroup(exercise.machine, exercise.name),
          available: true,
          exercises: []
        });
      }

      // Add exercise to machine's exercise list
      if (exercise.machine) {
        const machine = machineMap.get(exercise.machine)!;
        if (!machine.exercises?.includes(exercise.name)) {
          machine.exercises = machine.exercises || [];
          machine.exercises.push(exercise.name);
        }
      }
    }
  }

  return Array.from(machineMap.values());
}

// Normalize date to YYYY-MM-DD string
function normalizeDate(date: string | Date): string {
  if (date instanceof Date) {
    return date.toISOString().split('T')[0];
  }

  // Try to parse various date formats
  const parsed = new Date(date);
  if (!isNaN(parsed.getTime())) {
    return parsed.toISOString().split('T')[0];
  }

  // Return as-is if can't parse
  return String(date);
}

// Normalize muscle group string to enum value
function normalizeMuscleGroup(value?: string): MuscleGroup | undefined {
  if (!value) return undefined;

  const normalized = value.trim().toLowerCase();
  const muscleGroups: MuscleGroup[] = [
    'Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps',
    'Legs', 'Core', 'Glutes', 'Calves', 'Forearms', 'Full Body'
  ];

  for (const mg of muscleGroups) {
    if (mg.toLowerCase() === normalized) {
      return mg;
    }
  }

  // Try partial matches
  if (normalized.includes('chest') || normalized.includes('pec')) return 'Chest';
  if (normalized.includes('back') || normalized.includes('lat')) return 'Back';
  if (normalized.includes('shoulder') || normalized.includes('delt')) return 'Shoulders';
  if (normalized.includes('bicep')) return 'Biceps';
  if (normalized.includes('tricep')) return 'Triceps';
  if (normalized.includes('leg') || normalized.includes('quad') || normalized.includes('ham')) return 'Legs';
  if (normalized.includes('core') || normalized.includes('ab')) return 'Core';
  if (normalized.includes('glute')) return 'Glutes';
  if (normalized.includes('calf') || normalized.includes('calve')) return 'Calves';
  if (normalized.includes('forearm')) return 'Forearms';

  return undefined;
}

// Infer muscle group from machine/exercise name
function inferMuscleGroup(machineName: string, exerciseName: string): MuscleGroup {
  const combined = `${machineName} ${exerciseName}`.toLowerCase();

  // Chest machines/exercises
  if (combined.includes('bench') || combined.includes('chest') || combined.includes('pec') ||
      combined.includes('fly') || combined.includes('press') && combined.includes('incline')) {
    return 'Chest';
  }

  // Back machines/exercises
  if (combined.includes('lat') || combined.includes('row') || combined.includes('pulldown') ||
      combined.includes('pull-up') || combined.includes('pullup') || combined.includes('cable row')) {
    return 'Back';
  }

  // Shoulder machines/exercises
  if (combined.includes('shoulder') || combined.includes('delt') || combined.includes('lateral') ||
      combined.includes('overhead press') || combined.includes('military')) {
    return 'Shoulders';
  }

  // Leg machines/exercises
  if (combined.includes('leg') || combined.includes('squat') || combined.includes('lunge') ||
      combined.includes('deadlift') || combined.includes('ham') || combined.includes('quad')) {
    return 'Legs';
  }

  // Biceps
  if (combined.includes('bicep') || combined.includes('curl') && !combined.includes('leg')) {
    return 'Biceps';
  }

  // Triceps
  if (combined.includes('tricep') || combined.includes('pushdown') || combined.includes('extension') &&
      !combined.includes('leg') && !combined.includes('back')) {
    return 'Triceps';
  }

  // Core
  if (combined.includes('ab') || combined.includes('crunch') || combined.includes('plank') || combined.includes('core')) {
    return 'Core';
  }

  // Calves
  if (combined.includes('calf') || combined.includes('calve')) {
    return 'Calves';
  }

  // Glutes
  if (combined.includes('glute') || combined.includes('hip thrust')) {
    return 'Glutes';
  }

  return 'Full Body';
}

// Get list of sheet names from file
export async function getSheetNames(file: File): Promise<string[]> {
  const arrayBuffer = await file.arrayBuffer();
  const workbook = XLSX.read(arrayBuffer, { type: 'array' });
  return workbook.SheetNames;
}
