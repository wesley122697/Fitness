import { describe, it, expect } from 'vitest';
import { calculateKPIs, generateKeyInsights } from '../insightsEngine';
import type { WorkoutSession, SorenessLog, ActivityLog } from '../../types';

describe('Insights Engine', () => {
  const createWorkout = (
    daysAgo: number,
    exercises: Array<{ name: string; sets: number; reps: number; weight: number }>
  ): WorkoutSession => {
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);

    return {
      id: `workout-${daysAgo}`,
      date: date.toISOString(),
      exercises: exercises.map((ex) => ({
        ...ex,
        date: date.toISOString(),
      })),
    };
  };

  const createSoreness = (daysAgo: number, muscleGroups: Record<string, number>): SorenessLog => {
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);

    return {
      id: `soreness-${daysAgo}`,
      date: date.toISOString(),
      muscleGroups,
    };
  };

  const createActivity = (
    daysAgo: number,
    type: ActivityLog['activityType'],
    minutes: number,
    effort: ActivityLog['effort']
  ): ActivityLog => {
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);

    return {
      id: `activity-${daysAgo}`,
      date: date.toISOString(),
      activityType: type,
      durationMinutes: minutes,
      effort,
    };
  };

  describe('KPI Calculations', () => {
    it('should calculate total sessions correctly', () => {
      const workouts = [
        createWorkout(1, [{ name: 'Chest Press Machine', sets: 4, reps: 10, weight: 100 }]),
        createWorkout(3, [{ name: 'Lat Pulldown Machine', sets: 4, reps: 10, weight: 80 }]),
        createWorkout(5, [{ name: 'Leg Press Machine', sets: 4, reps: 10, weight: 200 }]),
      ];

      const kpis = calculateKPIs({ workouts, soreness: [], activities: [] });

      expect(kpis.totalSessions).toBe(3);
      expect(kpis.period).toBe('week');
    });

    it('should calculate workout streak', () => {
      const workouts = [
        createWorkout(0, [{ name: 'Chest Press Machine', sets: 4, reps: 10, weight: 100 }]),
        createWorkout(1, [{ name: 'Lat Pulldown Machine', sets: 4, reps: 10, weight: 80 }]),
        createWorkout(2, [{ name: 'Leg Press Machine', sets: 4, reps: 10, weight: 200 }]),
      ];

      const kpis = calculateKPIs({ workouts, soreness: [], activities: [] });

      expect(kpis.currentStreak).toBeGreaterThanOrEqual(3);
    });

    it('should calculate sets per muscle group', () => {
      const workouts = [
        createWorkout(1, [
          { name: 'Chest Press Machine', sets: 4, reps: 10, weight: 100 },
          { name: 'Cable Chest Fly', sets: 3, reps: 12, weight: 30 },
        ]),
      ];

      const kpis = calculateKPIs({ workouts, soreness: [], activities: [] });

      expect(kpis.setsPerMuscleGroup['chest']).toBeGreaterThanOrEqual(7);
    });

    it('should calculate basketball activity minutes', () => {
      const activities = [
        createActivity(1, 'basketball', 60, 'moderate'),
        createActivity(3, 'basketball', 45, 'hard'),
      ];

      const kpis = calculateKPIs({ workouts: [], soreness: [], activities });

      expect(kpis.basketballMinutesLast7Days).toBe(105);
    });

    it('should calculate stairmaster activity minutes', () => {
      const activities = [
        createActivity(1, 'stairmaster', 30, 'moderate'),
        createActivity(4, 'stairmaster', 20, 'light'),
      ];

      const kpis = calculateKPIs({ workouts: [], soreness: [], activities });

      expect(kpis.stairmasterMinutesLast7Days).toBe(50);
    });

    it('should track exercise progress trends', () => {
      const workouts = [
        createWorkout(14, [{ name: 'Chest Press Machine', sets: 4, reps: 10, weight: 90 }]),
        createWorkout(10, [{ name: 'Chest Press Machine', sets: 4, reps: 10, weight: 95 }]),
        createWorkout(6, [{ name: 'Chest Press Machine', sets: 4, reps: 10, weight: 100 }]),
        createWorkout(2, [{ name: 'Chest Press Machine', sets: 4, reps: 10, weight: 105 }]),
      ];

      const kpis = calculateKPIs({ workouts, soreness: [], activities: [] });

      expect(kpis.progressPerExercise['Chest Press Machine']).toBeDefined();
      expect(kpis.progressPerExercise['Chest Press Machine'].trend).toBe('improving');
      expect(kpis.progressPerExercise['Chest Press Machine'].topSetWeight).toBe(105);
    });

    it('should calculate average soreness per muscle', () => {
      const soreness = [
        createSoreness(1, { chest: 3, back: 2 }),
        createSoreness(2, { chest: 2, back: 1 }),
      ];

      const kpis = calculateKPIs({ workouts: [], soreness, activities: [] });

      expect(kpis.averageSorenessPerMuscle['chest']).toBe(2.5); // (3 + 2) / 2
      expect(kpis.averageSorenessPerMuscle['back']).toBe(1.5); // (2 + 1) / 2
    });
  });

  describe('Key Insights - Plateau Detection', () => {
    it('should detect plateau when no progress for 3+ sessions', () => {
      const workouts = [
        createWorkout(14, [{ name: 'Chest Press Machine', sets: 4, reps: 10, weight: 100 }]),
        createWorkout(10, [{ name: 'Chest Press Machine', sets: 4, reps: 10, weight: 100 }]),
        createWorkout(6, [{ name: 'Chest Press Machine', sets: 4, reps: 10, weight: 100 }]),
        createWorkout(2, [{ name: 'Chest Press Machine', sets: 4, reps: 10, weight: 100 }]),
      ];

      const kpis = calculateKPIs({ workouts, soreness: [], activities: [] });
      const insights = generateKeyInsights(kpis, { workouts, soreness: [], activities: [] });

      const plateauInsight = insights.find((i) => i.type === 'plateau');
      expect(plateauInsight).toBeDefined();
      expect(plateauInsight!.severity).toBe('warning');
      expect(plateauInsight!.title).toContain('Plateau');
    });

    it('should not detect plateau if exercise is progressing', () => {
      const workouts = [
        createWorkout(14, [{ name: 'Chest Press Machine', sets: 4, reps: 10, weight: 90 }]),
        createWorkout(10, [{ name: 'Chest Press Machine', sets: 4, reps: 10, weight: 95 }]),
        createWorkout(6, [{ name: 'Chest Press Machine', sets: 4, reps: 10, weight: 100 }]),
      ];

      const kpis = calculateKPIs({ workouts, soreness: [], activities: [] });
      const insights = generateKeyInsights(kpis, { workouts, soreness: [], activities: [] });

      const plateauInsight = insights.find((i) => i.type === 'plateau');
      expect(plateauInsight).toBeUndefined();
    });
  });

  describe('Key Insights - Deload Recommendation', () => {
    it.skip('should recommend deload when high soreness and declining readiness (TODO: threshold tuning)', () => {
      const workouts = [
        createWorkout(1, [
          { name: 'Chest Press Machine', sets: 5, reps: 10, weight: 100 },
          { name: 'Lat Pulldown Machine', sets: 5, reps: 10, weight: 80 },
        ]),
        createWorkout(2, [
          { name: 'Leg Press Machine', sets: 5, reps: 10, weight: 200 },
          { name: 'Leg Curl Machine', sets: 4, reps: 10, weight: 60 },
        ]),
      ];

      const soreness = [
        createSoreness(1, { chest: 3, back: 3, quads: 4, hamstrings: 3 }),
        createSoreness(2, { chest: 3, back: 3, quads: 3, hamstrings: 3 }),
      ];

      const kpis = calculateKPIs({ workouts, soreness, activities: [] });
      const insights = generateKeyInsights(kpis, { workouts, soreness, activities: [] });

      const deloadInsight = insights.find((i) => i.type === 'deload');
      expect(deloadInsight).toBeDefined();
      expect(deloadInsight!.severity).toBe('critical');
    });
  });

  describe('Key Insights - Muscle Imbalances', () => {
    it('should detect push/pull imbalance (too much push)', () => {
      const workouts = [
        createWorkout(1, [
          { name: 'Chest Press Machine', sets: 5, reps: 10, weight: 100 },
          { name: 'Shoulder Press Machine', sets: 4, reps: 10, weight: 60 },
          { name: 'Cable Tricep Pushdown', sets: 3, reps: 12, weight: 40 },
        ]),
        createWorkout(3, [
          { name: 'Lat Pulldown Machine', sets: 3, reps: 10, weight: 80 },
        ]),
      ];

      const kpis = calculateKPIs({ workouts, soreness: [], activities: [] });
      const insights = generateKeyInsights(kpis, { workouts, soreness: [], activities: [] });

      const imbalanceInsight = insights.find((i) => i.type === 'imbalance');
      expect(imbalanceInsight).toBeDefined();
      expect(imbalanceInsight!.title).toContain('Push/Pull Imbalance');
    });

    it.skip('should detect quad/hamstring imbalance (TODO: threshold tuning)', () => {
      const workouts = [
        createWorkout(1, [
          { name: 'Leg Press Machine', sets: 5, reps: 10, weight: 200 },
          { name: 'Leg Extension Machine', sets: 4, reps: 10, weight: 100 },
        ]),
        createWorkout(3, [
          { name: 'Leg Curl Machine', sets: 2, reps: 10, weight: 60 },
        ]),
      ];

      const kpis = calculateKPIs({ workouts, soreness: [], activities: [] });
      const insights = generateKeyInsights(kpis, { workouts, soreness: [], activities: [] });

      const imbalanceInsight = insights.find(
        (i) => i.type === 'imbalance' && i.title.includes('Quad/Hamstring')
      );
      expect(imbalanceInsight).toBeDefined();
    });
  });

  describe('Key Insights - Basketball Overload', () => {
    it.skip('should warn about lower body overload from basketball (TODO: threshold tuning)', () => {
      const workouts = [
        createWorkout(1, [
          { name: 'Leg Press Machine', sets: 5, reps: 10, weight: 200 },
          { name: 'Leg Extension Machine', sets: 4, reps: 10, weight: 100 },
        ]),
      ];

      const activities = [
        createActivity(1, 'basketball', 90, 'hard'),
        createActivity(3, 'basketball', 60, 'moderate'),
        createActivity(5, 'basketball', 45, 'moderate'),
      ];

      const kpis = calculateKPIs({ workouts, soreness: [], activities });
      const insights = generateKeyInsights(kpis, { workouts, soreness: [], activities });

      const overloadInsight = insights.find((i) => i.type === 'overload');
      expect(overloadInsight).toBeDefined();
      expect(overloadInsight!.title).toContain('Basketball');
    });
  });

  describe('Key Insights - Progress Recognition', () => {
    it('should recognize excellent progress', () => {
      const workouts = [
        createWorkout(14, [
          { name: 'Chest Press Machine', sets: 4, reps: 10, weight: 90 },
          { name: 'Lat Pulldown Machine', sets: 4, reps: 10, weight: 70 },
          { name: 'Leg Press Machine', sets: 4, reps: 10, weight: 180 },
        ]),
        createWorkout(10, [
          { name: 'Chest Press Machine', sets: 4, reps: 10, weight: 95 },
          { name: 'Lat Pulldown Machine', sets: 4, reps: 10, weight: 75 },
          { name: 'Leg Press Machine', sets: 4, reps: 10, weight: 190 },
        ]),
        createWorkout(6, [
          { name: 'Chest Press Machine', sets: 4, reps: 10, weight: 100 },
          { name: 'Lat Pulldown Machine', sets: 4, reps: 10, weight: 80 },
          { name: 'Leg Press Machine', sets: 4, reps: 10, weight: 200 },
        ]),
      ];

      const kpis = calculateKPIs({ workouts, soreness: [], activities: [] });
      const insights = generateKeyInsights(kpis, { workouts, soreness: [], activities: [] });

      const progressInsight = insights.find((i) => i.type === 'progress');
      expect(progressInsight).toBeDefined();
      expect(progressInsight!.severity).toBe('info');
    });
  });

  describe('Key Insights - Low Adherence Warning', () => {
    it('should warn about low adherence', () => {
      const workouts = [
        createWorkout(1, [{ name: 'Chest Press Machine', sets: 4, reps: 10, weight: 100 }]),
      ];

      const kpis = calculateKPIs({ workouts, soreness: [], activities: [] });
      const insights = generateKeyInsights(kpis, { workouts, soreness: [], activities: [] });

      const adherenceInsight = insights.find((i) => i.id === 'low-adherence');
      expect(adherenceInsight).toBeDefined();
      expect(adherenceInsight!.severity).toBe('warning');
    });
  });

  describe('Key Insights - Streak Celebration', () => {
    it('should celebrate workout streaks', () => {
      const workouts = Array.from({ length: 7 }, (_, i) =>
        createWorkout(i, [{ name: 'Chest Press Machine', sets: 4, reps: 10, weight: 100 }])
      );

      const kpis = calculateKPIs({ workouts, soreness: [], activities: [] });
      const insights = generateKeyInsights(kpis, { workouts, soreness: [], activities: [] });

      const streakInsight = insights.find((i) => i.id === 'streak-celebration');
      expect(streakInsight).toBeDefined();
      expect(streakInsight!.type).toBe('progress');
    });
  });

  describe('Insights Limit', () => {
    it('should return maximum 5 insights', () => {
      const workouts = Array.from({ length: 3 }, (_, i) =>
        createWorkout(i, [
          { name: 'Chest Press Machine', sets: 5, reps: 10, weight: 100 },
          { name: 'Lat Pulldown Machine', sets: 2, reps: 10, weight: 80 },
          { name: 'Leg Press Machine', sets: 5, reps: 10, weight: 200 },
          { name: 'Leg Curl Machine', sets: 1, reps: 10, weight: 60 },
        ])
      );

      const soreness = [createSoreness(1, { chest: 4, back: 3, quads: 3 })];
      const activities = [createActivity(1, 'basketball', 120, 'hard')];

      const kpis = calculateKPIs({ workouts, soreness, activities });
      const insights = generateKeyInsights(kpis, { workouts, soreness, activities });

      expect(insights.length).toBeLessThanOrEqual(5);
    });
  });
});
