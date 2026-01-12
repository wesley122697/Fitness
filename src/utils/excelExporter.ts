import * as XLSX from 'xlsx';
import type {
  ExcelData,
  WorkoutSession,
  Machine,
  UserProfile,
  PlannedSession,
  ExcelSessionRow
} from '../types';
import { validateForExport } from './excelValidator';

// Export all data to a new Excel file
export function exportToExcel(data: ExcelData): Blob {
  const workbook = XLSX.utils.book_new();

  // Create Sessions sheet
  const sessionsData = sessionsToRows(data.sessions);
  const sessionsSheet = XLSX.utils.json_to_sheet(sessionsData);
  setColumnWidths(sessionsSheet, [
    { wch: 12 },  // Date
    { wch: 20 },  // Machine
    { wch: 25 },  // Exercise
    { wch: 6 },   // Sets
    { wch: 6 },   // Reps
    { wch: 8 },   // Weight
    { wch: 15 },  // MuscleGroup
    { wch: 30 },  // Notes
    { wch: 10 }, // Completed
    { wch: 36 }   // SessionID
  ]);
  XLSX.utils.book_append_sheet(workbook, sessionsSheet, 'Sessions');

  // Create Machines sheet
  if (data.machines.length > 0) {
    const machinesData = machinesToRows(data.machines);
    const machinesSheet = XLSX.utils.json_to_sheet(machinesData);
    setColumnWidths(machinesSheet, [
      { wch: 20 },  // MachineName
      { wch: 15 },  // MuscleGroup
      { wch: 20 },  // Location
      { wch: 10 }   // Available
    ]);
    XLSX.utils.book_append_sheet(workbook, machinesSheet, 'Machines');
  }

  // Create UserProfile sheet if available
  if (data.userProfile) {
    const profileData = profileToRows(data.userProfile);
    const profileSheet = XLSX.utils.json_to_sheet(profileData);
    setColumnWidths(profileSheet, [
      { wch: 15 },  // Field
      { wch: 30 }   // Value
    ]);
    XLSX.utils.book_append_sheet(workbook, profileSheet, 'UserProfile');
  }

  // Write to blob
  const wbout = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  return new Blob([wbout], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

// Add a new session to existing Excel data
export function addSessionToExcelData(
  existingData: ExcelData,
  plannedSession: PlannedSession
): ExcelData {
  // Generate a unique session ID
  const sessionId = generateSessionId();

  // Create workout session from planned session
  const newSession: WorkoutSession = {
    id: sessionId,
    date: plannedSession.date,
    exercises: plannedSession.exercises.map(e => ({
      name: e.exercise,
      machine: e.machine,
      sets: e.sets,
      reps: e.reps,
      weight: e.weight,
      date: plannedSession.date,
      muscleGroup: e.muscleGroup,
      completed: true
    })),
    notes: `Focus: ${plannedSession.targetMuscleGroups.join(', ')}`,
    completed: true,
    duration: plannedSession.estimatedDuration
  };

  // Add to sessions (at the beginning for most recent first)
  const updatedSessions = [newSession, ...existingData.sessions];

  // Update machines if any new ones were used
  const updatedMachines = [...existingData.machines];
  for (const exercise of plannedSession.exercises) {
    if (!updatedMachines.find(m => m.name === exercise.machine)) {
      updatedMachines.push({
        name: exercise.machine,
        muscleGroup: exercise.muscleGroup,
        available: true
      });
    }
  }

  // Update raw session rows for consistency
  const newRows = plannedSession.exercises.map(e => ({
    Date: plannedSession.date,
    Machine: e.machine,
    Exercise: e.exercise,
    Sets: e.sets,
    Reps: e.reps,
    Weight: e.weight,
    MuscleGroup: e.muscleGroup,
    Notes: e.notes || '',
    Completed: true,
    SessionID: sessionId
  }));

  return {
    sessions: updatedSessions,
    machines: updatedMachines,
    userProfile: existingData.userProfile,
    rawSessionRows: [...newRows, ...existingData.rawSessionRows]
  };
}

// Download Excel file
export function downloadExcel(data: ExcelData, filename?: string): void {
  const validation = validateForExport(data.sessions);

  if (!validation.valid) {
    console.error('Export validation failed:', validation.errors);
    throw new Error(`Cannot export: ${validation.errors.map(e => e.message).join(', ')}`);
  }

  const blob = exportToExcel(data);
  const url = URL.createObjectURL(blob);

  const defaultFilename = `WorkoutLog_${new Date().toISOString().split('T')[0]}.xlsx`;
  const link = document.createElement('a');
  link.href = url;
  link.download = filename || defaultFilename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Clean up
  setTimeout(() => URL.revokeObjectURL(url), 100);
}

// Generate a downloadable template Excel file
export function generateTemplate(): Blob {
  const workbook = XLSX.utils.book_new();

  // Sample sessions data
  const sessionsData: ExcelSessionRow[] = [
    {
      Date: '2026-01-10',
      Machine: 'Bench Press',
      Exercise: 'Flat Bench Press',
      Sets: 4,
      Reps: 10,
      Weight: 135,
      MuscleGroup: 'Chest',
      Notes: 'Good form',
      Completed: true,
      SessionID: 'sample-001'
    },
    {
      Date: '2026-01-10',
      Machine: 'Cable Crossover',
      Exercise: 'High to Low Cable Fly',
      Sets: 3,
      Reps: 12,
      Weight: 40,
      MuscleGroup: 'Chest',
      Notes: '',
      Completed: true,
      SessionID: 'sample-001'
    },
    {
      Date: '2026-01-08',
      Machine: 'Lat Pulldown',
      Exercise: 'Wide Grip Pulldown',
      Sets: 4,
      Reps: 10,
      Weight: 100,
      MuscleGroup: 'Back',
      Notes: 'Increase weight next time',
      Completed: true,
      SessionID: 'sample-002'
    }
  ];

  const sessionsSheet = XLSX.utils.json_to_sheet(sessionsData);
  setColumnWidths(sessionsSheet, [
    { wch: 12 }, { wch: 20 }, { wch: 25 }, { wch: 6 },
    { wch: 6 }, { wch: 8 }, { wch: 15 }, { wch: 30 },
    { wch: 10 }, { wch: 36 }
  ]);
  XLSX.utils.book_append_sheet(workbook, sessionsSheet, 'Sessions');

  // Sample machines data
  const machinesData = [
    { MachineName: 'Bench Press', MuscleGroup: 'Chest', Location: 'Main Floor', Available: true },
    { MachineName: 'Cable Crossover', MuscleGroup: 'Chest', Location: 'Main Floor', Available: true },
    { MachineName: 'Lat Pulldown', MuscleGroup: 'Back', Location: 'Main Floor', Available: true },
    { MachineName: 'Seated Row', MuscleGroup: 'Back', Location: 'Main Floor', Available: true },
    { MachineName: 'Leg Press', MuscleGroup: 'Legs', Location: 'Leg Area', Available: true },
    { MachineName: 'Squat Rack', MuscleGroup: 'Legs', Location: 'Free Weights', Available: true },
    { MachineName: 'Shoulder Press', MuscleGroup: 'Shoulders', Location: 'Main Floor', Available: true },
    { MachineName: 'Bicep Curl Machine', MuscleGroup: 'Biceps', Location: 'Main Floor', Available: true },
    { MachineName: 'Tricep Pushdown', MuscleGroup: 'Triceps', Location: 'Cable Area', Available: true }
  ];

  const machinesSheet = XLSX.utils.json_to_sheet(machinesData);
  setColumnWidths(machinesSheet, [
    { wch: 20 }, { wch: 15 }, { wch: 20 }, { wch: 10 }
  ]);
  XLSX.utils.book_append_sheet(workbook, machinesSheet, 'Machines');

  // Sample user profile
  const profileData = [
    { Field: 'name', Value: 'Your Name' },
    { Field: 'age', Value: 30 },
    { Field: 'weight', Value: 170 },
    { Field: 'height', Value: 70 },
    { Field: 'experience', Value: 'intermediate' },
    { Field: 'goals', Value: 'strength,hypertrophy' },
    { Field: 'workoutDays', Value: 4 },
    { Field: 'focusAreas', Value: 'Chest,Back,Legs' }
  ];

  const profileSheet = XLSX.utils.json_to_sheet(profileData);
  setColumnWidths(profileSheet, [{ wch: 15 }, { wch: 30 }]);
  XLSX.utils.book_append_sheet(workbook, profileSheet, 'UserProfile');

  const wbout = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  return new Blob([wbout], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

// Download the template
export function downloadTemplate(): void {
  const blob = generateTemplate();
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = 'WorkoutLog_Template.xlsx';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  setTimeout(() => URL.revokeObjectURL(url), 100);
}

// Convert sessions to flat rows for Excel export
function sessionsToRows(sessions: WorkoutSession[]): ExcelSessionRow[] {
  const rows: ExcelSessionRow[] = [];

  for (const session of sessions) {
    for (const exercise of session.exercises) {
      rows.push({
        Date: session.date,
        Machine: exercise.machine || '',
        Exercise: exercise.name,
        Sets: exercise.sets,
        Reps: exercise.reps,
        Weight: exercise.weight,
        MuscleGroup: exercise.muscleGroup || '',
        Notes: exercise === session.exercises[0] ? (session.notes || '') : '',
        Completed: session.completed !== false,
        SessionID: session.id
      });
    }
  }

  // Sort by date (newest first)
  rows.sort((a, b) => {
    const dateA = new Date(a.Date).getTime();
    const dateB = new Date(b.Date).getTime();
    return dateB - dateA;
  });

  return rows;
}

// Convert machines to rows for Excel export
function machinesToRows(machines: Machine[]): Array<{
  MachineName: string;
  MuscleGroup: string;
  Location: string;
  Available: boolean;
}> {
  return machines.map(m => ({
    MachineName: m.name,
    MuscleGroup: m.muscleGroup,
    Location: m.location || '',
    Available: m.available !== false
  }));
}

// Convert user profile to key-value rows
function profileToRows(profile: Partial<UserProfile>): Array<{ Field: string; Value: string | number }> {
  const rows: Array<{ Field: string; Value: string | number }> = [];

  if (profile.name) rows.push({ Field: 'name', Value: profile.name });
  if (profile.age) rows.push({ Field: 'age', Value: profile.age });
  if (profile.weight) rows.push({ Field: 'weight', Value: profile.weight });
  if (profile.height) rows.push({ Field: 'height', Value: profile.height });
  if (profile.experience) rows.push({ Field: 'experience', Value: profile.experience });
  if (profile.goals) rows.push({ Field: 'goals', Value: profile.goals.join(',') });
  if (profile.preferences?.workoutDays) {
    rows.push({ Field: 'workoutDays', Value: profile.preferences.workoutDays });
  }
  if (profile.preferences?.focusAreas) {
    rows.push({ Field: 'focusAreas', Value: profile.preferences.focusAreas.join(',') });
  }

  return rows;
}

// Set column widths for better readability
function setColumnWidths(sheet: XLSX.WorkSheet, widths: Array<{ wch: number }>): void {
  sheet['!cols'] = widths;
}

// Generate unique session ID
function generateSessionId(): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return `${timestamp}-${random}`;
}

// Create empty Excel data structure
export function createEmptyExcelData(): ExcelData {
  return {
    sessions: [],
    machines: [],
    userProfile: undefined,
    rawSessionRows: []
  };
}
