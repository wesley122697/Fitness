import React from 'react';
import type { WorkoutRecommendation as IWorkoutRecommendation } from '../types';

interface WorkoutRecommendationProps {
  recommendation: IWorkoutRecommendation;
  onSaveWorkout: () => void;
}

export const WorkoutRecommendation: React.FC<WorkoutRecommendationProps> = ({
  recommendation,
  onSaveWorkout,
}) => {
  const getIntensityColor = (intensity: string) => {
    switch (intensity) {
      case 'light':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'moderate':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'intense':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const totalVolume = recommendation.suggestedExercises.reduce((sum, exercise) => {
    return sum + exercise.sets * exercise.reps * exercise.weight;
  }, 0);

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-lg shadow-lg p-6 text-white mb-6">
        <h2 className="text-3xl font-bold mb-2">Your Next Workout</h2>
        <p className="text-blue-100">{recommendation.reasoning}</p>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg shadow">
          <p className="text-sm text-gray-500">Estimated Duration</p>
          <p className="text-2xl font-bold text-gray-800 mt-1">
            {recommendation.estimatedDuration}
            <span className="text-sm font-normal text-gray-500"> min</span>
          </p>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <p className="text-sm text-gray-500">Intensity Level</p>
          <div className="mt-2">
            <span
              className={`inline-block px-3 py-1 rounded-full text-sm font-semibold border ${getIntensityColor(
                recommendation.intensity
              )}`}
            >
              {recommendation.intensity.charAt(0).toUpperCase() +
                recommendation.intensity.slice(1)}
            </span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <p className="text-sm text-gray-500">Total Volume</p>
          <p className="text-2xl font-bold text-gray-800 mt-1">
            {totalVolume.toLocaleString()}
            <span className="text-sm font-normal text-gray-500"> lbs</span>
          </p>
        </div>
      </div>

      {recommendation.focusAreas.length > 0 && (
        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <h3 className="font-semibold text-gray-800 mb-2">Focus Areas</h3>
          <div className="flex gap-2 flex-wrap">
            {recommendation.focusAreas.map((area, idx) => (
              <span
                key={idx}
                className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium capitalize"
              >
                {area}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="p-4 bg-gray-50 border-b border-gray-200">
          <h3 className="font-semibold text-gray-800">Suggested Exercises</h3>
        </div>

        <div className="divide-y divide-gray-200">
          {recommendation.suggestedExercises.map((exercise, idx) => (
            <div key={idx} className="p-4 hover:bg-gray-50 transition-colors">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-800 text-lg">{exercise.name}</h4>
                  <div className="mt-2 flex gap-6 text-sm">
                    <div>
                      <span className="text-gray-500">Sets:</span>
                      <span className="ml-2 font-semibold text-gray-800">{exercise.sets}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Reps:</span>
                      <span className="ml-2 font-semibold text-gray-800">{exercise.reps}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Weight:</span>
                      <span className="ml-2 font-semibold text-gray-800">
                        {exercise.weight} lbs
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">Volume</p>
                  <p className="text-xl font-bold text-gray-800">
                    {(exercise.sets * exercise.reps * exercise.weight).toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-400">lbs</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 flex gap-4">
        <button
          onClick={onSaveWorkout}
          className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-md hover:bg-blue-700 transition-colors font-semibold text-lg"
        >
          Save This Workout
        </button>
        <button
          onClick={() => window.print()}
          className="bg-gray-200 text-gray-700 py-3 px-6 rounded-md hover:bg-gray-300 transition-colors font-medium"
        >
          Print Workout
        </button>
      </div>

      <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
        <p className="text-sm text-yellow-800">
          <span className="font-semibold">Tip:</span> Remember to warm up before starting and cool
          down after your workout. Adjust weights as needed based on how you feel.
        </p>
      </div>
    </div>
  );
};
