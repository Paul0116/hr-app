import { useState, useEffect } from 'react';
import { useTaskStore } from '../../../../store/useTaskStore';
import type { Task } from '../../../../core/domain/entities/Task';
import { formatDate } from '../../../../core/utils/dateUtils';
import { Plus, Play, Pause, CheckCircle, Circle, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const TasksPage = () => {
  const { tasks, addTask, toggleTaskComplete, deleteTask, getDailyTasks } = useTaskStore();
  const [showAddTask, setShowAddTask] = useState(false);
  const [timer, setTimer] = useState<{ taskId: string; seconds: number } | null>(null);
  const [timerActive, setTimerActive] = useState(false);
  
  const today = formatDate(new Date());
  const todayTasks = getDailyTasks(today);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (timerActive && timer) {
      interval = setInterval(() => {
        setTimer(prev => prev ? { ...prev, seconds: prev.seconds + 1 } : null);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timerActive, timer]);

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const startTimer = (taskId: string) => {
    setTimer({ taskId, seconds: 0 });
    setTimerActive(true);
  };

  const stopTimer = () => {
    if (timer) {
      const duration = Math.floor(timer.seconds / 60);
      const task = tasks.find(t => t.id === timer.taskId);
      if (task) {
        addTask({
          userId: task.userId,
          title: task.title,
          description: task.description,
          project: task.project,
          duration: duration,
          date: today,
          completed: false,
        });
      }
    }
    setTimer(null);
    setTimerActive(false);
  };

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Task Tracker</h1>
        <button
          onClick={() => setShowAddTask(true)}
          className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium flex items-center gap-2 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Add Task
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Today's Tasks</h2>
            
            <AnimatePresence>
              {todayTasks.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  No tasks for today. Add one to get started!
                </div>
              ) : (
                <div className="space-y-3">
                  {todayTasks.map((task) => (
                    <TaskItem
                      key={task.id}
                      task={task}
                      onToggle={() => toggleTaskComplete(task.id)}
                      onDelete={() => deleteTask(task.id)}
                      onStartTimer={() => startTimer(task.id)}
                      isTimerActive={timer?.taskId === task.id && timerActive}
                    />
                  ))}
                </div>
              )}
            </AnimatePresence>
          </div>

          <TaskSummary tasks={todayTasks} />
        </div>

        <div className="space-y-6">
          {timer && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl shadow-lg p-6 text-white"
            >
              <h3 className="text-lg font-semibold mb-4">Active Timer</h3>
              <div className="text-5xl font-bold text-center mb-6 font-mono">
                {formatTime(timer.seconds)}
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setTimerActive(!timerActive)}
                  className="flex-1 py-3 bg-white/20 hover:bg-white/30 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                >
                  {timerActive ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                  {timerActive ? 'Pause' : 'Resume'}
                </button>
                <button
                  onClick={stopTimer}
                  className="flex-1 py-3 bg-red-500/80 hover:bg-red-500 rounded-lg font-medium transition-colors"
                >
                  Stop & Save
                </button>
              </div>
            </motion.div>
          )}

          <ProjectBreakdown tasks={todayTasks} />
        </div>
      </div>

      {showAddTask && (
        <AddTaskModal onClose={() => setShowAddTask(false)} />
      )}
    </div>
  );
};

const TaskItem = ({ 
  task, 
  onToggle, 
  onDelete, 
  onStartTimer,
  isTimerActive 
}: { 
  task: Task; 
  onToggle: () => void; 
  onDelete: () => void;
  onStartTimer: () => void;
  isTimerActive: boolean;
}) => {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -100 }}
      className={`p-4 rounded-lg border-2 transition-all ${
        task.completed
          ? 'bg-gray-50 dark:bg-gray-700/30 border-gray-200 dark:border-gray-600'
          : 'bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600 hover:border-blue-300 dark:hover:border-blue-500'
      }`}
    >
      <div className="flex items-start gap-3">
        <button onClick={onToggle} className="mt-1">
          {task.completed ? (
            <CheckCircle className="w-6 h-6 text-green-500" />
          ) : (
            <Circle className="w-6 h-6 text-gray-400" />
          )}
        </button>
        
        <div className="flex-1">
          <div className={`font-medium ${task.completed ? 'line-through text-gray-400' : ''}`}>
            {task.title}
          </div>
          {task.description && (
            <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {task.description}
            </div>
          )}
          <div className="flex items-center gap-3 mt-2">
            {task.project && (
              <span className="text-xs px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded">
                {task.project}
              </span>
            )}
            <span className="text-xs text-gray-500">
              {task.duration} min
            </span>
            {task.priority && (
              <span className={`text-xs px-2 py-1 rounded ${
                task.priority === 'high' 
                  ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
                  : task.priority === 'medium'
                  ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
              }`}>
                {task.priority}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!task.completed && !isTimerActive && (
            <button
              onClick={onStartTimer}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-lg transition-colors"
            >
              <Play className="w-5 h-5 text-green-600 dark:text-green-400" />
            </button>
          )}
          <button
            onClick={onDelete}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-lg transition-colors"
          >
            <Trash2 className="w-5 h-5 text-red-600 dark:text-red-400" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

const TaskSummary = ({ tasks }: { tasks: Task[] }) => {
  const completed = tasks.filter(t => t.completed).length;
  const totalDuration = tasks.reduce((sum, t) => sum + t.duration, 0);
  const completionRate = tasks.length > 0 ? (completed / tasks.length) * 100 : 0;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
      <h3 className="text-lg font-semibold mb-4">Summary</h3>
      <div className="grid grid-cols-3 gap-4">
        <div className="text-center">
          <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">{tasks.length}</div>
          <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">Total Tasks</div>
        </div>
        <div className="text-center">
          <div className="text-3xl font-bold text-green-600 dark:text-green-400">{completed}</div>
          <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">Completed</div>
        </div>
        <div className="text-center">
          <div className="text-3xl font-bold text-purple-600 dark:text-purple-400">
            {Math.floor(totalDuration / 60)}h {totalDuration % 60}m
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">Time Logged</div>
        </div>
      </div>
      <div className="mt-4">
        <div className="flex justify-between text-sm mb-2">
          <span>Completion Rate</span>
          <span className="font-medium">{completionRate.toFixed(0)}%</span>
        </div>
        <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${completionRate}%` }}
            className="h-full bg-gradient-to-r from-green-400 to-green-600"
          />
        </div>
      </div>
    </div>
  );
};

const ProjectBreakdown = ({ tasks }: { tasks: Task[] }) => {
  const projectStats = tasks.reduce((acc, task) => {
    const project = task.project || 'Uncategorized';
    if (!acc[project]) {
      acc[project] = { count: 0, duration: 0 };
    }
    acc[project].count++;
    acc[project].duration += task.duration;
    return acc;
  }, {} as Record<string, { count: number; duration: number }>);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
      <h3 className="text-lg font-semibold mb-4">By Project</h3>
      <div className="space-y-3">
        {Object.entries(projectStats).map(([project, stats]) => (
          <div key={project} className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
            <div className="font-medium">{project}</div>
            <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mt-1">
              <span>{stats.count} tasks</span>
              <span>{stats.duration} min</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const AddTaskModal = ({ onClose }: { onClose: () => void }) => {
  const { addTask } = useTaskStore();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    project: '',
    duration: 30,
    priority: 'medium' as 'low' | 'medium' | 'high',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addTask({
      userId: 'user-1',
      title: formData.title,
      description: formData.description,
      project: formData.project,
      duration: formData.duration,
      date: formatDate(new Date()),
      completed: false,
      priority: formData.priority,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-md w-full p-6"
      >
        <h2 className="text-2xl font-bold mb-6">Add New Task</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Task Title</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
              rows={3}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Project</label>
            <input
              type="text"
              value={formData.project}
              onChange={(e) => setFormData({ ...formData, project: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Duration (minutes)</label>
            <input
              type="number"
              value={formData.duration}
              onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
              min="1"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Priority</label>
            <select
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
            >
              Add Task
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
