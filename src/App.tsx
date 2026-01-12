import { useState, useEffect } from 'react';
import type {
  UserProfile,
  WorkoutSession,
  WorkoutRecommendation as IWorkoutRecommendation,
  ExcelData,
  PlannedSession,
  Machine
} from './types';
import { storage } from './utils/storage';
import { RecommendationEngine } from './utils/recommendationEngine';
import { FileParser } from './utils/fileParser';
import { generateNextSession } from './utils/machineSelector';
import { downloadExcel, addSessionToExcelData, createEmptyExcelData } from './utils/excelExporter';
import { UserProfileForm } from './components/UserProfileForm';
import { FileUpload } from './components/FileUpload';
import { WorkoutHistory } from './components/WorkoutHistory';
import { WorkoutRecommendation } from './components/WorkoutRecommendation';
import { ProgressChart } from './components/ProgressChart';
import { SessionEditor } from './components/SessionEditor';

type Tab = 'profile' | 'upload' | 'history' | 'recommendation' | 'progress';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('profile');
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [workoutHistory, setWorkoutHistory] = useState<WorkoutSession[]>([]);
  const [recommendation, setRecommendation] = useState<IWorkoutRecommendation | null>(null);

  // Excel-specific state
  const [excelData, setExcelData] = useState<ExcelData | null>(null);
  const [plannedSession, setPlannedSession] = useState<PlannedSession | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [machines, setMachines] = useState<Machine[]>([]);

  // Load data on mount
  useEffect(() => {
    const profile = storage.getUserProfile();
    const history = storage.getWorkoutHistory();

    if (profile) {
      setUserProfile(profile);
    }
    if (history) {
      setWorkoutHistory(history);
    }

    // Try to load cached Excel data
    const cachedExcelData = localStorage.getItem('fitness_excel_data');
    if (cachedExcelData) {
      try {
        const parsed = JSON.parse(cachedExcelData);
        setExcelData(parsed);
        if (parsed.machines) {
          setMachines(parsed.machines);
        }
      } catch (e) {
        console.error('Failed to parse cached Excel data:', e);
      }
    }
  }, []);

  const handleSaveProfile = (profile: UserProfile) => {
    setUserProfile(profile);
    storage.saveUserProfile(profile);

    // Update Excel data if exists
    if (excelData) {
      const updatedExcelData = {
        ...excelData,
        userProfile: profile
      };
      setExcelData(updatedExcelData);
      localStorage.setItem('fitness_excel_data', JSON.stringify(updatedExcelData));
    }

    alert('Profile saved successfully!');
    if (workoutHistory.length > 0 || excelData) {
      setActiveTab('recommendation');
    } else {
      setActiveTab('upload');
    }
  };

  const handleDataLoaded = (sessions: WorkoutSession[]) => {
    const mergedSessions = [...workoutHistory, ...sessions];

    // Remove duplicates based on date and exercises
    const uniqueSessions = mergedSessions.filter((session, index, self) =>
      index === self.findIndex(s =>
        s.date === session.date &&
        JSON.stringify(s.exercises) === JSON.stringify(session.exercises)
      )
    );

    setWorkoutHistory(uniqueSessions);
    storage.saveWorkoutHistory(uniqueSessions);
    alert(`Successfully loaded ${sessions.length} workout session(s)!`);
    setActiveTab('history');
  };

  const handleExcelDataLoaded = (data: ExcelData) => {
    setExcelData(data);
    setWorkoutHistory(data.sessions);
    setMachines(data.machines);

    // Merge user profile from Excel if available and no profile set
    if (data.userProfile && !userProfile) {
      const mergedProfile: UserProfile = {
        name: data.userProfile.name || '',
        age: data.userProfile.age || 0,
        weight: data.userProfile.weight || 0,
        height: data.userProfile.height || 0,
        experience: data.userProfile.experience || 'intermediate',
        goals: data.userProfile.goals || ['hypertrophy'],
        preferences: data.userProfile.preferences
      };
      setUserProfile(mergedProfile);
      storage.saveUserProfile(mergedProfile);
    }

    // Cache Excel data
    localStorage.setItem('fitness_excel_data', JSON.stringify(data));
    storage.saveWorkoutHistory(data.sessions);

    alert(`Successfully loaded Excel file with ${data.sessions.length} session(s) and ${data.machines.length} machine(s)!`);
    setActiveTab('history');
  };

  const generateRecommendation = () => {
    if (!userProfile) {
      alert('Please set up your profile first!');
      setActiveTab('profile');
      return;
    }

    // Use Excel-based recommendation if we have Excel data
    if (excelData || machines.length > 0) {
      const session = generateNextSession(
        workoutHistory,
        machines.length > 0 ? machines : deriveMachinesFromHistory(workoutHistory),
        userProfile
      );
      setPlannedSession(session);
      setIsEditing(true);
      setActiveTab('recommendation');
      return;
    }

    // Fallback to original recommendation engine
    const engine = new RecommendationEngine(userProfile, workoutHistory);
    const rec = engine.generateRecommendation();
    setRecommendation(rec);
    setActiveTab('recommendation');
  };

  // Derive machines from workout history if no machine list available
  const deriveMachinesFromHistory = (sessions: WorkoutSession[]): Machine[] => {
    const machineMap = new Map<string, Machine>();

    for (const session of sessions) {
      for (const exercise of session.exercises) {
        if (exercise.machine && !machineMap.has(exercise.machine)) {
          machineMap.set(exercise.machine, {
            name: exercise.machine,
            muscleGroup: exercise.muscleGroup || 'Full Body',
            available: true
          });
        }
      }
    }

    return Array.from(machineMap.values());
  };

  const handleSaveWorkout = () => {
    if (!recommendation) return;

    const newSession: WorkoutSession = {
      id: `workout-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      exercises: recommendation.suggestedExercises,
      duration: recommendation.estimatedDuration,
      notes: `${recommendation.intensity} intensity workout`,
    };

    const updatedHistory = [...workoutHistory, newSession];
    setWorkoutHistory(updatedHistory);
    storage.saveWorkoutHistory(updatedHistory);
    alert('Workout saved to history!');
    setActiveTab('history');
  };

  const handleSavePlannedSession = (session: PlannedSession) => {
    // Update Excel data with new session
    const currentExcelData = excelData || createEmptyExcelData();
    const updatedExcelData = addSessionToExcelData(currentExcelData, session);

    setExcelData(updatedExcelData);
    setWorkoutHistory(updatedExcelData.sessions);
    setMachines(updatedExcelData.machines);

    // Cache updated data
    localStorage.setItem('fitness_excel_data', JSON.stringify(updatedExcelData));
    storage.saveWorkoutHistory(updatedExcelData.sessions);

    // Download updated Excel file
    try {
      downloadExcel(updatedExcelData);
      alert('Session saved! Your updated Excel file has been downloaded.');
    } catch (error) {
      console.error('Failed to download Excel:', error);
      alert('Session saved to app, but Excel download failed. Your data is safe.');
    }

    setPlannedSession(null);
    setIsEditing(false);
    setActiveTab('history');
  };

  const handleCancelEdit = () => {
    setPlannedSession(null);
    setIsEditing(false);
  };

  const handleExport = () => {
    if (excelData) {
      try {
        downloadExcel(excelData);
      } catch (error) {
        console.error('Excel export failed:', error);
        // Fallback to CSV
        FileParser.exportToCSV(workoutHistory);
      }
    } else {
      FileParser.exportToCSV(workoutHistory);
    }
  };

  const handleClearData = () => {
    if (confirm('Are you sure you want to clear all data? This cannot be undone.')) {
      storage.clearAllData();
      localStorage.removeItem('fitness_excel_data');
      setUserProfile(null);
      setWorkoutHistory([]);
      setRecommendation(null);
      setExcelData(null);
      setPlannedSession(null);
      setMachines([]);
      setActiveTab('profile');
      alert('All data cleared!');
    }
  };

  const tabs: { id: Tab; label: string; icon: string }[] = [
    { id: 'profile', label: 'Profile', icon: '👤' },
    { id: 'upload', label: 'Upload Data', icon: '📤' },
    { id: 'history', label: 'History', icon: '📊' },
    { id: 'recommendation', label: 'Next Workout', icon: '💪' },
    { id: 'progress', label: 'Progress', icon: '📈' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200">
      {/* Header */}
      <header className="bg-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 py-3 sm:py-4">
          <div className="flex justify-between items-center gap-2">
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800 truncate">
              💪 <span className="hidden sm:inline">Fitness Workout Planner</span>
              <span className="sm:hidden">FitPlan</span>
            </h1>
            <div className="flex gap-1 sm:gap-2 flex-shrink-0">
              {excelData && (
                <span className="hidden sm:flex items-center text-xs text-green-600 bg-green-50 px-2 py-1 rounded">
                  Excel Mode
                </span>
              )}
              {userProfile && (
                <button
                  onClick={generateRecommendation}
                  className="bg-blue-600 text-white px-2 sm:px-4 py-2 rounded-md hover:bg-blue-700 active:bg-blue-800 transition-colors font-medium text-xs sm:text-sm whitespace-nowrap"
                  title="Get Workout Recommendation"
                >
                  <span className="hidden sm:inline">Get Workout</span>
                  <span className="sm:hidden">💪</span>
                </button>
              )}
              {(userProfile || workoutHistory.length > 0) && (
                <button
                  onClick={handleClearData}
                  className="bg-red-600 text-white px-2 sm:px-4 py-2 rounded-md hover:bg-red-700 active:bg-red-800 transition-colors font-medium text-xs sm:text-sm"
                  title="Clear All Data"
                >
                  <span className="hidden sm:inline">Clear</span>
                  <span className="sm:hidden">🗑️</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white shadow-sm border-t border-gray-200 sticky top-[60px] sm:top-[68px] z-40">
        <div className="max-w-7xl mx-auto">
          <div className="flex overflow-x-auto no-scrollbar">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-shrink-0 px-3 sm:px-6 py-3 font-medium transition-colors relative text-sm sm:text-base whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50 active:bg-gray-100'
                }`}
              >
                <span className="mr-1 sm:mr-2">{tab.icon}</span>
                <span className="hidden xs:inline">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-2 sm:px-4 py-4 sm:py-8 pb-safe">
        {activeTab === 'profile' && (
          <UserProfileForm initialProfile={userProfile || undefined} onSave={handleSaveProfile} />
        )}

        {activeTab === 'upload' && (
          <FileUpload
            onDataLoaded={handleDataLoaded}
            onExcelDataLoaded={handleExcelDataLoaded}
          />
        )}

        {activeTab === 'history' && (
          <div>
            {/* Machine summary if Excel data loaded */}
            {machines.length > 0 && (
              <div className="mb-6 p-4 bg-white rounded-lg shadow">
                <h3 className="text-sm font-semibold text-gray-700 mb-2">Available Machines ({machines.length})</h3>
                <div className="flex flex-wrap gap-2">
                  {machines.slice(0, 10).map((machine, index) => (
                    <span
                      key={index}
                      className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded"
                    >
                      {machine.name} ({machine.muscleGroup})
                    </span>
                  ))}
                  {machines.length > 10 && (
                    <span className="text-xs text-gray-500">+{machines.length - 10} more</span>
                  )}
                </div>
              </div>
            )}
            <WorkoutHistory sessions={workoutHistory} onExport={handleExport} />
          </div>
        )}

        {activeTab === 'recommendation' && (
          <>
            {isEditing && plannedSession ? (
              <SessionEditor
                session={plannedSession}
                onSave={handleSavePlannedSession}
                onCancel={handleCancelEdit}
              />
            ) : recommendation ? (
              <WorkoutRecommendation
                recommendation={recommendation}
                onSaveWorkout={handleSaveWorkout}
              />
            ) : (
              <div className="text-center py-12 bg-white rounded-lg shadow">
                <p className="text-gray-500 text-lg mb-4">No recommendation available</p>
                <button
                  onClick={generateRecommendation}
                  className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 transition-colors font-medium"
                >
                  Generate Recommendation
                </button>
              </div>
            )}
          </>
        )}

        {activeTab === 'progress' && <ProgressChart sessions={workoutHistory} />}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-6 text-center text-gray-600 text-sm">
          <p>
            Track your fitness journey and get personalized workout recommendations based on your
            data.
          </p>
          <p className="mt-2 text-xs text-gray-500">
            {excelData
              ? 'Excel mode: Your data is saved to Excel files for portability.'
              : 'Data is stored locally in your browser. Clear your browser data to reset.'}
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
