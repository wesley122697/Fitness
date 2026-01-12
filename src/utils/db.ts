/**
 * IndexedDB wrapper for offline-first fitness data storage
 * Replaces localStorage with more robust, structured storage
 */

import type {
  UserProfile,
  WorkoutSession,
  SorenessLog,
  ActivityLog,
  TimerConfig,
} from '../types';

const DB_NAME = 'FitnessTrackerDB';
const DB_VERSION = 1;

// Object store names
const STORES = {
  USER_PROFILE: 'userProfile',
  WORKOUTS: 'workouts',
  SORENESS: 'soreness',
  ACTIVITIES: 'activities',
  SETTINGS: 'settings',
} as const;

export interface AppData {
  userProfile: UserProfile | null;
  workouts: WorkoutSession[];
  soreness: SorenessLog[];
  activities: ActivityLog[];
  settings: {
    timerConfig?: TimerConfig;
    unavailableMachines?: string[];
  };
}

class FitnessDB {
  private dbPromise: Promise<IDBDatabase> | null = null;

  /**
   * Initialize and open the database
   */
  private async openDB(): Promise<IDBDatabase> {
    if (this.dbPromise) {
      return this.dbPromise;
    }

    this.dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => {
        reject(new Error('Failed to open database'));
      };

      request.onsuccess = () => {
        resolve(request.result);
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Create object stores if they don't exist
        if (!db.objectStoreNames.contains(STORES.USER_PROFILE)) {
          db.createObjectStore(STORES.USER_PROFILE);
        }

        if (!db.objectStoreNames.contains(STORES.WORKOUTS)) {
          const workoutStore = db.createObjectStore(STORES.WORKOUTS, {
            keyPath: 'id',
          });
          workoutStore.createIndex('date', 'date', { unique: false });
        }

        if (!db.objectStoreNames.contains(STORES.SORENESS)) {
          const sorenessStore = db.createObjectStore(STORES.SORENESS, {
            keyPath: 'id',
          });
          sorenessStore.createIndex('date', 'date', { unique: false });
        }

        if (!db.objectStoreNames.contains(STORES.ACTIVITIES)) {
          const activitiesStore = db.createObjectStore(STORES.ACTIVITIES, {
            keyPath: 'id',
          });
          activitiesStore.createIndex('date', 'date', { unique: false });
        }

        if (!db.objectStoreNames.contains(STORES.SETTINGS)) {
          db.createObjectStore(STORES.SETTINGS);
        }
      };
    });

    return this.dbPromise;
  }

  /**
   * Generic get operation
   */
  private async get<T>(storeName: string, key: string): Promise<T | null> {
    const db = await this.openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.get(key);

      request.onsuccess = () => {
        resolve(request.result || null);
      };
      request.onerror = () => {
        reject(new Error(`Failed to get ${key} from ${storeName}`));
      };
    });
  }

  /**
   * Generic put operation
   */
  private async put<T>(storeName: string, key: string, value: T): Promise<void> {
    const db = await this.openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.put(value, key);

      request.onsuccess = () => {
        resolve();
      };
      request.onerror = () => {
        reject(new Error(`Failed to put ${key} in ${storeName}`));
      };
    });
  }

  /**
   * Generic getAll operation
   */
  private async getAll<T>(storeName: string): Promise<T[]> {
    const db = await this.openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.getAll();

      request.onsuccess = () => {
        resolve(request.result || []);
      };
      request.onerror = () => {
        reject(new Error(`Failed to getAll from ${storeName}`));
      };
    });
  }

  /**
   * Generic delete operation
   */
  private async delete(storeName: string, key: string): Promise<void> {
    const db = await this.openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.delete(key);

      request.onsuccess = () => {
        resolve();
      };
      request.onerror = () => {
        reject(new Error(`Failed to delete ${key} from ${storeName}`));
      };
    });
  }

  /**
   * Generic clear operation
   */
  private async clear(storeName: string): Promise<void> {
    const db = await this.openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.clear();

      request.onsuccess = () => {
        resolve();
      };
      request.onerror = () => {
        reject(new Error(`Failed to clear ${storeName}`));
      };
    });
  }

  // ============ USER PROFILE ============
  async getUserProfile(): Promise<UserProfile | null> {
    return this.get<UserProfile>(STORES.USER_PROFILE, 'profile');
  }

  async saveUserProfile(profile: UserProfile): Promise<void> {
    return this.put(STORES.USER_PROFILE, 'profile', profile);
  }

  // ============ WORKOUTS ============
  async getWorkouts(): Promise<WorkoutSession[]> {
    return this.getAll<WorkoutSession>(STORES.WORKOUTS);
  }

  async addWorkout(workout: WorkoutSession): Promise<void> {
    const db = await this.openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORES.WORKOUTS, 'readwrite');
      const store = transaction.objectStore(STORES.WORKOUTS);
      const request = store.add(workout);

      request.onsuccess = () => {
        resolve();
      };
      request.onerror = () => {
        reject(new Error('Failed to add workout'));
      };
    });
  }

  async updateWorkout(workout: WorkoutSession): Promise<void> {
    const db = await this.openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORES.WORKOUTS, 'readwrite');
      const store = transaction.objectStore(STORES.WORKOUTS);
      const request = store.put(workout);

      request.onsuccess = () => {
        resolve();
      };
      request.onerror = () => {
        reject(new Error('Failed to update workout'));
      };
    });
  }

  async deleteWorkout(id: string): Promise<void> {
    return this.delete(STORES.WORKOUTS, id);
  }

  // ============ SORENESS LOGS ============
  async getSorenessLogs(): Promise<SorenessLog[]> {
    return this.getAll<SorenessLog>(STORES.SORENESS);
  }

  async addSorenessLog(log: SorenessLog): Promise<void> {
    const db = await this.openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORES.SORENESS, 'readwrite');
      const store = transaction.objectStore(STORES.SORENESS);
      const request = store.add(log);

      request.onsuccess = () => {
        resolve();
      };
      request.onerror = () => {
        reject(new Error('Failed to add soreness log'));
      };
    });
  }

  async getRecentSorenessLogs(days: number = 7): Promise<SorenessLog[]> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    const cutoffISO = cutoffDate.toISOString();

    const allLogs = await this.getSorenessLogs();
    return allLogs.filter((log) => log.date >= cutoffISO);
  }

  // ============ ACTIVITY LOGS ============
  async getActivityLogs(): Promise<ActivityLog[]> {
    return this.getAll<ActivityLog>(STORES.ACTIVITIES);
  }

  async addActivityLog(log: ActivityLog): Promise<void> {
    const db = await this.openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORES.ACTIVITIES, 'readwrite');
      const store = transaction.objectStore(STORES.ACTIVITIES);
      const request = store.add(log);

      request.onsuccess = () => {
        resolve();
      };
      request.onerror = () => {
        reject(new Error('Failed to add activity log'));
      };
    });
  }

  async getRecentActivityLogs(days: number = 72 / 24): Promise<ActivityLog[]> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    const cutoffISO = cutoffDate.toISOString();

    const allLogs = await this.getActivityLogs();
    return allLogs.filter((log) => log.date >= cutoffISO);
  }

  async deleteActivityLog(id: string): Promise<void> {
    return this.delete(STORES.ACTIVITIES, id);
  }

  // ============ SETTINGS ============
  async getTimerConfig(): Promise<TimerConfig | null> {
    return this.get<TimerConfig>(STORES.SETTINGS, 'timerConfig');
  }

  async saveTimerConfig(config: TimerConfig): Promise<void> {
    return this.put(STORES.SETTINGS, 'timerConfig', config);
  }

  async getUnavailableMachines(): Promise<string[]> {
    const result = await this.get<string[]>(STORES.SETTINGS, 'unavailableMachines');
    return result || [];
  }

  async saveUnavailableMachines(machineIds: string[]): Promise<void> {
    return this.put(STORES.SETTINGS, 'unavailableMachines', machineIds);
  }

  // ============ EXPORT / IMPORT ============
  /**
   * Export all data to a single JSON object
   */
  async exportAllData(): Promise<AppData> {
    const [userProfile, workouts, soreness, activities, timerConfig, unavailableMachines] =
      await Promise.all([
        this.getUserProfile(),
        this.getWorkouts(),
        this.getSorenessLogs(),
        this.getActivityLogs(),
        this.getTimerConfig(),
        this.getUnavailableMachines(),
      ]);

    return {
      userProfile,
      workouts,
      soreness,
      activities,
      settings: {
        timerConfig: timerConfig || undefined,
        unavailableMachines: unavailableMachines.length > 0 ? unavailableMachines : undefined,
      },
    };
  }

  /**
   * Import data from JSON object (replaces all existing data)
   */
  async importAllData(data: AppData): Promise<void> {
    // Clear all stores first
    await Promise.all([
      this.clear(STORES.USER_PROFILE),
      this.clear(STORES.WORKOUTS),
      this.clear(STORES.SORENESS),
      this.clear(STORES.ACTIVITIES),
      this.clear(STORES.SETTINGS),
    ]);

    // Import user profile
    if (data.userProfile) {
      await this.saveUserProfile(data.userProfile);
    }

    // Import workouts
    const db = await this.openDB();
    if (data.workouts && data.workouts.length > 0) {
      await new Promise<void>((resolve, reject) => {
        const transaction = db.transaction(STORES.WORKOUTS, 'readwrite');
        const store = transaction.objectStore(STORES.WORKOUTS);

        data.workouts.forEach((workout) => {
          store.add(workout);
        });

        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(new Error('Failed to import workouts'));
      });
    }

    // Import soreness logs
    if (data.soreness && data.soreness.length > 0) {
      await new Promise<void>((resolve, reject) => {
        const transaction = db.transaction(STORES.SORENESS, 'readwrite');
        const store = transaction.objectStore(STORES.SORENESS);

        data.soreness.forEach((log) => {
          store.add(log);
        });

        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(new Error('Failed to import soreness logs'));
      });
    }

    // Import activity logs
    if (data.activities && data.activities.length > 0) {
      await new Promise<void>((resolve, reject) => {
        const transaction = db.transaction(STORES.ACTIVITIES, 'readwrite');
        const store = transaction.objectStore(STORES.ACTIVITIES);

        data.activities.forEach((log) => {
          store.add(log);
        });

        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(new Error('Failed to import activity logs'));
      });
    }

    // Import settings
    if (data.settings.timerConfig) {
      await this.saveTimerConfig(data.settings.timerConfig);
    }
    if (data.settings.unavailableMachines) {
      await this.saveUnavailableMachines(data.settings.unavailableMachines);
    }
  }

  /**
   * Clear all data from the database
   */
  async clearAllData(): Promise<void> {
    await Promise.all([
      this.clear(STORES.USER_PROFILE),
      this.clear(STORES.WORKOUTS),
      this.clear(STORES.SORENESS),
      this.clear(STORES.ACTIVITIES),
      this.clear(STORES.SETTINGS),
    ]);
  }

  /**
   * Migrate data from localStorage to IndexedDB
   * Should be called once on first load
   */
  async migrateFromLocalStorage(): Promise<void> {
    try {
      const localProfile = localStorage.getItem('fitness_user_profile');
      const localHistory = localStorage.getItem('fitness_workout_history');

      if (localProfile) {
        const profile = JSON.parse(localProfile) as UserProfile;
        await this.saveUserProfile(profile);
      }

      if (localHistory) {
        const workouts = JSON.parse(localHistory) as WorkoutSession[];
        const db = await this.openDB();
        await new Promise<void>((resolve, reject) => {
          const transaction = db.transaction(STORES.WORKOUTS, 'readwrite');
          const store = transaction.objectStore(STORES.WORKOUTS);

          workouts.forEach((workout) => {
            store.add(workout);
          });

          transaction.oncomplete = () => resolve();
          transaction.onerror = () => reject(new Error('Migration failed'));
        });
      }

      // Mark migration as complete
      localStorage.setItem('migrated_to_indexeddb', 'true');
    } catch (error) {
      console.error('Migration from localStorage failed:', error);
      throw error;
    }
  }
}

// Singleton instance
export const db = new FitnessDB();

/**
 * Download data as JSON file
 */
export async function downloadBackup(): Promise<void> {
  const data = await db.exportAllData();
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = `fitness-backup-${new Date().toISOString().split('T')[0]}.json`;
  a.click();

  URL.revokeObjectURL(url);
}

/**
 * Upload and restore data from JSON file
 */
export async function uploadBackup(file: File): Promise<void> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = async (e) => {
      try {
        const json = e.target?.result as string;
        const data = JSON.parse(json) as AppData;
        await db.importAllData(data);
        resolve();
      } catch (error) {
        reject(new Error('Invalid backup file format'));
      }
    };

    reader.onerror = () => {
      reject(new Error('Failed to read backup file'));
    };

    reader.readAsText(file);
  });
}
