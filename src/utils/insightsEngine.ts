/**
 * Insights Engine - KPI Calculations and Key Insights
 * Analyzes workout data to generate actionable insights
 */

import type {
  WorkoutSession,
  SorenessLog,
  ActivityLog,
  KPIMetrics,
  KeyInsight,
  Exercise,
} from '../types';
import { getExercise } from '../data/exerciseLibrary';
import { calculateReadiness } from './readinessModel';

export interface InsightsInput {
  workouts: WorkoutSession[];
  soreness: SorenessLog[];
  activities: ActivityLog[];
  periodDays?: number; // Default 7 for weekly
}

/**
 * Calculate comprehensive KPI metrics for a time period
 */
export function calculateKPIs(input: InsightsInput): KPIMetrics {
  const periodDays = input.periodDays || 7;
  const now = new Date();
  const startDate = new Date(now);
  startDate.setDate(startDate.getDate() - periodDays);

  // Filter data to period
  const periodWorkouts = input.workouts.filter((w) => {
    const date = new Date(w.date);
    return date >= startDate && date <= now;
  });

  const periodSoreness = input.soreness.filter((s) => {
    const date = new Date(s.date);
    return date >= startDate && date <= now;
  });

  return {
    period: periodDays <= 7 ? 'week' : 'month',
    startDate: startDate.toISOString(),
    endDate: now.toISOString(),

    // Training metrics
    totalSessions: periodWorkouts.length,
    currentStreak: calculateStreak(input.workouts),
    adherenceRate: calculateAdherence(periodWorkouts, periodDays),

    // Volume metrics
    setsPerMuscleGroup: calculateSetsPerMuscleGroup(periodWorkouts),

    // Progress metrics
    progressPerExercise: calculateProgressPerExercise(input.workouts),

    // Fatigue signals
    averageSorenessPerMuscle: calculateAverageSoreness(periodSoreness),
    readinessTrend: calculateReadinessTrend(input),

    // Activity summaries
    basketballMinutesLast7Days: calculateActivityMinutes(
      input.activities,
      'basketball',
      7
    ),
    basketballMinutesLast28Days: calculateActivityMinutes(
      input.activities,
      'basketball',
      28
    ),
    stairmasterMinutesLast7Days: calculateActivityMinutes(
      input.activities,
      'stairmaster',
      7
    ),
    stairmasterMinutesLast28Days: calculateActivityMinutes(
      input.activities,
      'stairmaster',
      28
    ),
  };
}

/**
 * Calculate current workout streak (consecutive days with workouts)
 */
function calculateStreak(workouts: WorkoutSession[]): number {
  if (workouts.length === 0) return 0;

  const sortedWorkouts = [...workouts].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  let streak = 0;
  let currentDate = new Date();
  currentDate.setHours(0, 0, 0, 0);

  for (const workout of sortedWorkouts) {
    const workoutDate = new Date(workout.date);
    workoutDate.setHours(0, 0, 0, 0);

    const diffDays = Math.floor(
      (currentDate.getTime() - workoutDate.getTime()) / (1000 * 60 * 60 * 24)
    );

    // Allow 1 day gap (rest days)
    if (diffDays <= 2) {
      streak++;
      currentDate = workoutDate;
    } else {
      break;
    }
  }

  return streak;
}

/**
 * Calculate adherence rate (% of target workout days hit)
 * Assumes 3-4 workouts per week as baseline
 */
function calculateAdherence(
  periodWorkouts: WorkoutSession[],
  periodDays: number
): number {
  const targetWorkouts = Math.floor((periodDays / 7) * 3.5); // 3.5 workouts per week
  const adherence = (periodWorkouts.length / targetWorkouts) * 100;
  return Math.min(100, Math.round(adherence));
}

/**
 * Calculate sets per muscle group
 */
function calculateSetsPerMuscleGroup(
  workouts: WorkoutSession[]
): { [key: string]: number } {
  const setsPerMuscle: { [key: string]: number } = {};

  workouts.forEach((workout) => {
    workout.exercises.forEach((exercise) => {
      const definition = getExercise(exercise.name);
      if (definition) {
        // Primary muscles get full set count
        definition.primaryMuscles.forEach((muscle) => {
          setsPerMuscle[muscle] = (setsPerMuscle[muscle] || 0) + exercise.sets;
        });

        // Secondary muscles get half set count
        definition.secondaryMuscles.forEach((muscle) => {
          setsPerMuscle[muscle] =
            (setsPerMuscle[muscle] || 0) + exercise.sets * 0.5;
        });
      }
    });
  });

  return setsPerMuscle;
}

/**
 * Calculate progress metrics per exercise
 */
function calculateProgressPerExercise(
  workouts: WorkoutSession[]
): KPIMetrics['progressPerExercise'] {
  const exerciseMap: {
    [name: string]: {
      sessions: Exercise[];
    };
  } = {};

  // Collect all exercise sessions
  workouts.forEach((workout) => {
    workout.exercises.forEach((exercise) => {
      if (!exerciseMap[exercise.name]) {
        exerciseMap[exercise.name] = { sessions: [] };
      }
      exerciseMap[exercise.name].sessions.push(exercise);
    });
  });

  const progressMap: KPIMetrics['progressPerExercise'] = {};

  // Analyze progress for each exercise
  Object.entries(exerciseMap).forEach(([name, data]) => {
    const sessions = data.sessions.sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    if (sessions.length === 0) return;

    const latestSession = sessions[sessions.length - 1];

    // Count rep PRs (times user hit more reps than target)
    const repPRs = sessions.filter(
      (s) => (s.actualReps || s.reps) > s.reps
    ).length;

    // Determine trend (improving/plateau/declining)
    let trend: 'improving' | 'plateau' | 'declining' = 'plateau';
    if (sessions.length >= 3) {
      const recent3 = sessions.slice(-3);
      const hasProgress = recent3.some((s, i) => {
        if (i === 0) return false;
        const prev = recent3[i - 1];
        return s.weight > prev.weight || (s.reps || 0) > (prev.reps || 0);
      });

      const hasRegression = recent3.some((s, i) => {
        if (i === 0) return false;
        const prev = recent3[i - 1];
        return s.weight < prev.weight;
      });

      if (hasProgress && !hasRegression) trend = 'improving';
      else if (hasRegression) trend = 'declining';
      else trend = 'plateau';
    } else if (sessions.length === 2) {
      if (
        latestSession.weight > sessions[0].weight ||
        latestSession.reps > sessions[0].reps
      ) {
        trend = 'improving';
      }
    }

    // Calculate e1RM (Epley formula: weight * (1 + reps / 30))
    const e1RM = calculateE1RM(latestSession.weight, latestSession.reps);

    progressMap[name] = {
      sessions: sessions.length,
      repPRs,
      topSetReps: latestSession.actualReps || latestSession.reps,
      topSetWeight: latestSession.weight,
      e1RM,
      trend,
    };
  });

  return progressMap;
}

/**
 * Calculate estimated 1 rep max using Epley formula
 */
function calculateE1RM(weight: number, reps: number): number {
  if (reps === 1) return weight;
  return Math.round(weight * (1 + reps / 30));
}

/**
 * Calculate average soreness per muscle group
 */
function calculateAverageSoreness(
  sorenessLogs: SorenessLog[]
): { [key: string]: number } {
  if (sorenessLogs.length === 0) return {};

  const totals: { [key: string]: number } = {};
  const counts: { [key: string]: number } = {};

  sorenessLogs.forEach((log) => {
    Object.entries(log.muscleGroups).forEach(([muscle, level]) => {
      totals[muscle] = (totals[muscle] || 0) + level;
      counts[muscle] = (counts[muscle] || 0) + 1;
    });
  });

  const averages: { [key: string]: number } = {};
  Object.keys(totals).forEach((muscle) => {
    averages[muscle] = totals[muscle] / counts[muscle];
  });

  return averages;
}

/**
 * Calculate readiness trend (improving/stable/declining)
 */
function calculateReadinessTrend(
  input: InsightsInput
): 'improving' | 'stable' | 'declining' {
  // Compare readiness scores from 7 days ago vs now
  const now = new Date();
  const sevenDaysAgo = new Date(now);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const recentReadiness = calculateReadiness({
    workouts: input.workouts.filter((w) => {
      const date = new Date(w.date);
      return date >= sevenDaysAgo;
    }),
    soreness: input.soreness.filter((s) => {
      const date = new Date(s.date);
      return date >= sevenDaysAgo;
    }),
    activities: input.activities.filter((a) => {
      const date = new Date(a.date);
      return date >= sevenDaysAgo;
    }),
  });

  const avgScore =
    recentReadiness.reduce((sum, s) => sum + s.score, 0) /
    recentReadiness.length;

  // Simple heuristic: if average readiness is high, improving; low, declining
  if (avgScore >= 70) return 'improving';
  if (avgScore <= 40) return 'declining';
  return 'stable';
}

/**
 * Calculate total minutes for an activity type in last N days
 */
function calculateActivityMinutes(
  activities: ActivityLog[],
  activityType: string,
  days: number
): number {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);

  return activities
    .filter((a) => {
      const date = new Date(a.date);
      return a.activityType === activityType && date >= cutoff;
    })
    .reduce((sum, a) => sum + a.durationMinutes, 0);
}

/**
 * Generate 3-5 key insights based on KPIs and rules
 */
export function generateKeyInsights(
  kpis: KPIMetrics,
  _input: InsightsInput
): KeyInsight[] {
  const insights: KeyInsight[] = [];

  // 1. Plateau detection
  const plateauedExercises = Object.entries(kpis.progressPerExercise).filter(
    ([_, progress]) => progress.trend === 'plateau' && progress.sessions >= 3
  );

  if (plateauedExercises.length > 0) {
    const exerciseNames = plateauedExercises.map(([name]) => name).slice(0, 2);
    insights.push({
      id: 'plateau-detected',
      type: 'plateau',
      severity: 'warning',
      title: 'Plateau Detected',
      description: `${exerciseNames.join(', ')} ${plateauedExercises.length > 1 ? 'have' : 'has'} shown no progress in recent sessions.`,
      recommendation:
        'Consider increasing intensity, changing exercise variation, or taking a deload week.',
    });
  }

  // 2. Deload recommendation (high soreness + declining readiness)
  const avgSoreness =
    Object.values(kpis.averageSorenessPerMuscle).reduce((a, b) => a + b, 0) /
    Math.max(Object.keys(kpis.averageSorenessPerMuscle).length, 1);

  if (avgSoreness > 2.5 && kpis.readinessTrend === 'declining') {
    insights.push({
      id: 'deload-recommended',
      type: 'deload',
      severity: 'critical',
      title: 'Deload Week Recommended',
      description: `Average soreness is high (${avgSoreness.toFixed(1)}/4) and readiness is declining.`,
      recommendation:
        'Take a deload week with 50% volume to recover fully before continuing progressive overload.',
    });
  }

  // 3. Muscle imbalance detection (push vs pull, quads vs hamstrings)
  const pushSets =
    (kpis.setsPerMuscleGroup['chest'] || 0) +
    (kpis.setsPerMuscleGroup['shoulders'] || 0) +
    (kpis.setsPerMuscleGroup['triceps'] || 0);

  const pullSets =
    (kpis.setsPerMuscleGroup['back'] || 0) +
    (kpis.setsPerMuscleGroup['biceps'] || 0);

  if (pushSets > 0 && pullSets > 0) {
    const ratio = pushSets / pullSets;
    if (ratio > 1.5) {
      insights.push({
        id: 'push-pull-imbalance',
        type: 'imbalance',
        severity: 'warning',
        title: 'Push/Pull Imbalance',
        description: `Push exercises (${pushSets} sets) significantly exceed pull exercises (${pullSets} sets).`,
        recommendation:
          'Increase back and bicep volume to maintain shoulder health and balanced development.',
      });
    } else if (ratio < 0.67) {
      insights.push({
        id: 'push-pull-imbalance',
        type: 'imbalance',
        severity: 'warning',
        title: 'Push/Pull Imbalance',
        description: `Pull exercises (${pullSets} sets) significantly exceed push exercises (${pushSets} sets).`,
        recommendation: 'Increase chest and shoulder volume for balanced development.',
      });
    }
  }

  // Quads vs Hamstrings imbalance
  const quadSets = kpis.setsPerMuscleGroup['quads'] || 0;
  const hamstringSets = kpis.setsPerMuscleGroup['hamstrings'] || 0;

  if (quadSets > 0 && hamstringSets > 0) {
    const legRatio = quadSets / hamstringSets;
    if (legRatio > 2.0) {
      insights.push({
        id: 'quad-hamstring-imbalance',
        type: 'imbalance',
        severity: 'warning',
        title: 'Quad/Hamstring Imbalance',
        description: `Quad volume (${quadSets} sets) is much higher than hamstring volume (${hamstringSets} sets).`,
        recommendation:
          'Increase leg curl and hamstring work to reduce injury risk and improve balance.',
      });
    }
  }

  // 4. Basketball overload warning
  if (
    kpis.basketballMinutesLast7Days > 180 &&
    (kpis.setsPerMuscleGroup['quads'] || 0) > 10
  ) {
    insights.push({
      id: 'basketball-overload',
      type: 'overload',
      severity: 'warning',
      title: 'Lower Body Overload from Basketball',
      description: `${kpis.basketballMinutesLast7Days} minutes of basketball this week combined with ${kpis.setsPerMuscleGroup['quads']} sets of quad work.`,
      recommendation:
        'Consider reducing leg volume or taking extra rest days to prevent overtraining.',
    });
  }

  // 5. Great progress recognition
  const improvingExercises = Object.entries(kpis.progressPerExercise).filter(
    ([_, progress]) => progress.trend === 'improving'
  );

  if (improvingExercises.length >= 3 && insights.length < 5) {
    insights.push({
      id: 'progress-recognition',
      type: 'progress',
      severity: 'info',
      title: 'Excellent Progress',
      description: `You're making progress on ${improvingExercises.length} exercises. Keep up the great work!`,
      recommendation: 'Continue current programming and stay consistent.',
    });
  }

  // 6. Low adherence warning
  if (kpis.adherenceRate < 60 && insights.length < 5) {
    insights.push({
      id: 'low-adherence',
      type: 'warning',
      severity: 'warning',
      title: 'Low Training Adherence',
      description: `Only ${kpis.adherenceRate}% adherence this ${kpis.period}. Consistency is key for progress.`,
      recommendation:
        'Try scheduling workouts in advance or finding a workout partner to stay accountable.',
    });
  }

  // 7. High streak celebration
  if (kpis.currentStreak >= 7 && insights.length < 5) {
    insights.push({
      id: 'streak-celebration',
      type: 'progress',
      severity: 'info',
      title: `${kpis.currentStreak}-Day Streak!`,
      description: `You've maintained consistency for ${kpis.currentStreak} workouts. Outstanding dedication!`,
      recommendation: "Don't forget to schedule rest days to allow for recovery.",
    });
  }

  // 8. Recovery day suggested (very high recent volume)
  const totalSets = Object.values(kpis.setsPerMuscleGroup).reduce(
    (a, b) => a + b,
    0
  );
  if (
    totalSets > 100 &&
    kpis.period === 'week' &&
    avgSoreness > 2 &&
    insights.length < 5
  ) {
    insights.push({
      id: 'recovery-suggested',
      type: 'recovery',
      severity: 'info',
      title: 'Consider a Recovery Day',
      description: `High training volume (${Math.round(totalSets)} sets) with moderate soreness this week.`,
      recommendation:
        'Schedule a full rest day or light active recovery (walking, stretching) to optimize recovery.',
    });
  }

  return insights.slice(0, 5); // Return max 5 insights
}
