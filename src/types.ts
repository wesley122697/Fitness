export interface Exercise {
  name: string;
  sets: number;
  reps: number;
  weight: number;
  date: string;
  machine?: string;
  muscleGroup?: MuscleGroup;
  completed?: boolean;
}

export interface WorkoutSession {
  id: string;
  date: string;
  exercises: Exercise[];
  duration?: number;
  notes?: string;
  completed?: boolean;
}

export interface UserProfile {
  name: string;
  age: number;
  weight: number;
  height: number;
  experience: 'beginner' | 'intermediate' | 'advanced';
  goals: string[];
  preferences?: {
    workoutDays: number;
    focusAreas: string[];
  };
}

export interface WorkoutRecommendation {
  suggestedExercises: Exercise[];
  reasoning: string;
  estimatedDuration: number;
  intensity: 'light' | 'moderate' | 'intense';
  focusAreas: string[];
  nextMachine?: Machine;
}

// Muscle group enum for categorization
export type MuscleGroup =
  | 'Chest'
  | 'Back'
  | 'Shoulders'
  | 'Biceps'
  | 'Triceps'
  | 'Legs'
  | 'Core'
  | 'Glutes'
  | 'Calves'
  | 'Forearms'
  | 'Full Body';

export const MUSCLE_GROUPS: MuscleGroup[] = [
  'Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps',
  'Legs', 'Core', 'Glutes', 'Calves', 'Forearms', 'Full Body'
];

// Machine/Equipment tracking
export interface Machine {
  name: string;
  muscleGroup: MuscleGroup;
  location?: string;
  available?: boolean;
  exercises?: string[];
}

// Excel data structures
export interface ExcelSessionRow {
  Date: string | Date;
  Machine: string;
  Exercise: string;
  Sets: number;
  Reps: number;
  Weight: number;
  MuscleGroup?: string;
  Notes?: string;
  Completed?: boolean;
  SessionID?: string;
}

export interface ExcelData {
  sessions: WorkoutSession[];
  machines: Machine[];
  userProfile?: Partial<UserProfile>;
  rawSessionRows: ExcelSessionRow[];
}

// Validation types
export type ValidationErrorType =
  | 'MISSING_SHEET'
  | 'MISSING_COLUMN'
  | 'INVALID_DATA'
  | 'PARSE_ERROR'
  | 'EMPTY_DATA';

export interface ValidationError {
  type: ValidationErrorType;
  sheet?: string;
  column?: string;
  row?: number;
  message: string;
  fatal: boolean;
}

export interface ValidationWarning {
  type: string;
  sheet?: string;
  row?: number;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
}

// Planned session for next workout
export interface PlannedExercise {
  machine: string;
  exercise: string;
  sets: number;
  reps: number;
  weight: number;
  muscleGroup: MuscleGroup;
  isNew: boolean;
  previousWeight?: number;
  notes?: string;
}

export interface PlannedSession {
  date: string;
  exercises: PlannedExercise[];
  estimatedDuration: number;
  intensity: 'light' | 'moderate' | 'intense';
  targetMuscleGroups: MuscleGroup[];
  reasoning: string;
}

// Recovery tracking
export type RecoveryStatus = 'READY' | 'ALMOST_READY' | 'RECOVERING';

export interface MuscleRecovery {
  muscleGroup: MuscleGroup;
  lastWorked: Date | null;
  hoursSince: number;
  status: RecoveryStatus;
}
