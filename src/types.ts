export interface Exercise {
  name: string;
  sets: number;
  reps: number;
  weight: number;
  date: string;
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
}
