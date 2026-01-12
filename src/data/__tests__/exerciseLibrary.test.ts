import { describe, it, expect } from 'vitest';
import {
  EXERCISE_LIBRARY,
  getMachinesOnlyExercises,
  getExercisesByMuscle,
  getExercisesByPattern,
  findSubstitutes,
  getExercise,
} from '../exerciseLibrary';

describe('Exercise Library', () => {
  describe('Machines and Cables Only Filtering', () => {
    it('should only include machines and cables in the library', () => {
      const allExercises = EXERCISE_LIBRARY;
      const invalidEquipment = allExercises.filter(
        (ex) => ex.equipment !== 'machine' && ex.equipment !== 'cable'
      );

      expect(invalidEquipment).toHaveLength(0);
    });

    it('should return all exercises when filtering for machines only', () => {
      const machinesOnly = getMachinesOnlyExercises();

      expect(machinesOnly.length).toBeGreaterThan(50);
      machinesOnly.forEach((ex) => {
        expect(['machine', 'cable']).toContain(ex.equipment);
      });
    });

    it('should include both machine and cable equipment types', () => {
      const machines = EXERCISE_LIBRARY.filter((ex) => ex.equipment === 'machine');
      const cables = EXERCISE_LIBRARY.filter((ex) => ex.equipment === 'cable');

      expect(machines.length).toBeGreaterThan(0);
      expect(cables.length).toBeGreaterThan(0);
    });

    it('should not include any free weight exercises', () => {
      const freeWeights = EXERCISE_LIBRARY.filter(
        (ex) => ex.equipment === 'barbell' || ex.equipment === 'dumbbell'
      );

      expect(freeWeights).toHaveLength(0);
    });
  });

  describe('Exercise Filtering by Muscle Group', () => {
    it('should return chest exercises', () => {
      const chestExercises = getExercisesByMuscle('chest');

      expect(chestExercises.length).toBeGreaterThan(0);
      chestExercises.forEach((ex) => {
        expect(
          ex.primaryMuscles.includes('chest') ||
            ex.secondaryMuscles.includes('chest')
        ).toBe(true);
      });
    });

    it('should return back exercises', () => {
      const backExercises = getExercisesByMuscle('back');

      expect(backExercises.length).toBeGreaterThan(0);
      backExercises.forEach((ex) => {
        expect(
          ex.primaryMuscles.includes('back') || ex.secondaryMuscles.includes('back')
        ).toBe(true);
      });
    });

    it('should return leg exercises (quads, hamstrings, glutes)', () => {
      const quadExercises = getExercisesByMuscle('quads');
      const hamstringExercises = getExercisesByMuscle('hamstrings');
      const gluteExercises = getExercisesByMuscle('glutes');

      expect(quadExercises.length).toBeGreaterThan(0);
      expect(hamstringExercises.length).toBeGreaterThan(0);
      expect(gluteExercises.length).toBeGreaterThan(0);
    });
  });

  describe('Exercise Filtering by Movement Pattern', () => {
    it('should return push exercises', () => {
      const pushExercises = getExercisesByPattern('push');

      expect(pushExercises.length).toBeGreaterThan(0);
      pushExercises.forEach((ex) => {
        expect(ex.movementPattern).toBe('push');
      });
    });

    it('should return pull exercises', () => {
      const pullExercises = getExercisesByPattern('pull');

      expect(pullExercises.length).toBeGreaterThan(0);
      pullExercises.forEach((ex) => {
        expect(ex.movementPattern).toBe('pull');
      });
    });

    it('should return leg exercises', () => {
      const legExercises = getExercisesByPattern('legs');

      expect(legExercises.length).toBeGreaterThan(0);
      legExercises.forEach((ex) => {
        expect(ex.movementPattern).toBe('legs');
      });
    });
  });

  describe('Exercise Substitution System', () => {
    it('should find substitutes for chest press machine', () => {
      const substitutes = findSubstitutes('chest-press-machine');

      expect(substitutes.length).toBeGreaterThan(0);
      substitutes.forEach((sub) => {
        expect(sub.id).not.toBe('chest-press-machine');
        expect(sub.movementPattern).toBe('push');
        expect(sub.primaryMuscles).toContain('chest');
      });
    });

    it('should find substitutes for lat pulldown', () => {
      const substitutes = findSubstitutes('lat-pulldown-machine');

      expect(substitutes.length).toBeGreaterThan(0);
      substitutes.forEach((sub) => {
        expect(sub.id).not.toBe('lat-pulldown-machine');
        expect(sub.movementPattern).toBe('pull');
        expect(sub.primaryMuscles).toContain('back');
      });
    });

    it('should exclude unavailable machines from substitutes', () => {
      const unavailable = ['incline-chest-press-machine', 'decline-chest-press-machine'];
      const substitutes = findSubstitutes('chest-press-machine', unavailable);

      substitutes.forEach((sub) => {
        expect(unavailable).not.toContain(sub.id);
      });
    });

    it('should return empty array if no substitutes available', () => {
      // Make all chest exercises unavailable except one
      const chestExercises = getExercisesByMuscle('chest');
      const unavailable = chestExercises
        .filter((ex) => ex.id !== 'chest-press-machine')
        .map((ex) => ex.id);

      const substitutes = findSubstitutes('chest-press-machine', unavailable);

      expect(substitutes).toHaveLength(0);
    });
  });

  describe('Exercise Lookup', () => {
    it('should find exercise by ID', () => {
      const exercise = getExercise('chest-press-machine');

      expect(exercise).toBeDefined();
      expect(exercise?.id).toBe('chest-press-machine');
      expect(exercise?.name).toBe('Chest Press Machine');
    });

    it('should find exercise by name (case insensitive)', () => {
      const exercise = getExercise('chest press machine');

      expect(exercise).toBeDefined();
      expect(exercise?.id).toBe('chest-press-machine');
    });

    it('should return undefined for non-existent exercise', () => {
      const exercise = getExercise('non-existent-exercise');

      expect(exercise).toBeUndefined();
    });
  });

  describe('Exercise Properties', () => {
    it('should have valid difficulty levels', () => {
      const validDifficulties = ['beginner', 'intermediate', 'advanced'];

      EXERCISE_LIBRARY.forEach((ex) => {
        expect(validDifficulties).toContain(ex.difficulty);
      });
    });

    it('should have valid movement patterns', () => {
      const validPatterns = ['push', 'pull', 'legs', 'core', 'isolation'];

      EXERCISE_LIBRARY.forEach((ex) => {
        expect(validPatterns).toContain(ex.movementPattern);
      });
    });

    it('should have at least one primary muscle', () => {
      EXERCISE_LIBRARY.forEach((ex) => {
        expect(ex.primaryMuscles.length).toBeGreaterThan(0);
      });
    });
  });
});
