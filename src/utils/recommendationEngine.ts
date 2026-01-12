/**
 * Machines-Only Workout Recommendation Engine
 * Integrates readiness model, exercise library, and progression logic
 */

import type {
  UserProfile,
  WorkoutSession,
  WorkoutRecommendation,
  Exercise,
  ReadinessScore,
  SorenessLog,
  ActivityLog,
} from '../types';
import {
  getMachinesOnlyExercises,
  getExercisesByMuscle,
  getExercisesByPattern,
  type ExerciseDefinition,
} from '../data/exerciseLibrary';
import {
  calculateReadiness,
  getReadyMuscleGroups,
  getMuscleGroupsNeedingRest,
  generateReadinessContext,
} from './readinessModel';

export interface RecommendationContext {
  userProfile: UserProfile;
  workoutHistory: WorkoutSession[];
  sorenessLogs: SorenessLog[];
  activityLogs: ActivityLog[];
  unavailableMachines?: string[];
}

export class RecommendationEngine {
  private context: RecommendationContext;
  private readinessScores: ReadinessScore[];

  constructor(context: RecommendationContext) {
    this.context = context;

    // Calculate readiness scores
    this.readinessScores = calculateReadiness({
      workouts: this.getRecentWorkouts(3), // Last 3 days for readiness
      soreness: context.sorenessLogs,
      activities: context.activityLogs,
    });
  }

  generateRecommendation(): WorkoutRecommendation {
    const recentWorkouts = this.getRecentWorkouts(7);

    // Determine which muscle groups to train based on readiness
    const targetMuscles = this.selectTargetMuscles();

    // Select exercises for target muscles
    const suggestedExercises = this.selectExercises(
      targetMuscles,
      recentWorkouts
    );

    // Generate reasoning
    const reasoning = this.generateReasoning(targetMuscles);

    // Determine intensity based on readiness
    const intensity = this.determineIntensity();

    return {
      suggestedExercises,
      reasoning,
      estimatedDuration: this.estimateDuration(suggestedExercises),
      intensity,
      focusAreas: targetMuscles,
      readinessContext: generateReadinessContext(this.readinessScores),
    };
  }

  private getRecentWorkouts(days: number): WorkoutSession[] {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    return this.context.workoutHistory.filter((workout) => {
      const workoutDate = new Date(workout.date);
      return workoutDate >= cutoffDate;
    });
  }

  /**
   * Select target muscles based on readiness scores
   * Prioritize muscles that are ready, avoid those needing rest
   */
  private selectTargetMuscles(): string[] {
    const readyMuscles = getReadyMuscleGroups(this.readinessScores);
    const needsRest = getMuscleGroupsNeedingRest(this.readinessScores);

    // If we have ready muscles, use them
    if (readyMuscles.length > 0) {
      // Group by push/pull/legs for balanced programming
      const push = readyMuscles.filter((m) =>
        ['chest', 'shoulders', 'triceps'].includes(m)
      );
      const pull = readyMuscles.filter((m) =>
        ['back', 'biceps'].includes(m)
      );
      const legs = readyMuscles.filter((m) =>
        ['quads', 'hamstrings', 'glutes', 'calves'].includes(m)
      );

      // Select one category with most ready muscles
      const categories = [
        { name: 'push', muscles: push },
        { name: 'pull', muscles: pull },
        { name: 'legs', muscles: legs },
      ].sort((a, b) => b.muscles.length - a.muscles.length);

      // Return top 2-3 muscles from the best category
      return categories[0].muscles.slice(0, 3);
    }

    // If nothing is ready, do a light recovery session on least-fatigued muscles
    const cautionMuscles = this.readinessScores
      .filter((s) => s.recommendation === 'caution')
      .sort((a, b) => b.score - a.score)
      .map((s) => s.muscleGroup)
      .slice(0, 2);

    return cautionMuscles.length > 0 ? cautionMuscles : ['chest', 'biceps'];
  }

  /**
   * Select exercises for target muscles using machines/cables only
   * Stable selection - only changes when triggered
   */
  private selectExercises(
    targetMuscles: string[],
    recentWorkouts: WorkoutSession[]
  ): Exercise[] {
    const exercises: Exercise[] = [];
    const unavailable = this.context.unavailableMachines || [];

    // For each target muscle, select 1-2 exercises
    targetMuscles.forEach((muscle) => {
      const candidateExercises = getExercisesByMuscle(muscle).filter(
        (ex) => !unavailable.includes(ex.id)
      );

      // Find the last exercise used for this muscle
      const lastUsed = this.findLastUsedExercise(muscle, recentWorkouts);

      // Use the same exercise if recently used (stable progression)
      let selectedDef: ExerciseDefinition | undefined;

      if (lastUsed && candidateExercises.some((ex) => ex.id === lastUsed.id)) {
        // Check for plateau trigger
        if (this.shouldSwapExercise(lastUsed.name)) {
          // Swap to a different exercise with same pattern
          selectedDef = candidateExercises.find(
            (ex) =>
              ex.movementPattern === lastUsed.movementPattern &&
              ex.id !== lastUsed.id
          );
        } else {
          selectedDef = lastUsed;
        }
      }

      // If no last used or swapped, pick the first available
      if (!selectedDef) {
        selectedDef = candidateExercises[0];
      }

      if (selectedDef) {
        const lastPerformance = this.getLastPerformance(selectedDef.name);

        exercises.push({
          name: selectedDef.name,
          sets: this.getSetsForExercise(selectedDef),
          reps: this.getRepsForGoals(),
          weight: this.getWeightForExercise(selectedDef.name, lastPerformance),
          date: new Date().toISOString(),
          rir: 2, // Default to 2 reps in reserve
        });
      }
    });

    // Add accessories if needed (core, smaller muscles)
    if (exercises.length < 5) {
      const accessories = this.selectAccessories(exercises, unavailable);
      exercises.push(...accessories);
    }

    return exercises;
  }

  /**
   * Find the last used exercise definition for a muscle group
   */
  private findLastUsedExercise(
    muscle: string,
    recentWorkouts: WorkoutSession[]
  ): ExerciseDefinition | undefined {
    for (let i = recentWorkouts.length - 1; i >= 0; i--) {
      const workout = recentWorkouts[i];
      for (const exercise of workout.exercises) {
        const candidates = getExercisesByMuscle(muscle);
        const match = candidates.find(
          (ex) => ex.name.toLowerCase() === exercise.name.toLowerCase()
        );
        if (match) return match;
      }
    }
    return undefined;
  }

  /**
   * Check if we should swap an exercise due to plateau
   * Plateau = no progress for 3+ consecutive sessions
   */
  private shouldSwapExercise(exerciseName: string): boolean {
    const sessions = this.getExerciseSessions(exerciseName, 5);
    if (sessions.length < 3) return false;

    // Check if weight or reps have increased in last 3 sessions
    for (let i = 1; i < Math.min(3, sessions.length); i++) {
      const current = sessions[i];
      const previous = sessions[i - 1];

      if (
        current.weight > previous.weight ||
        (current.reps || 0) > (previous.reps || 0)
      ) {
        return false; // Progress detected, keep exercise
      }
    }

    return true; // Plateau detected, swap recommended
  }

  /**
   * Get last N sessions for an exercise
   */
  private getExerciseSessions(
    exerciseName: string,
    limit: number = 5
  ): Exercise[] {
    const sessions: Exercise[] = [];

    for (let i = this.context.workoutHistory.length - 1; i >= 0; i--) {
      const workout = this.context.workoutHistory[i];
      const exercise = workout.exercises.find(
        (ex) => ex.name.toLowerCase() === exerciseName.toLowerCase()
      );

      if (exercise) {
        sessions.push(exercise);
        if (sessions.length >= limit) break;
      }
    }

    return sessions.reverse(); // Oldest first
  }

  /**
   * Get last performance for an exercise (for display hints)
   */
  private getLastPerformance(
    exerciseName: string
  ): Exercise | null {
    for (let i = this.context.workoutHistory.length - 1; i >= 0; i--) {
      const workout = this.context.workoutHistory[i];
      const exercise = workout.exercises.find(
        (ex) => ex.name.toLowerCase() === exerciseName.toLowerCase()
      );
      if (exercise) return exercise;
    }
    return null;
  }

  /**
   * Calculate weight for an exercise with progressive overload
   */
  private getWeightForExercise(
    exerciseName: string,
    lastPerformance: Exercise | null
  ): number {
    if (lastPerformance) {
      // Progressive overload: 2.5% increase if last RIR was 0-1
      // Maintain if RIR was 2-3, decrease if RIR was 4+
      const lastRir = lastPerformance.rir ?? 2;

      if (lastRir <= 1) {
        return Math.round(lastPerformance.weight * 1.025 * 2) / 2; // Round to nearest 2.5
      } else if (lastRir <= 3) {
        return lastPerformance.weight; // Maintain
      } else {
        return Math.max(
          lastPerformance.weight * 0.95,
          lastPerformance.weight - 5
        ); // Reduce slightly
      }
    }

    // Default starting weights based on experience
    const defaultWeights = {
      beginner: 30,
      intermediate: 60,
      advanced: 90,
    };
    return defaultWeights[this.context.userProfile.experience] || 30;
  }

  /**
   * Determine sets based on readiness and experience
   */
  private getSetsForExercise(exercise: ExerciseDefinition): number {
    const baseSets = {
      beginner: 3,
      intermediate: 4,
      advanced: 5,
    }[this.context.userProfile.experience];

    // Reduce sets if muscle is in caution zone
    const muscleReadiness = this.readinessScores.find((s) =>
      exercise.primaryMuscles.includes(s.muscleGroup)
    );

    if (muscleReadiness?.recommendation === 'caution') {
      return Math.max(2, baseSets - 1);
    }

    return baseSets;
  }

  /**
   * Get reps based on user goals
   */
  private getRepsForGoals(): number {
    const goals = this.context.userProfile.goals;
    if (goals.includes('strength')) return 5;
    if (goals.includes('hypertrophy') || goals.includes('muscle gain')) return 10;
    if (goals.includes('endurance')) return 15;
    return 8; // Default
  }

  /**
   * Select accessory exercises (core, small muscles)
   */
  private selectAccessories(
    mainExercises: Exercise[],
    unavailable: string[]
  ): Exercise[] {
    const accessories: Exercise[] = [];
    const machinesOnly = getMachinesOnlyExercises().filter(
      (ex) => !unavailable.includes(ex.id)
    );

    // Add core if not already included
    const hasCore = mainExercises.some((ex) => {
      const def = machinesOnly.find(
        (d) => d.name.toLowerCase() === ex.name.toLowerCase()
      );
      return def?.movementPattern === 'core';
    });

    if (!hasCore && accessories.length < 2) {
      const coreExercises = getExercisesByPattern('core').filter(
        (ex) => !unavailable.includes(ex.id)
      );
      if (coreExercises.length > 0) {
        accessories.push({
          name: coreExercises[0].name,
          sets: 3,
          reps: 12,
          weight: this.getWeightForExercise(coreExercises[0].name, null),
          date: new Date().toISOString(),
          rir: 2,
        });
      }
    }

    // Add arms if not included
    const hasArms = mainExercises.some((ex) =>
      ex.name.toLowerCase().includes('curl') ||
      ex.name.toLowerCase().includes('tricep')
    );

    if (!hasArms && accessories.length < 2) {
      const armExercises = machinesOnly.filter(
        (ex) =>
          (ex.primaryMuscles.includes('biceps') ||
            ex.primaryMuscles.includes('triceps')) &&
          !unavailable.includes(ex.id)
      );

      if (armExercises.length > 0) {
        accessories.push({
          name: armExercises[0].name,
          sets: 3,
          reps: 12,
          weight: this.getWeightForExercise(armExercises[0].name, null),
          date: new Date().toISOString(),
          rir: 2,
        });
      }
    }

    return accessories;
  }

  /**
   * Generate human-readable reasoning
   */
  private generateReasoning(targetMuscles: string[]): string {
    const reasons: string[] = [];

    const readyMuscles = getReadyMuscleGroups(this.readinessScores);
    const needsRest = getMuscleGroupsNeedingRest(this.readinessScores);

    if (readyMuscles.length > 0) {
      reasons.push(
        `Your ${targetMuscles.join(', ')} are well-recovered and ready for training.`
      );
    } else {
      reasons.push(
        `Most muscles need caution. This is a lighter session for ${targetMuscles.join(', ')}.`
      );
    }

    if (needsRest.length > 0) {
      reasons.push(
        `Avoiding ${needsRest.join(', ')} due to recent training or high soreness.`
      );
    }

    const recentActivities = this.context.activityLogs.filter((log) => {
      const logDate = new Date(log.date);
      const hoursAgo =
        (new Date().getTime() - logDate.getTime()) / (1000 * 60 * 60);
      return hoursAgo <= 48;
    });

    if (recentActivities.length > 0) {
      const activityTypes = [
        ...new Set(recentActivities.map((a) => a.activityType)),
      ];
      reasons.push(
        `Recent ${activityTypes.join(', ')} activity factored into readiness.`
      );
    }

    return reasons.join(' ');
  }

  /**
   * Determine intensity based on average readiness
   */
  private determineIntensity(): 'light' | 'moderate' | 'intense' {
    const avgReadiness =
      this.readinessScores.reduce((sum, s) => sum + s.score, 0) /
      this.readinessScores.length;

    if (avgReadiness >= 70) return 'intense';
    if (avgReadiness >= 50) return 'moderate';
    return 'light';
  }

  /**
   * Estimate workout duration
   */
  private estimateDuration(exercises: Exercise[]): number {
    // 3 minutes per set + 10 minutes warmup/cooldown
    const totalSets = exercises.reduce((sum, ex) => sum + ex.sets, 0);
    return totalSets * 3 + 10;
  }
}
