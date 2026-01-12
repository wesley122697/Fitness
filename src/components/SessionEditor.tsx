import React, { useState } from 'react';
import type { PlannedSession, PlannedExercise, MuscleGroup } from '../types';

interface SessionEditorProps {
  session: PlannedSession;
  onSave: (session: PlannedSession) => void;
  onCancel: () => void;
}

export const SessionEditor: React.FC<SessionEditorProps> = ({
  session,
  onSave,
  onCancel
}) => {
  const [editedSession, setEditedSession] = useState<PlannedSession>({ ...session });
  const [editingExercise, setEditingExercise] = useState<number | null>(null);

  const handleExerciseChange = (index: number, field: keyof PlannedExercise, value: string | number) => {
    const updatedExercises = [...editedSession.exercises];
    updatedExercises[index] = {
      ...updatedExercises[index],
      [field]: field === 'sets' || field === 'reps' || field === 'weight'
        ? Number(value) || 0
        : value
    };
    setEditedSession({ ...editedSession, exercises: updatedExercises });
  };

  const handleRemoveExercise = (index: number) => {
    const updatedExercises = editedSession.exercises.filter((_, i) => i !== index);
    setEditedSession({ ...editedSession, exercises: updatedExercises });
  };

  const handleAddExercise = () => {
    const newExercise: PlannedExercise = {
      machine: '',
      exercise: '',
      sets: 3,
      reps: 10,
      weight: 0,
      muscleGroup: editedSession.targetMuscleGroups[0] || 'Full Body',
      isNew: true
    };
    setEditedSession({
      ...editedSession,
      exercises: [...editedSession.exercises, newExercise]
    });
    setEditingExercise(editedSession.exercises.length);
  };

  const handleSave = () => {
    // Validate exercises
    const validExercises = editedSession.exercises.filter(
      e => e.machine.trim() !== '' && e.exercise.trim() !== ''
    );

    if (validExercises.length === 0) {
      alert('Please add at least one exercise with a machine and exercise name.');
      return;
    }

    // Recalculate duration and intensity
    const totalSets = validExercises.reduce((sum, e) => sum + e.sets, 0);
    const estimatedDuration = validExercises.length * 5 + 10;
    let intensity: 'light' | 'moderate' | 'intense' = 'moderate';
    if (totalSets < 12) intensity = 'light';
    else if (totalSets > 20) intensity = 'intense';

    onSave({
      ...editedSession,
      exercises: validExercises,
      estimatedDuration,
      intensity
    });
  };

  const muscleGroups: MuscleGroup[] = [
    'Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps',
    'Legs', 'Core', 'Glutes', 'Calves', 'Forearms', 'Full Body'
  ];

  return (
    <div className="bg-white rounded-lg shadow-lg p-4 sm:p-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-800">Edit Session Plan</h2>
          <p className="text-sm text-gray-500 mt-1">
            Review and customize your workout for {editedSession.date}
          </p>
        </div>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
          editedSession.intensity === 'light' ? 'bg-green-100 text-green-800' :
          editedSession.intensity === 'moderate' ? 'bg-yellow-100 text-yellow-800' :
          'bg-red-100 text-red-800'
        }`}>
          {editedSession.intensity}
        </span>
      </div>

      {/* Target muscle groups */}
      <div className="mb-6 p-3 bg-blue-50 rounded-lg">
        <p className="text-sm font-medium text-blue-800">
          Target Muscle Groups: {editedSession.targetMuscleGroups.join(', ')}
        </p>
        <p className="text-sm text-blue-600 mt-1">
          {editedSession.reasoning}
        </p>
      </div>

      {/* Exercises list */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold text-gray-700">Exercises</h3>
          <button
            onClick={handleAddExercise}
            className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1"
          >
            <span className="text-lg">+</span> Add Exercise
          </button>
        </div>

        {editedSession.exercises.map((exercise, index) => (
          <div
            key={index}
            className={`border rounded-lg p-4 transition-colors ${
              editingExercise === index ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
            }`}
          >
            {editingExercise === index ? (
              // Edit mode
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Machine</label>
                    <input
                      type="text"
                      value={exercise.machine}
                      onChange={(e) => handleExerciseChange(index, 'machine', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="e.g., Bench Press"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Exercise</label>
                    <input
                      type="text"
                      value={exercise.exercise}
                      onChange={(e) => handleExerciseChange(index, 'exercise', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="e.g., Flat Bench Press"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Sets</label>
                    <input
                      type="number"
                      min="1"
                      max="10"
                      value={exercise.sets}
                      onChange={(e) => handleExerciseChange(index, 'sets', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Reps</label>
                    <input
                      type="number"
                      min="1"
                      max="50"
                      value={exercise.reps}
                      onChange={(e) => handleExerciseChange(index, 'reps', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Weight</label>
                    <input
                      type="number"
                      min="0"
                      max="1000"
                      step="2.5"
                      value={exercise.weight}
                      onChange={(e) => handleExerciseChange(index, 'weight', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div className="hidden sm:block">
                    <label className="block text-xs font-medium text-gray-600 mb-1">Muscle Group</label>
                    <select
                      value={exercise.muscleGroup}
                      onChange={(e) => handleExerciseChange(index, 'muscleGroup', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      {muscleGroups.map(mg => (
                        <option key={mg} value={mg}>{mg}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => handleRemoveExercise(index)}
                    className="text-red-600 hover:text-red-700 text-sm font-medium px-3 py-1"
                  >
                    Remove
                  </button>
                  <button
                    onClick={() => setEditingExercise(null)}
                    className="bg-blue-600 text-white px-4 py-1 rounded-md text-sm font-medium hover:bg-blue-700"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              // Display mode
              <div
                className="flex justify-between items-center cursor-pointer"
                onClick={() => setEditingExercise(index)}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-800">{exercise.machine}</span>
                    {exercise.isNew && (
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">NEW</span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600">{exercise.exercise}</p>
                  <p className="text-xs text-gray-500 mt-1">{exercise.muscleGroup}</p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-gray-800">
                    {exercise.sets} x {exercise.reps}
                  </p>
                  <p className="text-sm text-gray-600">
                    {exercise.weight > 0 ? `${exercise.weight} lbs` : 'Set weight'}
                  </p>
                  {exercise.previousWeight && exercise.weight > exercise.previousWeight && (
                    <p className="text-xs text-green-600">
                      +{(exercise.weight - exercise.previousWeight).toFixed(1)} lbs
                    </p>
                  )}
                </div>
                <div className="ml-4 text-gray-400">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                </div>
              </div>
            )}
          </div>
        ))}

        {editedSession.exercises.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <p>No exercises added yet.</p>
            <button
              onClick={handleAddExercise}
              className="mt-2 text-blue-600 hover:text-blue-700 font-medium"
            >
              Add your first exercise
            </button>
          </div>
        )}
      </div>

      {/* Summary */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-2xl font-bold text-gray-800">{editedSession.exercises.length}</p>
            <p className="text-xs text-gray-500">Exercises</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-800">
              {editedSession.exercises.reduce((sum, e) => sum + e.sets, 0)}
            </p>
            <p className="text-xs text-gray-500">Total Sets</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-800">~{editedSession.estimatedDuration}</p>
            <p className="text-xs text-gray-500">Minutes</p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-6 flex flex-col sm:flex-row gap-3">
        <button
          onClick={onCancel}
          className="flex-1 bg-gray-100 text-gray-700 py-3 px-4 rounded-md hover:bg-gray-200 transition-colors font-medium"
        >
          Cancel
        </button>
        <button
          onClick={handleSave}
          className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 transition-colors font-medium"
        >
          Save Session to Excel
        </button>
      </div>
    </div>
  );
};
