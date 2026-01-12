/**
 * Readiness Model - Calculate muscle group readiness based on:
 * - Workout volume with time decay buckets (0-24h, 24-48h, 48-72h)
 * - Soreness levels (0-4)
 * - Non-lifting activity load (basketball, StairMaster, etc.)
 */

import type {
  WorkoutSession,
  SorenessLog,
  ActivityLog,
  ReadinessScore,
} from '../types';
import { getExercise } from '../data/exerciseLibrary';
import { MUSCLE_GROUPS } from '../data/exerciseLibrary';

export interface ReadinessInput {
  workouts: WorkoutSession[];
  soreness: SorenessLog[];
  activities: ActivityLog[];
}

/**
 * Activity to muscle group impact mapping
 * Basketball and StairMaster primarily affect lower body
 */
const ACTIVITY_MUSCLE_IMPACT: Record<
  string,
  Partial<Record<string, number>>
> = {
  basketball: {
    quads: 1.0,
    hamstrings: 0.8,
    glutes: 0.8,
    calves: 1.0,
    'lower back': 0.3,
  },
  stairmaster: {
    quads: 1.0,
    hamstrings: 0.7,
    glutes: 1.0,
    calves: 0.9,
  },
  running: {
    quads: 0.8,
    hamstrings: 0.8,
    glutes: 0.6,
    calves: 1.0,
  },
  cycling: {
    quads: 0.9,
    hamstrings: 0.5,
    glutes: 0.7,
    calves: 0.4,
  },
  swimming: {
    // Full body, light impact
    chest: 0.3,
    back: 0.3,
    shoulders: 0.4,
    quads: 0.3,
    hamstrings: 0.3,
  },
  walking: {
    quads: 0.3,
    hamstrings: 0.2,
    calves: 0.4,
  },
  sports: {
    // Generic sports - moderate full body
    quads: 0.6,
    hamstrings: 0.5,
    glutes: 0.5,
    calves: 0.6,
    'lower back': 0.3,
  },
};

/**
 * Effort multipliers for activities
 */
const EFFORT_MULTIPLIERS = {
  light: 0.5,
  moderate: 1.0,
  hard: 1.5,
} as const;

/**
 * Time bucket weights for workout volume decay
 * More recent = higher penalty
 */
const TIME_BUCKET_WEIGHTS = {
  '0-24h': 1.0,
  '24-48h': 0.5,
  '48-72h': 0.25,
} as const;

/**
 * Calculate readiness scores for all muscle groups
 */
export function calculateReadiness(input: ReadinessInput): ReadinessScore[] {
  const now = new Date();
  const scores: ReadinessScore[] = [];

  for (const muscleGroup of MUSCLE_GROUPS) {
    // Calculate workout volume in time buckets
    const volumeByBucket = calculateVolumeByTimeBucket(
      input.workouts,
      muscleGroup,
      now
    );

    // Calculate average soreness for this muscle
    const avgSoreness = calculateAverageSoreness(
      input.soreness,
      muscleGroup,
      now
    );

    // Calculate activity load
    const activityLoad = calculateActivityLoad(
      input.activities,
      muscleGroup,
      now
    );

    // Compute readiness score (0-100)
    const score = computeReadinessScore({
      volumeByBucket,
      avgSoreness,
      activityLoad,
    });

    // Determine recommendation
    let recommendation: 'ready' | 'caution' | 'rest';
    if (score >= 70) {
      recommendation = 'ready';
    } else if (score >= 40) {
      recommendation = 'caution';
    } else {
      recommendation = 'rest';
    }

    scores.push({
      muscleGroup,
      score,
      factors: {
        recoverySince0to24h: volumeByBucket['0-24h'],
        recoverySince24to48h: volumeByBucket['24-48h'],
        recoverySince48to72h: volumeByBucket['48-72h'],
        averageSoreness: avgSoreness,
        activityLoad,
      },
      recommendation,
    });
  }

  return scores;
}

/**
 * Calculate workout volume in time decay buckets
 * Returns number of sets per bucket for the muscle group
 */
function calculateVolumeByTimeBucket(
  workouts: WorkoutSession[],
  muscleGroup: string,
  now: Date
): Record<string, number> {
  const buckets = {
    '0-24h': 0,
    '24-48h': 0,
    '48-72h': 0,
  };

  workouts.forEach((workout) => {
    const workoutDate = new Date(workout.date);
    const hoursAgo = (now.getTime() - workoutDate.getTime()) / (1000 * 60 * 60);

    if (hoursAgo > 72) return; // Ignore workouts older than 72 hours

    let bucket: keyof typeof buckets;
    if (hoursAgo <= 24) {
      bucket = '0-24h';
    } else if (hoursAgo <= 48) {
      bucket = '24-48h';
    } else {
      bucket = '48-72h';
    }

    // Count sets for exercises that target this muscle group
    workout.exercises.forEach((exercise) => {
      const definition = getExercise(exercise.name);
      if (definition) {
        const isPrimary = definition.primaryMuscles.includes(muscleGroup);
        const isSecondary = definition.secondaryMuscles.includes(muscleGroup);

        if (isPrimary) {
          buckets[bucket] += exercise.sets;
        } else if (isSecondary) {
          // Secondary muscles count as half
          buckets[bucket] += exercise.sets * 0.5;
        }
      }
    });
  });

  return buckets;
}

/**
 * Calculate average soreness for a muscle group over recent logs
 */
function calculateAverageSoreness(
  sorenessLogs: SorenessLog[],
  muscleGroup: string,
  now: Date
): number {
  // Only consider soreness from last 72 hours
  const cutoff = new Date(now.getTime() - 72 * 60 * 60 * 1000);

  const recentLogs = sorenessLogs.filter((log) => {
    const logDate = new Date(log.date);
    return logDate >= cutoff;
  });

  if (recentLogs.length === 0) return 0;

  const totalSoreness = recentLogs.reduce((sum, log) => {
    return sum + (log.muscleGroups[muscleGroup] || 0);
  }, 0);

  return totalSoreness / recentLogs.length;
}

/**
 * Calculate activity load for a muscle group
 * Basketball and StairMaster heavily impact lower body
 */
function calculateActivityLoad(
  activities: ActivityLog[],
  muscleGroup: string,
  now: Date
): number {
  // Only consider activities from last 72 hours
  const cutoff = new Date(now.getTime() - 72 * 60 * 60 * 1000);

  const recentActivities = activities.filter((activity) => {
    const activityDate = new Date(activity.date);
    return activityDate >= cutoff;
  });

  let totalLoad = 0;

  recentActivities.forEach((activity) => {
    const impact = ACTIVITY_MUSCLE_IMPACT[activity.activityType]?.[muscleGroup];
    if (!impact) return;

    const effortMultiplier = EFFORT_MULTIPLIERS[activity.effort];
    const durationHours = activity.durationMinutes / 60;

    // Load = impact * effort * duration
    // Normalized to a 0-10 scale (assuming max 2 hours hard activity)
    totalLoad += impact * effortMultiplier * durationHours * 2.5;
  });

  return Math.min(totalLoad, 10); // Cap at 10
}

/**
 * Compute final readiness score (0-100)
 * Higher score = more ready to train
 */
function computeReadinessScore(factors: {
  volumeByBucket: Record<string, number>;
  avgSoreness: number;
  activityLoad: number;
}): number {
  let score = 100;

  // Penalize recent workout volume
  const volumePenalty =
    factors.volumeByBucket['0-24h'] * TIME_BUCKET_WEIGHTS['0-24h'] * 8 +
    factors.volumeByBucket['24-48h'] * TIME_BUCKET_WEIGHTS['24-48h'] * 8 +
    factors.volumeByBucket['48-72h'] * TIME_BUCKET_WEIGHTS['48-72h'] * 8;

  score -= volumePenalty;

  // Penalize soreness (0-4 scale, multiply by 10 for impact)
  score -= factors.avgSoreness * 10;

  // Penalize activity load (0-10 scale, multiply by 3 for impact)
  score -= factors.activityLoad * 3;

  return Math.max(0, Math.min(100, score));
}

/**
 * Get human-readable readiness explanation
 */
export function getReadinessExplanation(score: ReadinessScore): string {
  const parts: string[] = [];

  // Volume assessment
  if (score.factors.recoverySince0to24h > 0) {
    parts.push(
      `${score.factors.recoverySince0to24h.toFixed(1)} sets in last 24h`
    );
  }
  if (score.factors.recoverySince24to48h > 0) {
    parts.push(
      `${score.factors.recoverySince24to48h.toFixed(1)} sets 24-48h ago`
    );
  }

  // Soreness assessment
  if (score.factors.averageSoreness > 2) {
    parts.push(`high soreness (${score.factors.averageSoreness.toFixed(1)}/4)`);
  } else if (score.factors.averageSoreness > 1) {
    parts.push(
      `moderate soreness (${score.factors.averageSoreness.toFixed(1)}/4)`
    );
  }

  // Activity load assessment
  if (score.factors.activityLoad > 5) {
    parts.push(`high activity load (${score.factors.activityLoad.toFixed(1)}/10)`);
  } else if (score.factors.activityLoad > 2) {
    parts.push(
      `moderate activity load (${score.factors.activityLoad.toFixed(1)}/10)`
    );
  }

  if (parts.length === 0) {
    return `${score.muscleGroup} is well-rested and ready to train.`;
  }

  return `${score.muscleGroup}: ${parts.join(', ')}`;
}

/**
 * Filter muscle groups that are ready to train (score >= 70)
 */
export function getReadyMuscleGroups(scores: ReadinessScore[]): string[] {
  return scores.filter((s) => s.recommendation === 'ready').map((s) => s.muscleGroup);
}

/**
 * Filter muscle groups that need rest (score < 40)
 */
export function getMuscleGroupsNeedingRest(scores: ReadinessScore[]): string[] {
  return scores.filter((s) => s.recommendation === 'rest').map((s) => s.muscleGroup);
}

/**
 * Generate readiness context for recommendations
 */
export function generateReadinessContext(scores: ReadinessScore[]): string {
  const ready = getReadyMuscleGroups(scores);
  const needsRest = getMuscleGroupsNeedingRest(scores);

  const parts: string[] = [];

  if (ready.length > 0) {
    parts.push(`Ready: ${ready.join(', ')}`);
  }

  if (needsRest.length > 0) {
    parts.push(`Needs rest: ${needsRest.join(', ')}`);
  }

  if (parts.length === 0) {
    return 'Most muscle groups need moderate caution. Consider a lighter session.';
  }

  return parts.join('. ') + '.';
}
