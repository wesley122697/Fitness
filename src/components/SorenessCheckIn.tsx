import { useState } from 'react';
import type { SorenessLog, ActivityLog } from '../types';
import { MUSCLE_GROUPS } from '../data/exerciseLibrary';

interface SorenessCheckInProps {
  onSubmit: (soreness: SorenessLog, activities: ActivityLog[]) => void;
  onCancel: () => void;
}

export default function SorenessCheckIn({
  onSubmit,
  onCancel,
}: SorenessCheckInProps) {
  const [soreness, setSoreness] = useState<{ [key: string]: number }>({});
  const [activities, setActivities] = useState<
    Array<{
      type: ActivityLog['activityType'];
      minutes: number;
      effort: ActivityLog['effort'];
    }>
  >([]);

  const handleSorenessChange = (muscle: string, level: number) => {
    setSoreness((prev) => ({
      ...prev,
      [muscle]: level,
    }));
  };

  const addActivity = () => {
    setActivities((prev) => [
      ...prev,
      { type: 'basketball', minutes: 30, effort: 'moderate' },
    ]);
  };

  const removeActivity = (index: number) => {
    setActivities((prev) => prev.filter((_, i) => i !== index));
  };

  const updateActivity = (
    index: number,
    field: 'type' | 'minutes' | 'effort',
    value: string | number
  ) => {
    setActivities((prev) =>
      prev.map((activity, i) =>
        i === index ? { ...activity, [field]: value } : activity
      )
    );
  };

  const handleSubmit = () => {
    const sorenessLog: SorenessLog = {
      id: `soreness-${Date.now()}`,
      date: new Date().toISOString(),
      muscleGroups: soreness,
    };

    const activityLogs: ActivityLog[] = activities.map((activity) => ({
      id: `activity-${Date.now()}-${Math.random()}`,
      date: new Date().toISOString(),
      activityType: activity.type,
      durationMinutes: activity.minutes,
      effort: activity.effort,
    }));

    onSubmit(sorenessLog, activityLogs);
  };

  const sorenessLabels = ['None', 'Mild', 'Moderate', 'High', 'Very High'];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
            Pre-Session Check-In
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Rate your current soreness and log any recent activities to optimize your
            workout recommendations.
          </p>

          {/* Soreness Section */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
              Muscle Soreness (0-4)
            </h3>
            <div className="space-y-3">
              {MUSCLE_GROUPS.map((muscle) => (
                <div key={muscle} className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 capitalize">
                    {muscle}
                  </label>
                  <div className="flex gap-2">
                    {[0, 1, 2, 3, 4].map((level) => (
                      <button
                        key={level}
                        onClick={() => handleSorenessChange(muscle, level)}
                        className={`w-10 h-10 rounded-lg border-2 font-medium transition-all ${
                          soreness[muscle] === level
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600'
                        }`}
                        title={sorenessLabels[level]}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Activities Section */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Recent Activities (Last 72 Hours)
              </h3>
              <button
                onClick={addActivity}
                className="px-3 py-1 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-colors"
              >
                + Add Activity
              </button>
            </div>

            {activities.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400 text-sm italic">
                No recent activities. Click "Add Activity" if you've done basketball,
                StairMaster, or other cardio.
              </p>
            ) : (
              <div className="space-y-3">
                {activities.map((activity, index) => (
                  <div
                    key={index}
                    className="flex gap-3 items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
                  >
                    <select
                      value={activity.type}
                      onChange={(e) =>
                        updateActivity(
                          index,
                          'type',
                          e.target.value as ActivityLog['activityType']
                        )
                      }
                      className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white"
                    >
                      <option value="basketball">Basketball</option>
                      <option value="stairmaster">StairMaster</option>
                      <option value="running">Running</option>
                      <option value="cycling">Cycling</option>
                      <option value="swimming">Swimming</option>
                      <option value="walking">Walking</option>
                      <option value="sports">Sports</option>
                      <option value="other">Other</option>
                    </select>

                    <input
                      type="number"
                      value={activity.minutes}
                      onChange={(e) =>
                        updateActivity(index, 'minutes', parseInt(e.target.value) || 0)
                      }
                      placeholder="Minutes"
                      min="1"
                      className="w-24 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white"
                    />

                    <select
                      value={activity.effort}
                      onChange={(e) =>
                        updateActivity(
                          index,
                          'effort',
                          e.target.value as ActivityLog['effort']
                        )
                      }
                      className="w-32 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white"
                    >
                      <option value="light">Light</option>
                      <option value="moderate">Moderate</option>
                      <option value="hard">Hard</option>
                    </select>

                    <button
                      onClick={() => removeActivity(index)}
                      className="px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={handleSubmit}
              className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              Complete Check-In
            </button>
            <button
              onClick={onCancel}
              className="px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-medium hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
