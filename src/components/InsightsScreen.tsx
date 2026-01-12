import { useMemo } from 'react';
import type { WorkoutSession, SorenessLog, ActivityLog } from '../types';
import { calculateKPIs, generateKeyInsights } from '../utils/insightsEngine';

interface InsightsScreenProps {
  workouts: WorkoutSession[];
  soreness: SorenessLog[];
  activities: ActivityLog[];
}

export default function InsightsScreen({
  workouts,
  soreness,
  activities,
}: InsightsScreenProps) {
  const weeklyKPIs = useMemo(
    () => calculateKPIs({ workouts, soreness, activities, periodDays: 7 }),
    [workouts, soreness, activities]
  );

  const keyInsights = useMemo(
    () => generateKeyInsights(weeklyKPIs, { workouts, soreness, activities }),
    [weeklyKPIs, workouts, soreness, activities]
  );

  const getSeverityColor = (
    severity: 'info' | 'warning' | 'critical'
  ): string => {
    switch (severity) {
      case 'critical':
        return 'bg-red-100 dark:bg-red-900 border-red-500 text-red-900 dark:text-red-100';
      case 'warning':
        return 'bg-yellow-100 dark:bg-yellow-900 border-yellow-500 text-yellow-900 dark:text-yellow-100';
      case 'info':
        return 'bg-blue-100 dark:bg-blue-900 border-blue-500 text-blue-900 dark:text-blue-100';
    }
  };

  const getTypeIcon = (type: string): string => {
    switch (type) {
      case 'plateau':
        return '📊';
      case 'deload':
        return '⚠️';
      case 'imbalance':
        return '⚖️';
      case 'overload':
        return '🔥';
      case 'progress':
        return '🎯';
      case 'recovery':
        return '💤';
      case 'warning':
        return '⚠️';
      default:
        return '📌';
    }
  };

  // Top exercises by volume
  const topExercises = useMemo(() => {
    return Object.entries(weeklyKPIs.progressPerExercise)
      .sort((a, b) => b[1].topSetWeight - a[1].topSetWeight)
      .slice(0, 5);
  }, [weeklyKPIs]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          Insights & Analytics
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Weekly training analysis and personalized recommendations
        </p>
      </div>

      {/* Key Insights */}
      {keyInsights.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-3 text-gray-900 dark:text-white">
            Key Insights
          </h3>
          <div className="space-y-3">
            {keyInsights.map((insight) => (
              <div
                key={insight.id}
                className={`p-4 rounded-lg border-2 ${getSeverityColor(insight.severity)}`}
              >
                <div className="flex items-start gap-3">
                  <span className="text-2xl">{getTypeIcon(insight.type)}</span>
                  <div className="flex-1">
                    <h4 className="font-semibold mb-1">{insight.title}</h4>
                    <p className="text-sm mb-2">{insight.description}</p>
                    {insight.recommendation && (
                      <p className="text-sm font-medium">
                        💡 {insight.recommendation}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Training Metrics */}
      <div>
        <h3 className="text-lg font-semibold mb-3 text-gray-900 dark:text-white">
          Training Metrics
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
            <div className="text-3xl font-bold text-blue-600">
              {weeklyKPIs.totalSessions}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Sessions This Week
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
            <div className="text-3xl font-bold text-green-600">
              {weeklyKPIs.currentStreak}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Day Streak
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
            <div className="text-3xl font-bold text-purple-600">
              {weeklyKPIs.adherenceRate}%
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Adherence Rate
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
            <div className="text-3xl font-bold text-orange-600">
              {Object.values(weeklyKPIs.setsPerMuscleGroup).reduce(
                (a, b) => a + b,
                0
              )}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Total Sets
            </div>
          </div>
        </div>
      </div>

      {/* Volume per Muscle Group */}
      <div>
        <h3 className="text-lg font-semibold mb-3 text-gray-900 dark:text-white">
          Volume per Muscle Group
        </h3>
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
          <div className="space-y-3">
            {Object.entries(weeklyKPIs.setsPerMuscleGroup)
              .sort((a, b) => b[1] - a[1])
              .map(([muscle, sets]) => (
                <div key={muscle}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium capitalize text-gray-900 dark:text-white">
                      {muscle}
                    </span>
                    <span className="text-gray-600 dark:text-gray-400">
                      {sets.toFixed(1)} sets
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all"
                      style={{
                        width: `${Math.min(
                          100,
                          (sets /
                            Math.max(
                              ...Object.values(weeklyKPIs.setsPerMuscleGroup)
                            )) *
                            100
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Progress per Exercise */}
      {topExercises.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-3 text-gray-900 dark:text-white">
            Top Exercises (by weight)
          </h3>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300">
                    Exercise
                  </th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-gray-700 dark:text-gray-300">
                    Weight
                  </th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-gray-700 dark:text-gray-300">
                    Reps
                  </th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-gray-700 dark:text-gray-300">
                    e1RM
                  </th>
                  <th className="px-4 py-3 text-center text-sm font-medium text-gray-700 dark:text-gray-300">
                    Trend
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {topExercises.map(([name, progress]) => (
                  <tr key={name}>
                    <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">
                      {name}
                    </td>
                    <td className="px-4 py-3 text-sm text-right text-gray-900 dark:text-white">
                      {progress.topSetWeight} lbs
                    </td>
                    <td className="px-4 py-3 text-sm text-right text-gray-900 dark:text-white">
                      {progress.topSetReps}
                    </td>
                    <td className="px-4 py-3 text-sm text-right text-gray-900 dark:text-white">
                      {progress.e1RM} lbs
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`inline-block px-2 py-1 text-xs font-medium rounded ${
                          progress.trend === 'improving'
                            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100'
                            : progress.trend === 'plateau'
                              ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100'
                              : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100'
                        }`}
                      >
                        {progress.trend === 'improving' && '↗ Improving'}
                        {progress.trend === 'plateau' && '→ Plateau'}
                        {progress.trend === 'declining' && '↘ Declining'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Activity Summary */}
      {(weeklyKPIs.basketballMinutesLast7Days > 0 ||
        weeklyKPIs.stairmasterMinutesLast7Days > 0) && (
        <div>
          <h3 className="text-lg font-semibold mb-3 text-gray-900 dark:text-white">
            Non-Lifting Activity
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {weeklyKPIs.basketballMinutesLast7Days > 0 && (
              <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                <div className="text-2xl font-bold text-orange-600">
                  🏀 {weeklyKPIs.basketballMinutesLast7Days} min
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Basketball (Last 7 Days)
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                  28 days: {weeklyKPIs.basketballMinutesLast28Days} min
                </div>
              </div>
            )}

            {weeklyKPIs.stairmasterMinutesLast7Days > 0 && (
              <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                <div className="text-2xl font-bold text-blue-600">
                  🏃 {weeklyKPIs.stairmasterMinutesLast7Days} min
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  StairMaster (Last 7 Days)
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                  28 days: {weeklyKPIs.stairmasterMinutesLast28Days} min
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Fatigue Signals */}
      {Object.keys(weeklyKPIs.averageSorenessPerMuscle).length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-3 text-gray-900 dark:text-white">
            Fatigue Signals
          </h3>
          <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {Object.entries(weeklyKPIs.averageSorenessPerMuscle)
                .sort((a, b) => b[1] - a[1])
                .map(([muscle, soreness]) => (
                  <div
                    key={muscle}
                    className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700 rounded"
                  >
                    <span className="text-sm capitalize text-gray-900 dark:text-white">
                      {muscle}
                    </span>
                    <span
                      className={`text-sm font-medium ${
                        soreness > 2.5
                          ? 'text-red-600'
                          : soreness > 1.5
                            ? 'text-yellow-600'
                            : 'text-green-600'
                      }`}
                    >
                      {soreness.toFixed(1)}/4
                    </span>
                  </div>
                ))}
            </div>
            <div className="mt-3 text-sm text-gray-600 dark:text-gray-400">
              Readiness Trend:{' '}
              <span
                className={`font-medium ${
                  weeklyKPIs.readinessTrend === 'improving'
                    ? 'text-green-600'
                    : weeklyKPIs.readinessTrend === 'declining'
                      ? 'text-red-600'
                      : 'text-yellow-600'
                }`}
              >
                {weeklyKPIs.readinessTrend}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
