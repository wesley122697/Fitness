import type { UserProfile, WorkoutSession } from '../types';

const STORAGE_KEYS = {
  USER_PROFILE: 'fitness_user_profile',
  WORKOUT_HISTORY: 'fitness_workout_history',
};

export const storage = {
  getUserProfile: (): UserProfile | null => {
    const data = localStorage.getItem(STORAGE_KEYS.USER_PROFILE);
    return data ? JSON.parse(data) : null;
  },

  saveUserProfile: (profile: UserProfile): void => {
    localStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(profile));
  },

  getWorkoutHistory: (): WorkoutSession[] => {
    const data = localStorage.getItem(STORAGE_KEYS.WORKOUT_HISTORY);
    return data ? JSON.parse(data) : [];
  },

  saveWorkoutHistory: (history: WorkoutSession[]): void => {
    localStorage.setItem(STORAGE_KEYS.WORKOUT_HISTORY, JSON.stringify(history));
  },

  addWorkoutSession: (session: WorkoutSession): void => {
    const history = storage.getWorkoutHistory();
    history.push(session);
    storage.saveWorkoutHistory(history);
  },

  clearAllData: (): void => {
    localStorage.removeItem(STORAGE_KEYS.USER_PROFILE);
    localStorage.removeItem(STORAGE_KEYS.WORKOUT_HISTORY);
  },
};
