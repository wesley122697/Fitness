import { useState, useEffect, useRef } from 'react';

interface RestTimerProps {
  defaultRestSeconds?: number;
  onComplete?: () => void;
}

export default function RestTimer({
  defaultRestSeconds = 90,
  onComplete,
}: RestTimerProps) {
  const [timeLeft, setTimeLeft] = useState(defaultRestSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const [customTime, setCustomTime] = useState(defaultRestSeconds);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!isRunning) return;

    if (timeLeft === 0) {
      setIsRunning(false);
      if (onComplete) onComplete();
      // Play beep sound
      if (audioRef.current) {
        audioRef.current.play().catch(() => {
          // Ignore if audio play fails (browser policy)
        });
      }
      return;
    }

    const interval = setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, timeLeft, onComplete]);

  const startTimer = () => {
    setTimeLeft(customTime);
    setIsRunning(true);
  };

  const pauseTimer = () => {
    setIsRunning(false);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(customTime);
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const presets = [60, 90, 120, 180]; // 1min, 1.5min, 2min, 3min

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
      {/* Audio element for beep */}
      <audio
        ref={audioRef}
        src="data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIGWe77eegTRAMUKXi7rljHAU"
      />

      <h3 className="text-lg font-semibold mb-4">Rest Timer</h3>

      {/* Timer Display */}
      <div className="text-center mb-6">
        <div
          className={`text-6xl font-bold mb-2 ${
            timeLeft <= 10 && isRunning ? 'text-red-500 animate-pulse' : 'text-gray-900 dark:text-white'
          }`}
        >
          {formatTime(timeLeft)}
        </div>
        <div className="text-sm text-gray-500">
          {isRunning ? 'Rest in progress...' : 'Ready to start'}
        </div>
      </div>

      {/* Control Buttons */}
      <div className="flex gap-2 mb-4">
        {!isRunning ? (
          <button
            onClick={startTimer}
            className="flex-1 bg-blue-600 text-white px-4 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            Start
          </button>
        ) : (
          <button
            onClick={pauseTimer}
            className="flex-1 bg-yellow-600 text-white px-4 py-3 rounded-lg font-medium hover:bg-yellow-700 transition-colors"
          >
            Pause
          </button>
        )}
        <button
          onClick={resetTimer}
          className="flex-1 bg-gray-600 text-white px-4 py-3 rounded-lg font-medium hover:bg-gray-700 transition-colors"
        >
          Reset
        </button>
      </div>

      {/* Time Presets */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Quick Presets
        </label>
        <div className="grid grid-cols-4 gap-2">
          {presets.map((seconds) => (
            <button
              key={seconds}
              onClick={() => {
                setCustomTime(seconds);
                setTimeLeft(seconds);
                setIsRunning(false);
              }}
              className={`px-3 py-2 rounded border text-sm font-medium transition-colors ${
                customTime === seconds
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600'
              }`}
            >
              {seconds >= 60 ? `${seconds / 60}m` : `${seconds}s`}
            </button>
          ))}
        </div>
      </div>

      {/* Custom Time Input */}
      <div>
        <label
          htmlFor="customRestTime"
          className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
        >
          Custom Rest Time (seconds)
        </label>
        <input
          id="customRestTime"
          type="number"
          min="10"
          max="600"
          value={customTime}
          onChange={(e) => {
            const value = parseInt(e.target.value) || 60;
            setCustomTime(value);
            if (!isRunning) {
              setTimeLeft(value);
            }
          }}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
        />
      </div>
    </div>
  );
}
