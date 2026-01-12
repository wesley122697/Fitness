export interface Exercise {
  name: string;
  sets: number;
  reps: number;
  weight: number;
  date: string;
  rir?: number; // Reps in reserve (0-4)
  actualReps?: number; // Actual reps performed (may differ from target)
}

export interface WorkoutSession {
  id: string;
  date: string;
  exercises: Exercise[];
  duration?: number;
  notes?: string;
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
  substitutions?: Map<string, string[]>; // Exercise name -> alternative exercises
  readinessContext?: string; // Human-readable readiness explanation
}

// Soreness tracking
export interface SorenessLog {
  id: string;
  date: string;
  muscleGroups: {
    [key: string]: number; // muscle group -> soreness level (0-4)
  };
}

// Non-lifting activities (basketball, StairMaster, etc.)
export interface ActivityLog {
  id: string;
  date: string;
  activityType: 'basketball' | 'stairmaster' | 'running' | 'cycling' | 'swimming' | 'walking' | 'sports' | 'other';
  durationMinutes: number;
  effort: 'light' | 'moderate' | 'hard'; // 1-3 scale
  notes?: string;
}

// Exercise library definition
export interface ExerciseDefinition {
  id: string;
  name: string;
  equipment: 'machine' | 'cable' | 'barbell' | 'dumbbell' | 'bodyweight' | 'other';
  primaryMuscles: string[]; // e.g., ['chest', 'triceps']
  secondaryMuscles: string[];
  movementPattern: 'push' | 'pull' | 'legs' | 'core' | 'isolation';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  instructions?: string;
}

// Readiness score per muscle group
export interface ReadinessScore {
  muscleGroup: string;
  score: number; // 0-100, where 100 = fully ready
  factors: {
    recoverySince0to24h: number; // volume in last 0-24h
    recoverySince24to48h: number; // volume in last 24-48h
    recoverySince48to72h: number; // volume in last 48-72h
    averageSoreness: number; // 0-4
    activityLoad: number; // from basketball, StairMaster, etc.
  };
  recommendation: 'ready' | 'caution' | 'rest';
}

// Rest timer configuration
export interface TimerConfig {
  defaultRestSeconds: number;
  autoStart: boolean;
  soundEnabled: boolean;
}

// KPI metrics for insights
export interface KPIMetrics {
  period: 'week' | 'month';
  startDate: string;
  endDate: string;

  // Training metrics
  totalSessions: number;
  currentStreak: number;
  adherenceRate: number; // 0-100%

  // Volume metrics per muscle group
  setsPerMuscleGroup: { [key: string]: number };

  // Progress metrics
  progressPerExercise: {
    [exerciseName: string]: {
      sessions: number;
      repPRs: number;
      topSetReps: number;
      topSetWeight: number;
      e1RM?: number; // Estimated 1RM
      trend: 'improving' | 'plateau' | 'declining';
    };
  };

  // Fatigue signals
  averageSorenessPerMuscle: { [key: string]: number };
  readinessTrend: 'improving' | 'stable' | 'declining';

  // Activity summaries
  basketballMinutesLast7Days: number;
  basketballMinutesLast28Days: number;
  stairmasterMinutesLast7Days: number;
  stairmasterMinutesLast28Days: number;
}

// Individual insight
export interface KeyInsight {
  id: string;
  type: 'plateau' | 'deload' | 'imbalance' | 'overload' | 'recovery' | 'progress' | 'warning';
  severity: 'info' | 'warning' | 'critical';
  title: string;
  description: string;
  recommendation?: string;
}

// User preferences extension
export interface UserPreferences extends UserProfile {
  timerConfig?: TimerConfig;
  defaultRestSeconds?: number;
  unavailableMachines?: string[]; // Exercise IDs that are unavailable
  painFlags?: {
    muscleGroup: string;
    since: string;
    notes?: string;
  }[];
}
