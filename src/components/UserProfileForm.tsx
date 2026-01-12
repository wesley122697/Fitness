import React, { useState } from 'react';
import type { UserProfile } from '../types';

interface UserProfileFormProps {
  initialProfile?: UserProfile;
  onSave: (profile: UserProfile) => void;
}

export const UserProfileForm: React.FC<UserProfileFormProps> = ({ initialProfile, onSave }) => {
  const [profile, setProfile] = useState<UserProfile>(
    initialProfile || {
      name: '',
      age: 25,
      weight: 150,
      height: 68,
      experience: 'beginner',
      goals: [],
      preferences: {
        workoutDays: 3,
        focusAreas: [],
      },
    }
  );

  const [selectedGoals, setSelectedGoals] = useState<Set<string>>(
    new Set(initialProfile?.goals || [])
  );

  const availableGoals = [
    'strength',
    'muscle gain',
    'fat loss',
    'endurance',
    'athletic performance',
    'general fitness',
  ];

  const handleGoalToggle = (goal: string) => {
    const newGoals = new Set(selectedGoals);
    if (newGoals.has(goal)) {
      newGoals.delete(goal);
    } else {
      newGoals.add(goal);
    }
    setSelectedGoals(newGoals);
    setProfile({ ...profile, goals: Array.from(newGoals) });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ ...profile, goals: Array.from(selectedGoals) });
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Your Profile</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
          <input
            type="text"
            value={profile.name}
            onChange={e => setProfile({ ...profile, name: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Age</label>
            <input
              type="number"
              value={profile.age}
              onChange={e => setProfile({ ...profile, age: parseInt(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              min="13"
              max="120"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Weight (lbs)
            </label>
            <input
              type="number"
              value={profile.weight}
              onChange={e => setProfile({ ...profile, weight: parseFloat(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              min="50"
              max="500"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Height (inches)
            </label>
            <input
              type="number"
              value={profile.height}
              onChange={e => setProfile({ ...profile, height: parseFloat(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              min="48"
              max="96"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Experience Level
            </label>
            <select
              value={profile.experience}
              onChange={e =>
                setProfile({
                  ...profile,
                  experience: e.target.value as 'beginner' | 'intermediate' | 'advanced',
                })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Fitness Goals (select all that apply)
          </label>
          <div className="grid grid-cols-2 gap-2">
            {availableGoals.map(goal => (
              <label key={goal} className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedGoals.has(goal)}
                  onChange={() => handleGoalToggle(goal)}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700 capitalize">{goal}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Preferred Workout Days per Week
          </label>
          <input
            type="number"
            value={profile.preferences?.workoutDays || 3}
            onChange={e =>
              setProfile({
                ...profile,
                preferences: {
                  ...profile.preferences,
                  workoutDays: parseInt(e.target.value),
                  focusAreas: profile.preferences?.focusAreas || [],
                },
              })
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            min="1"
            max="7"
          />
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors font-medium"
        >
          Save Profile
        </button>
      </form>
    </div>
  );
};
