import { useState, useEffect } from 'react';
import { useTimerStore } from '../../../../store/useTimerStore';
import { Play, Pause, RotateCcw, Settings, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';
import { formatDate } from '../../../../core/utils/dateUtils';
import { calculatePomodoroStats } from '../../../../core/usecases/trackPomodoro';

export const PomodoroPage = () => {
  const {
    currentSession,
    settings,
    isRunning,
    timeRemaining,
    completedSessionsCount,
    startSession,
    pauseSession,
    resumeSession,
    completeSession,
    updateSettings,
    tick,
    getDailySessions,
  } = useTimerStore();

  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      if (isRunning) {
        tick();
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [isRunning, tick]);

  const minutes = Math.floor(timeRemaining / 60);
  const seconds = timeRemaining % 60;
  const progress = currentSession
    ? ((currentSession.duration * 60 - timeRemaining) / (currentSession.duration * 60)) * 100
    : 0;

  const handleStart = () => {
    const shouldLongBreak = completedSessionsCount > 0 && completedSessionsCount % settings.sessionsUntilLongBreak === 0;
    const nextType = !currentSession
      ? 'work'
      : currentSession.type === 'work'
      ? shouldLongBreak
        ? 'long-break'
        : 'short-break'
      : 'work';
    
    startSession(nextType);
  };

  const todaySessions = getDailySessions(formatDate(new Date()));
  const stats = calculatePomodoroStats(todaySessions);

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Pomodoro Focus</h1>
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
        >
          <Settings className="w-6 h-6" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl shadow-2xl p-12 text-white"
          >
            <div className="text-center mb-8">
              <div className="text-lg font-medium mb-2 opacity-90">
                {!currentSession
                  ? 'Ready to focus?'
                  : currentSession.type === 'work'
                  ? 'Focus Session'
                  : currentSession.type === 'short-break'
                  ? 'Short Break'
                  : 'Long Break'}
              </div>
              <div className="text-8xl font-bold font-mono tracking-tight">
                {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
              </div>
            </div>

            <div className="relative h-3 bg-white/20 rounded-full overflow-hidden mb-8">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.3 }}
                className="h-full bg-white rounded-full"
              />
            </div>

            <div className="flex items-center justify-center gap-4">
              {!currentSession ? (
                <button
                  onClick={handleStart}
                  className="px-8 py-4 bg-white text-purple-600 rounded-xl font-semibold text-lg hover:bg-gray-100 transition-colors flex items-center gap-2"
                >
                  <Play className="w-6 h-6" />
                  Start Session
                </button>
              ) : (
                <>
                  <button
                    onClick={isRunning ? pauseSession : resumeSession}
                    className="px-8 py-4 bg-white text-purple-600 rounded-xl font-semibold text-lg hover:bg-gray-100 transition-colors flex items-center gap-2"
                  >
                    {isRunning ? (
                      <>
                        <Pause className="w-6 h-6" />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play className="w-6 h-6" />
                        Resume
                      </>
                    )}
                  </button>
                  <button
                    onClick={completeSession}
                    className="px-6 py-4 bg-white/20 hover:bg-white/30 rounded-xl font-semibold text-lg transition-colors flex items-center gap-2"
                  >
                    <RotateCcw className="w-5 h-5" />
                    Skip
                  </button>
                </>
              )}
            </div>

            <div className="mt-8 text-center">
              <div className="text-sm opacity-75">Sessions completed today</div>
              <div className="text-3xl font-bold mt-1">{stats.completed}</div>
            </div>
          </motion.div>

          <SessionTimeline sessions={todaySessions.slice(-10)} />
        </div>

        <div className="space-y-6">
          <PomodoroStats stats={stats} />
          <SessionProgress 
            completed={completedSessionsCount} 
            target={settings.sessionsUntilLongBreak} 
          />
        </div>
      </div>

      {showSettings && (
        <SettingsModal
          settings={settings}
          onSave={(newSettings) => {
            updateSettings(newSettings);
            setShowSettings(false);
          }}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
};

const SessionTimeline = ({ sessions }: { sessions: any[] }) => {
  return (
    <div className="mt-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <TrendingUp className="w-5 h-5" />
        Recent Sessions
      </h3>
      <div className="space-y-2">
        {sessions.reverse().map((session, idx) => (
          <motion.div
            key={session.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.05 }}
            className={`p-3 rounded-lg flex items-center gap-3 ${
              session.type === 'work'
                ? 'bg-purple-50 dark:bg-purple-900/20 border-l-4 border-purple-500'
                : 'bg-green-50 dark:bg-green-900/20 border-l-4 border-green-500'
            }`}
          >
            <div className={`w-2 h-2 rounded-full ${
              session.completed ? 'bg-green-500' : session.interrupted ? 'bg-red-500' : 'bg-gray-400'
            }`} />
            <div className="flex-1">
              <div className="font-medium text-sm">
                {session.type === 'work' ? 'Focus' : session.type === 'short-break' ? 'Short Break' : 'Long Break'}
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400">
                {session.duration} min • {session.completed ? 'Completed' : session.interrupted ? 'Interrupted' : 'In Progress'}
              </div>
            </div>
            <div className="text-xs text-gray-500">
              {new Date(session.startTime).toLocaleTimeString('en-US', { 
                hour: '2-digit', 
                minute: '2-digit' 
              })}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

const PomodoroStats = ({ stats }: { stats: any }) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
      <h3 className="text-lg font-semibold mb-4">Today's Stats</h3>
      <div className="space-y-4">
        <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
          <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
            {stats.completed}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Completed Sessions
          </div>
        </div>
        <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
          <div className="text-2xl font-bold text-green-600 dark:text-green-400">
            {Math.floor(stats.focusMinutes / 60)}h {stats.focusMinutes % 60}m
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Focus Time
          </div>
        </div>
        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {stats.completionRate.toFixed(0)}%
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Completion Rate
          </div>
        </div>
      </div>
    </div>
  );
};

const SessionProgress = ({ completed, target }: { completed: number; target: number }) => {
  const progress = (completed % target) / target * 100;
  
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
      <h3 className="text-lg font-semibold mb-4">Progress to Long Break</h3>
      <div className="relative">
        <svg className="w-full h-32" viewBox="0 0 200 100">
          <circle
            cx="100"
            cy="100"
            r="80"
            fill="none"
            stroke="currentColor"
            strokeWidth="12"
            className="text-gray-200 dark:text-gray-700"
            strokeDasharray="251.2"
            strokeDashoffset="125.6"
          />
          <motion.circle
            cx="100"
            cy="100"
            r="80"
            fill="none"
            stroke="currentColor"
            strokeWidth="12"
            className="text-purple-500"
            strokeDasharray="251.2"
            strokeDashoffset={125.6 - (251.2 * progress / 100 / 2)}
            strokeLinecap="round"
            initial={{ strokeDashoffset: 125.6 }}
            animate={{ strokeDashoffset: 125.6 - (251.2 * progress / 100 / 2) }}
            transition={{ duration: 0.5 }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="text-3xl font-bold">{completed % target}/{target}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">sessions</div>
          </div>
        </div>
      </div>
    </div>
  );
};

const SettingsModal = ({ 
  settings, 
  onSave, 
  onClose 
}: { 
  settings: any; 
  onSave: (settings: any) => void; 
  onClose: () => void;
}) => {
  const [formData, setFormData] = useState(settings);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-md w-full p-6"
      >
        <h2 className="text-2xl font-bold mb-6">Pomodoro Settings</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Work Duration (minutes)</label>
            <input
              type="number"
              value={formData.workDuration}
              onChange={(e) => setFormData({ ...formData, workDuration: parseInt(e.target.value) })}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
              min="1"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Short Break (minutes)</label>
            <input
              type="number"
              value={formData.shortBreakDuration}
              onChange={(e) => setFormData({ ...formData, shortBreakDuration: parseInt(e.target.value) })}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
              min="1"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Long Break (minutes)</label>
            <input
              type="number"
              value={formData.longBreakDuration}
              onChange={(e) => setFormData({ ...formData, longBreakDuration: parseInt(e.target.value) })}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
              min="1"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Sessions until long break</label>
            <input
              type="number"
              value={formData.sessionsUntilLongBreak}
              onChange={(e) => setFormData({ ...formData, sessionsUntilLongBreak: parseInt(e.target.value) })}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
              min="1"
            />
          </div>
          <div className="flex gap-3 pt-4">
            <button
              onClick={onClose}
              className="flex-1 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => onSave(formData)}
              className="flex-1 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg transition-colors"
            >
              Save
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
