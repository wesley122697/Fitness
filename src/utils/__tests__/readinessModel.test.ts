import { describe, it, expect } from 'vitest';
import {
  calculateReadiness,
  getReadyMuscleGroups,
  getMuscleGroupsNeedingRest,
  generateReadinessContext,
} from '../readinessModel';
import type { WorkoutSession, SorenessLog, ActivityLog } from '../../types';

describe('Readiness Model', () => {
  const now = new Date();

  const createWorkout = (hoursAgo: number, exercises: string[]): WorkoutSession => {
    const date = new Date(now.getTime() - hoursAgo * 60 * 60 * 1000);
    return {
      id: `workout-${hoursAgo}`,
      date: date.toISOString(),
      exercises: exercises.map((name) => ({
        name,
        sets: 4,
        reps: 10,
        weight: 100,
        date: date.toISOString(),
      })),
    };
  };

  const createSoreness = (hoursAgo: number, muscleGroups: Record<string, number>): SorenessLog => {
    const date = new Date(now.getTime() - hoursAgo * 60 * 60 * 1000);
    return {
      id: `soreness-${hoursAgo}`,
      date: date.toISOString(),
      muscleGroups,
    };
  };

  const createActivity = (
    hoursAgo: number,
    type: ActivityLog['activityType'],
    minutes: number,
    effort: ActivityLog['effort']
  ): ActivityLog => {
    const date = new Date(now.getTime() - hoursAgo * 60 * 60 * 1000);
    return {
      id: `activity-${hoursAgo}`,
      date: date.toISOString(),
      activityType: type,
      durationMinutes: minutes,
      effort,
    };
  };

  describe('Time Decay Buckets', () => {
    it('should heavily penalize recent workouts (0-24h)', () => {
      const workouts = [createWorkout(12, ['Chest Press Machine'])];
      const scores = calculateReadiness({ workouts, soreness: [], activities: [] });

      const chestScore = scores.find((s) => s.muscleGroup === 'chest');
      expect(chestScore).toBeDefined();
      expect(chestScore!.factors.recoverySince0to24h).toBeGreaterThan(0);
      expect(chestScore!.score).toBeLessThan(70); // Not ready
    });

    it('should moderately penalize 24-48h workouts', () => {
      const workouts = [createWorkout(36, ['Chest Press Machine'])];
      const scores = calculateReadiness({ workouts, soreness: [], activities: [] });

      const chestScore = scores.find((s) => s.muscleGroup === 'chest');
      expect(chestScore).toBeDefined();
      expect(chestScore!.factors.recoverySince24to48h).toBeGreaterThan(0);
      expect(chestScore!.factors.recoverySince0to24h).toBe(0);
    });

    it('should lightly penalize 48-72h workouts', () => {
      const workouts = [createWorkout(60, ['Chest Press Machine'])];
      const scores = calculateReadiness({ workouts, soreness: [], activities: [] });

      const chestScore = scores.find((s) => s.muscleGroup === 'chest');
      expect(chestScore).toBeDefined();
      expect(chestScore!.factors.recoverySince48to72h).toBeGreaterThan(0);
      expect(chestScore!.score).toBeGreaterThan(70); // Should be ready
    });

    it('should ignore workouts older than 72 hours', () => {
      const workouts = [createWorkout(80, ['Chest Press Machine'])];
      const scores = calculateReadiness({ workouts, soreness: [], activities: [] });

      const chestScore = scores.find((s) => s.muscleGroup === 'chest');
      expect(chestScore!.factors.recoverySince0to24h).toBe(0);
      expect(chestScore!.factors.recoverySince24to48h).toBe(0);
      expect(chestScore!.factors.recoverySince48to72h).toBe(0);
    });
  });

  describe('Soreness Integration', () => {
    it('should penalize high soreness', () => {
      const soreness = [createSoreness(1, { chest: 4 })];
      const scores = calculateReadiness({ workouts: [], soreness, activities: [] });

      const chestScore = scores.find((s) => s.muscleGroup === 'chest');
      expect(chestScore!.factors.averageSoreness).toBe(4);
      expect(chestScore!.score).toBeLessThan(70); // Not ready due to soreness
    });

    it('should average soreness across multiple logs', () => {
      const soreness = [
        createSoreness(1, { chest: 2 }),
        createSoreness(24, { chest: 4 }),
      ];
      const scores = calculateReadiness({ workouts: [], soreness, activities: [] });

      const chestScore = scores.find((s) => s.muscleGroup === 'chest');
      expect(chestScore!.factors.averageSoreness).toBe(3); // (2 + 4) / 2
    });

    it('should only consider soreness from last 72 hours', () => {
      const soreness = [
        createSoreness(1, { chest: 4 }),
        createSoreness(80, { chest: 4 }), // Should be ignored
      ];
      const scores = calculateReadiness({ workouts: [], soreness, activities: [] });

      const chestScore = scores.find((s) => s.muscleGroup === 'chest');
      expect(chestScore!.factors.averageSoreness).toBe(4); // Only first log counts
    });
  });

  describe('Activity Load Integration', () => {
    it('should penalize lower body after basketball', () => {
      const activities = [createActivity(12, 'basketball', 60, 'hard')];
      const scores = calculateReadiness({ workouts: [], soreness: [], activities });

      const quadScore = scores.find((s) => s.muscleGroup === 'quads');
      const calvesScore = scores.find((s) => s.muscleGroup === 'calves');

      expect(quadScore!.factors.activityLoad).toBeGreaterThan(0);
      expect(calvesScore!.factors.activityLoad).toBeGreaterThan(0);
      expect(quadScore!.score).toBeLessThan(100);
    });

    it('should penalize lower body after StairMaster', () => {
      const activities = [createActivity(12, 'stairmaster', 45, 'moderate')];
      const scores = calculateReadiness({ workouts: [], soreness: [], activities });

      const quadScore = scores.find((s) => s.muscleGroup === 'quads');
      const gluteScore = scores.find((s) => s.muscleGroup === 'glutes');

      expect(quadScore!.factors.activityLoad).toBeGreaterThan(0);
      expect(gluteScore!.factors.activityLoad).toBeGreaterThan(0);
    });

    it('should scale activity load by effort level', () => {
      const hardActivity = [createActivity(12, 'basketball', 60, 'hard')];
      const lightActivity = [createActivity(12, 'basketball', 60, 'light')];

      const hardScores = calculateReadiness({
        workouts: [],
        soreness: [],
        activities: hardActivity,
      });
      const lightScores = calculateReadiness({
        workouts: [],
        soreness: [],
        activities: lightActivity,
      });

      const hardQuads = hardScores.find((s) => s.muscleGroup === 'quads');
      const lightQuads = lightScores.find((s) => s.muscleGroup === 'quads');

      expect(hardQuads!.factors.activityLoad).toBeGreaterThan(
        lightQuads!.factors.activityLoad
      );
    });

    it('should not affect upper body from basketball', () => {
      const activities = [createActivity(12, 'basketball', 60, 'hard')];
      const scores = calculateReadiness({ workouts: [], soreness: [], activities });

      const chestScore = scores.find((s) => s.muscleGroup === 'chest');
      const backScore = scores.find((s) => s.muscleGroup === 'back');

      expect(chestScore!.factors.activityLoad).toBe(0);
      expect(backScore!.factors.activityLoad).toBe(0);
    });
  });

  describe('Readiness Score Calculation', () => {
    it('should return 100 for fully rested muscles', () => {
      const scores = calculateReadiness({ workouts: [], soreness: [], activities: [] });

      scores.forEach((score) => {
        expect(score.score).toBe(100);
        expect(score.recommendation).toBe('ready');
      });
    });

    it('should recommend rest for heavily fatigued muscles', () => {
      const workouts = [
        createWorkout(6, ['Chest Press Machine']),
        createWorkout(12, ['Chest Press Machine']),
      ];
      const soreness = [createSoreness(1, { chest: 4 })];

      const scores = calculateReadiness({ workouts, soreness, activities: [] });
      const chestScore = scores.find((s) => s.muscleGroup === 'chest');

      expect(chestScore!.score).toBeLessThan(40);
      expect(chestScore!.recommendation).toBe('rest');
    });

    it('should recommend caution for moderately fatigued muscles', () => {
      const workouts = [createWorkout(30, ['Chest Press Machine'])];
      const soreness = [createSoreness(1, { chest: 2 })];

      const scores = calculateReadiness({ workouts, soreness, activities: [] });
      const chestScore = scores.find((s) => s.muscleGroup === 'chest');

      expect(chestScore!.score).toBeGreaterThanOrEqual(40);
      expect(chestScore!.score).toBeLessThan(70);
      expect(chestScore!.recommendation).toBe('caution');
    });
  });

  describe('Helper Functions', () => {
    it('should filter ready muscle groups', () => {
      const workouts = [createWorkout(12, ['Chest Press Machine'])];
      const scores = calculateReadiness({ workouts, soreness: [], activities: [] });

      const ready = getReadyMuscleGroups(scores);

      expect(ready).toContain('back');
      expect(ready).toContain('quads');
      expect(ready).not.toContain('chest'); // Recently trained
    });

    it('should filter muscle groups needing rest', () => {
      const workouts = [
        createWorkout(6, ['Chest Press Machine']),
        createWorkout(12, ['Chest Press Machine']),
      ];
      const soreness = [createSoreness(1, { chest: 4 })];

      const scores = calculateReadiness({ workouts, soreness, activities: [] });
      const needsRest = getMuscleGroupsNeedingRest(scores);

      expect(needsRest).toContain('chest');
    });

    it('should generate readiness context string', () => {
      const workouts = [createWorkout(12, ['Chest Press Machine'])];
      const scores = calculateReadiness({ workouts, soreness: [], activities: [] });

      const context = generateReadinessContext(scores);

      expect(context).toContain('Ready:');
      expect(typeof context).toBe('string');
    });
  });
});
