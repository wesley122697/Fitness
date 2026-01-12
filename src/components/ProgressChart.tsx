import React, { useState } from 'react';
import type { WorkoutSession } from '../types';

interface ProgressChartProps {
  sessions: WorkoutSession[];
}

export const ProgressChart: React.FC<ProgressChartProps> = ({ sessions }) => {
  const [selectedExercise, setSelectedExercise] = useState<string>('all');

  // Get unique exercises
  const allExercises = new Set<string>();
  sessions.forEach(session => {
    session.exercises.forEach(exercise => {
      allExercises.add(exercise.name);
    });
  });

  const exerciseList = Array.from(allExercises).sort();

  // Calculate progress data
  const calculateProgress = () => {
    const sortedSessions = [...sessions].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    return sortedSessions.map(session => {
      const date = new Date(session.date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });

      if (selectedExercise === 'all') {
        const totalVolume = session.exercises.reduce(
          (sum, ex) => sum + ex.sets * ex.reps * ex.weight,
          0
        );
        return { date, value: totalVolume, label: 'Total Volume' };
      } else {
        const exercise = session.exercises.find(ex => ex.name === selectedExercise);
        if (exercise) {
          const maxWeight = exercise.weight;
          return { date, value: maxWeight, label: 'Max Weight' };
        }
        return null;
      }
    }).filter(item => item !== null);
  };

  const progressData = calculateProgress();

  if (progressData.length === 0) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <p className="text-gray-500">No data available for the selected exercise</p>
        </div>
      </div>
    );
  }

  const maxValue = Math.max(...progressData.map(d => d.value));
  const minValue = Math.min(...progressData.map(d => d.value));

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Progress Tracking</h2>
          <select
            value={selectedExercise}
            onChange={e => setSelectedExercise(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Exercises (Total Volume)</option>
            {exerciseList.map(exercise => (
              <option key={exercise} value={exercise}>
                {exercise}
              </option>
            ))}
          </select>
        </div>

        <div className="relative h-64 mb-8">
          {/* Y-axis */}
          <div className="absolute left-0 top-0 bottom-0 w-12 flex flex-col justify-between text-xs text-gray-500">
            <span>{maxValue.toLocaleString()}</span>
            <span>{Math.round((maxValue + minValue) / 2).toLocaleString()}</span>
            <span>{minValue.toLocaleString()}</span>
          </div>

          {/* Chart area */}
          <div className="ml-12 h-full border-l-2 border-b-2 border-gray-300 relative">
            <svg className="absolute inset-0 w-full h-full">
              {/* Grid lines */}
              {[0, 25, 50, 75, 100].map(percent => (
                <line
                  key={percent}
                  x1="0"
                  y1={`${100 - percent}%`}
                  x2="100%"
                  y2={`${100 - percent}%`}
                  stroke="#e5e7eb"
                  strokeWidth="1"
                />
              ))}

              {/* Line chart */}
              {progressData.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#3b82f6"
                  strokeWidth="3"
                  points={progressData
                    .map((point, idx) => {
                      const x = (idx / (progressData.length - 1)) * 100;
                      const y =
                        100 - ((point.value - minValue) / (maxValue - minValue || 1)) * 100;
                      return `${x}%,${y}%`;
                    })
                    .join(' ')}
                />
              )}

              {/* Data points */}
              {progressData.map((point, idx) => {
                const x = (idx / (progressData.length - 1 || 1)) * 100;
                const y = 100 - ((point.value - minValue) / (maxValue - minValue || 1)) * 100;
                return (
                  <g key={idx}>
                    <circle
                      cx={`${x}%`}
                      cy={`${y}%`}
                      r="5"
                      fill="#3b82f6"
                      className="cursor-pointer hover:r-7 transition-all"
                    />
                    <title>
                      {point.date}: {point.value.toLocaleString()} lbs
                    </title>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* X-axis labels */}
          <div className="ml-12 mt-2 flex justify-between text-xs text-gray-500">
            {progressData.map((point, idx) => {
              if (idx === 0 || idx === progressData.length - 1 || idx % 3 === 0) {
                return <span key={idx}>{point.date}</span>;
              }
              return null;
            })}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mt-6">
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Current</p>
            <p className="text-2xl font-bold text-gray-800">
              {progressData[progressData.length - 1].value.toLocaleString()}
            </p>
            <p className="text-xs text-gray-500">lbs</p>
          </div>

          <div className="bg-green-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Best</p>
            <p className="text-2xl font-bold text-gray-800">{maxValue.toLocaleString()}</p>
            <p className="text-xs text-gray-500">lbs</p>
          </div>

          <div className="bg-purple-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Progress</p>
            <p className="text-2xl font-bold text-gray-800">
              {progressData.length > 1
                ? `+${(
                    ((progressData[progressData.length - 1].value - progressData[0].value) /
                      progressData[0].value) *
                    100
                  ).toFixed(1)}%`
                : '0%'}
            </p>
            <p className="text-xs text-gray-500">from start</p>
          </div>
        </div>
      </div>
    </div>
  );
};
