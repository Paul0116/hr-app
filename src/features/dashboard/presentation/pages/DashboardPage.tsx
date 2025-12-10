import { useAttendanceStore } from '../../../../store/useAttendanceStore';
import { useTaskStore } from '../../../../store/useTaskStore';
import { useTimerStore } from '../../../../store/useTimerStore';
import { computeProductivity } from '../../../../core/usecases/computeProductivity';
import { formatDate, getWeekRange } from '../../../../core/utils/dateUtils';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, RadialBarChart, RadialBar } from 'recharts';
import { TrendingUp, TrendingDown, Clock, CheckCircle, Target, Download } from 'lucide-react';
import { motion } from 'framer-motion';
import { exportToExcel, exportToPDF } from '../../../../core/usecases/exportReport';

export const DashboardPage = () => {
  const { getWeeklyAttendances } = useAttendanceStore();
  const { tasks, getDailyTasks } = useTaskStore();
  const { sessions, getDailySessions } = useTimerStore();
  
  const today = new Date();
  const weekRange = getWeekRange(today);
  const weeklyAttendances = getWeeklyAttendances(weekRange.start);
  
  const weeklyScores = weeklyAttendances.map(attendance => {
    const dailyTasks = tasks.filter(t => t.date === attendance.date);
    const dailySessions = sessions.filter(s => s.startTime.startsWith(attendance.date));
    
    return computeProductivity({
      attendance,
      tasks: dailyTasks,
      pomodoroSessions: dailySessions,
    });
  });
  
  const avgScore = weeklyScores.length > 0 
    ? weeklyScores.reduce((sum, s) => sum + s.finalScore, 0) / weeklyScores.length 
    : 0;
  
  const lastWeekScores = getWeeklyAttendances(
    formatDate(new Date(new Date().setDate(new Date().getDate() - 14)))
  ).slice(0, 7);
  
  const lastWeekAvg = lastWeekScores.length > 0
    ? lastWeekScores.reduce((sum, att) => sum + att.totalHours, 0) / lastWeekScores.length * 10
    : 0;
  
  const trend = avgScore > lastWeekAvg ? 'up' : avgScore < lastWeekAvg ? 'down' : 'stable';

  const handleExportExcel = () => {
    exportToExcel({
      attendances: weeklyAttendances,
      tasks: tasks.filter(t => {
        const taskDate = new Date(t.date);
        return taskDate >= new Date(weekRange.start) && taskDate <= new Date(weekRange.end);
      }),
      productivityScores: weeklyScores,
      weekStart: weekRange.start,
      weekEnd: weekRange.end,
    });
  };

  const handleExportPDF = () => {
    exportToPDF({
      attendances: weeklyAttendances,
      tasks: tasks.filter(t => {
        const taskDate = new Date(t.date);
        return taskDate >= new Date(weekRange.start) && taskDate <= new Date(weekRange.end);
      }),
      productivityScores: weeklyScores,
      weekStart: weekRange.start,
      weekEnd: weekRange.end,
    });
  };

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <div className="flex gap-2">
          <button
            onClick={handleExportExcel}
            className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium flex items-center gap-2 transition-colors"
          >
            <Download className="w-4 h-4" />
            Excel
          </button>
          <button
            onClick={handleExportPDF}
            className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium flex items-center gap-2 transition-colors"
          >
            <Download className="w-4 h-4" />
            PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Productivity Score"
          value={avgScore.toFixed(0)}
          suffix="/100"
          trend={trend}
          trendValue={Math.abs(avgScore - lastWeekAvg).toFixed(1)}
          icon={<Target className="w-6 h-6" />}
          color="purple"
        />
        <MetricCard
          title="Total Hours"
          value={weeklyAttendances.reduce((sum, att) => sum + att.totalHours, 0).toFixed(1)}
          suffix="h"
          icon={<Clock className="w-6 h-6" />}
          color="blue"
        />
        <MetricCard
          title="Tasks Completed"
          value={tasks.filter(t => t.completed).length.toString()}
          icon={<CheckCircle className="w-6 h-6" />}
          color="green"
        />
        <MetricCard
          title="Focus Sessions"
          value={sessions.filter(s => s.type === 'work' && s.completed).length.toString()}
          icon={<TrendingUp className="w-6 h-6" />}
          color="orange"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ProductivityGauge score={avgScore} />
        <WeeklyTrendChart scores={weeklyScores} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <HoursWorkedChart attendances={weeklyAttendances} />
        <TaskCompletionChart tasks={tasks} weekStart={weekRange.start} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <WorkTypeDistribution attendances={weeklyAttendances} />
        <PomodoroChart sessions={sessions} weekStart={weekRange.start} />
        <WeekCalendar attendances={weeklyAttendances} />
      </div>
    </div>
  );
};

const MetricCard = ({ 
  title, 
  value, 
  suffix, 
  trend, 
  trendValue, 
  icon, 
  color 
}: any) => {
  const colorClasses: Record<string, string> = {
    purple: 'from-purple-500 to-pink-500',
    blue: 'from-blue-500 to-cyan-500',
    green: 'from-green-500 to-emerald-500',
    orange: 'from-orange-500 to-red-500',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-gradient-to-br ${colorClasses[color]} rounded-xl shadow-lg p-6 text-white`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="p-2 bg-white/20 rounded-lg">{icon}</div>
        {trend && (
          <div className="flex items-center gap-1 text-sm">
            {trend === 'up' ? (
              <TrendingUp className="w-4 h-4" />
            ) : trend === 'down' ? (
              <TrendingDown className="w-4 h-4" />
            ) : null}
            <span>{trendValue}</span>
          </div>
        )}
      </div>
      <div className="text-3xl font-bold mb-1">
        {value}
        {suffix && <span className="text-xl opacity-75">{suffix}</span>}
      </div>
      <div className="text-sm opacity-90">{title}</div>
    </motion.div>
  );
};

const ProductivityGauge = ({ score }: { score: number }) => {
  const data = [{ value: score, fill: score >= 70 ? '#10b981' : score >= 50 ? '#f59e0b' : '#ef4444' }];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
    >
      <h2 className="text-xl font-semibold mb-4">Weekly Productivity Score</h2>
      <div className="relative">
        <ResponsiveContainer width="100%" height={250}>
          <RadialBarChart
            cx="50%"
            cy="50%"
            innerRadius="70%"
            outerRadius="100%"
            data={data}
            startAngle={180}
            endAngle={0}
          >
            <RadialBar
              background
              dataKey="value"
              cornerRadius={10}
            />
          </RadialBarChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center mt-8">
            <div className="text-5xl font-bold">{score.toFixed(0)}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">out of 100</div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const WeeklyTrendChart = ({ scores }: any) => {
  const chartData = scores.map((score: any) => ({
    date: new Date(score.date).toLocaleDateString('en-US', { weekday: 'short' }),
    score: score.finalScore,
  }));

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.1 }}
      className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
    >
      <h2 className="text-xl font-semibold mb-4">Productivity Trend</h2>
      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
          <XAxis dataKey="date" stroke="#9ca3af" />
          <YAxis stroke="#9ca3af" domain={[0, 100]} />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: '#1f2937', 
              border: 'none', 
              borderRadius: '8px',
              color: '#fff' 
            }} 
          />
          <Line 
            type="monotone" 
            dataKey="score" 
            stroke="#8b5cf6" 
            strokeWidth={3}
            dot={{ fill: '#8b5cf6', r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </motion.div>
  );
};

const HoursWorkedChart = ({ attendances }: any) => {
  const chartData = attendances.map((att: any) => ({
    date: new Date(att.date).toLocaleDateString('en-US', { weekday: 'short' }),
    hours: att.totalHours,
  }));

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.2 }}
      className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
    >
      <h2 className="text-xl font-semibold mb-4">Hours Worked</h2>
      <ResponsiveContainer width="100%" height={250}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
          <XAxis dataKey="date" stroke="#9ca3af" />
          <YAxis stroke="#9ca3af" />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: '#1f2937', 
              border: 'none', 
              borderRadius: '8px',
              color: '#fff' 
            }} 
          />
          <Bar dataKey="hours" fill="#3b82f6" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </motion.div>
  );
};

const TaskCompletionChart = ({ tasks, weekStart }: any) => {
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 7);
  
  const weekTasks = tasks.filter((t: any) => {
    const taskDate = new Date(t.date);
    return taskDate >= new Date(weekStart) && taskDate < weekEnd;
  });

  const completed = weekTasks.filter((t: any) => t.completed).length;
  const pending = weekTasks.length - completed;

  const data = [
    { name: 'Completed', value: completed, color: '#10b981' },
    { name: 'Pending', value: pending, color: '#f59e0b' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.3 }}
      className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
    >
      <h2 className="text-xl font-semibold mb-4">Task Completion</h2>
      <ResponsiveContainer width="100%" height={250}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={90}
            paddingAngle={5}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
      <div className="flex justify-center gap-6 mt-4">
        {data.map((entry) => (
          <div key={entry.name} className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
            <span className="text-sm">{entry.name}: {entry.value}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

const WorkTypeDistribution = ({ attendances }: any) => {
  const office = attendances.filter((att: any) => att.workType === 'office').length;
  const wfh = attendances.filter((att: any) => att.workType === 'wfh').length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
    >
      <h2 className="text-xl font-semibold mb-4">Work Location</h2>
      <div className="space-y-4">
        <div>
          <div className="flex justify-between text-sm mb-2">
            <span>Office</span>
            <span className="font-medium">{office} days</span>
          </div>
          <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(office / (office + wfh)) * 100}%` }}
              className="h-full bg-blue-500"
            />
          </div>
        </div>
        <div>
          <div className="flex justify-between text-sm mb-2">
            <span>Work From Home</span>
            <span className="font-medium">{wfh} days</span>
          </div>
          <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(wfh / (office + wfh)) * 100}%` }}
              className="h-full bg-green-500"
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const PomodoroChart = ({ sessions, weekStart }: any) => {
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 7);
  
  const weekSessions = sessions.filter((s: any) => {
    const sessionDate = new Date(s.startTime);
    return sessionDate >= new Date(weekStart) && sessionDate < weekEnd && s.type === 'work';
  });

  const completed = weekSessions.filter((s: any) => s.completed).length;
  const interrupted = weekSessions.filter((s: any) => s.interrupted).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
      className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
    >
      <h2 className="text-xl font-semibold mb-4">Pomodoro Stats</h2>
      <div className="space-y-4">
        <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
          <div className="text-3xl font-bold text-purple-600 dark:text-purple-400">
            {completed}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Completed Sessions
          </div>
        </div>
        <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
          <div className="text-3xl font-bold text-red-600 dark:text-red-400">
            {interrupted}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Interrupted
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const WeekCalendar = ({ attendances }: any) => {
  const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.6 }}
      className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
    >
      <h2 className="text-xl font-semibold mb-4">Week Overview</h2>
      <div className="grid grid-cols-7 gap-2">
        {daysOfWeek.map((day, idx) => {
          const attendance = attendances[idx];
          const hasData = attendance && attendance.totalHours > 0;
          
          return (
            <div key={day} className="text-center">
              <div className="text-xs text-gray-600 dark:text-gray-400 mb-2">{day}</div>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: idx * 0.05 }}
                className={`w-10 h-10 rounded-lg flex items-center justify-center font-medium ${
                  hasData
                    ? attendance.isLate
                      ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
                      : 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                    : 'bg-gray-100 dark:bg-gray-700'
                }`}
              >
                {hasData ? attendance.totalHours.toFixed(0) : '-'}
              </motion.div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
};
