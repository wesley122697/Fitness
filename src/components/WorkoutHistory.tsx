import React, { useState } from 'react';
import type { WorkoutSession } from '../types';

interface WorkoutHistoryProps {
  sessions: WorkoutSession[];
  onExport: () => void;
}

export const WorkoutHistory: React.FC<WorkoutHistoryProps> = ({ sessions, onExport }) => {
  const [expandedSession, setExpandedSession] = useState<string | null>(null);

  const sortedSessions = [...sessions].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const toggleSession = (id: string) => {
    setExpandedSession(expandedSession === id ? null : id);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const calculateTotalVolume = (session: WorkoutSession) => {
    return session.exercises.reduce((total, exercise) => {
      return total + exercise.sets * exercise.reps * exercise.weight;
    }, 0);
  };

  if (sessions.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 text-lg">No workout history yet</p>
        <p className="text-gray-400 text-sm mt-2">Upload your data to get started</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Workout History</h2>
        <button
          onClick={onExport}
          className="bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 transition-colors text-sm font-medium"
        >
          Export to CSV
        </button>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="divide-y divide-gray-200">
          {sortedSessions.map(session => (
            <div key={session.id} className="hover:bg-gray-50 transition-colors">
              <div
                className="p-4 cursor-pointer"
                onClick={() => toggleSession(session.id)}
              >
                <div className="flex justify-between items-center">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-800">
                      {formatDate(session.date)}
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">
                      {session.exercises.length} exercise{session.exercises.length !== 1 ? 's' : ''} •
                      Total Volume: {calculateTotalVolume(session).toLocaleString()} lbs
                      {session.duration && ` • ${session.duration} min`}
                    </p>
                  </div>
                  <svg
                    className={`w-5 h-5 text-gray-400 transition-transform ${
                      expandedSession === session.id ? 'rotate-180' : ''
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </div>
              </div>

              {expandedSession === session.id && (
                <div className="px-4 pb-4 bg-gray-50">
                  <table className="min-w-full">
                    <thead>
                      <tr className="text-left text-xs text-gray-500 uppercase">
                        <th className="pb-2">Exercise</th>
                        <th className="pb-2 text-center">Sets</th>
                        <th className="pb-2 text-center">Reps</th>
                        <th className="pb-2 text-right">Weight</th>
                        <th className="pb-2 text-right">Volume</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {session.exercises.map((exercise, idx) => (
                        <tr key={idx} className="text-sm">
                          <td className="py-2 font-medium text-gray-800">
                            {exercise.name}
                          </td>
                          <td className="py-2 text-center text-gray-600">
                            {exercise.sets}
                          </td>
                          <td className="py-2 text-center text-gray-600">
                            {exercise.reps}
                          </td>
                          <td className="py-2 text-right text-gray-600">
                            {exercise.weight} lbs
                          </td>
                          <td className="py-2 text-right font-semibold text-gray-800">
                            {(exercise.sets * exercise.reps * exercise.weight).toLocaleString()} lbs
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {session.notes && (
                    <div className="mt-3 p-3 bg-blue-50 rounded">
                      <p className="text-sm text-gray-700">
                        <span className="font-semibold">Notes:</span> {session.notes}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-lg shadow">
          <p className="text-sm text-gray-500">Total Workouts</p>
          <p className="text-2xl font-bold text-gray-800 mt-1">{sessions.length}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <p className="text-sm text-gray-500">Total Exercises</p>
          <p className="text-2xl font-bold text-gray-800 mt-1">
            {sessions.reduce((sum, s) => sum + s.exercises.length, 0)}
          </p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <p className="text-sm text-gray-500">Total Volume</p>
          <p className="text-2xl font-bold text-gray-800 mt-1">
            {sessions.reduce((sum, s) => sum + calculateTotalVolume(s), 0).toLocaleString()}
            <span className="text-sm font-normal text-gray-500"> lbs</span>
          </p>
        </div>
      </div>
    </div>
  );
};
