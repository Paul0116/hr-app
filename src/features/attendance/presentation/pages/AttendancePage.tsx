import { useAttendanceStore } from '../../../../store/useAttendanceStore';
import { Clock, MapPin, Coffee } from 'lucide-react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { useState } from 'react';

export const AttendancePage = () => {
  const { 
    currentAttendance, 
    currentBreak,
    clockIn, 
    clockOut, 
    startBreak, 
    endBreak,
    getTodayAttendance 
  } = useAttendanceStore();
  
  const [workType, setWorkType] = useState<'office' | 'wfh'>('office');
  const todayLog = getTodayAttendance();
  const isClockedIn = currentAttendance !== null;
  const isOnBreak = currentBreak !== null;

  const handleClockIn = () => {
    clockIn(workType);
  };

  const handleClockOut = () => {
    clockOut();
  };

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Attendance</h1>
        <div className="text-lg font-medium text-gray-600 dark:text-gray-300">
          {format(new Date(), 'EEEE, MMMM d, yyyy')}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8"
        >
          <h2 className="text-2xl font-semibold mb-6 flex items-center gap-2">
            <Clock className="w-6 h-6" />
            Time Tracking
          </h2>

          {!isClockedIn && !todayLog && (
            <div className="space-y-6">
              <div className="space-y-3">
                <label className="block text-sm font-medium">Work Location</label>
                <div className="flex gap-3">
                  <button
                    onClick={() => setWorkType('office')}
                    className={`flex-1 py-3 px-4 rounded-lg border-2 transition-all ${
                      workType === 'office'
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300'
                        : 'border-gray-200 dark:border-gray-600'
                    }`}
                  >
                    Office
                  </button>
                  <button
                    onClick={() => setWorkType('wfh')}
                    className={`flex-1 py-3 px-4 rounded-lg border-2 transition-all ${
                      workType === 'wfh'
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300'
                        : 'border-gray-200 dark:border-gray-600'
                    }`}
                  >
                    Work From Home
                  </button>
                </div>
              </div>

              <button
                onClick={handleClockIn}
                className="w-full py-4 bg-green-500 hover:bg-green-600 text-white rounded-lg font-semibold text-lg transition-colors"
              >
                Clock In
              </button>
            </div>
          )}

          {isClockedIn && (
            <div className="space-y-6">
              <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                <div className="flex items-center gap-2 text-green-700 dark:text-green-300 mb-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                  <span className="font-medium">Clocked In</span>
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Time In: {currentAttendance.timeIn}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-1 mt-1">
                  <MapPin className="w-3 h-3" />
                  {currentAttendance.workType === 'office' ? 'Office' : 'Work From Home'}
                </div>
              </div>

              <div className="flex gap-3">
                {!isOnBreak ? (
                  <button
                    onClick={startBreak}
                    className="flex-1 py-3 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
                  >
                    <Coffee className="w-5 h-5" />
                    Start Break
                  </button>
                ) : (
                  <button
                    onClick={endBreak}
                    className="flex-1 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-semibold transition-colors"
                  >
                    End Break
                  </button>
                )}

                <button
                  onClick={handleClockOut}
                  className="flex-1 py-3 bg-red-500 hover:bg-red-600 text-white rounded-lg font-semibold transition-colors"
                >
                  Clock Out
                </button>
              </div>
            </div>
          )}

          {todayLog && !isClockedIn && (
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                <div className="font-medium text-blue-700 dark:text-blue-300 mb-3">Today's Log</div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Time In:</span>
                    <span className="font-medium">{todayLog.timeIn}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Time Out:</span>
                    <span className="font-medium">{todayLog.timeOut || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Total Hours:</span>
                    <span className="font-medium">{todayLog.totalHours.toFixed(2)}h</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Break Time:</span>
                    <span className="font-medium">{todayLog.breakMinutes} min</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </motion.div>

        <WeeklySummary />
      </div>
    </div>
  );
};

const WeeklySummary = () => {
  const { getWeeklyAttendances } = useAttendanceStore();
  const startOfWeek = format(new Date().setDate(new Date().getDate() - new Date().getDay() + 1), 'yyyy-MM-dd');
  const weeklyData = getWeeklyAttendances(startOfWeek);
  
  const totalHours = weeklyData.reduce((sum, att) => sum + att.totalHours, 0);
  const avgHours = weeklyData.length > 0 ? totalHours / weeklyData.length : 0;
  const lateDays = weeklyData.filter(att => att.isLate).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8"
    >
      <h2 className="text-2xl font-semibold mb-6">Weekly Summary</h2>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {totalHours.toFixed(1)}h
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">Total Hours</div>
        </div>
        <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
          <div className="text-2xl font-bold text-green-600 dark:text-green-400">
            {avgHours.toFixed(1)}h
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">Avg/Day</div>
        </div>
        <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
          <div className="text-2xl font-bold text-red-600 dark:text-red-400">
            {lateDays}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">Late Days</div>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="font-semibold text-sm text-gray-600 dark:text-gray-400 uppercase">Recent Logs</h3>
        {weeklyData.slice(-5).reverse().map((attendance) => (
          <div
            key={attendance.id}
            className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg flex justify-between items-center"
          >
            <div>
              <div className="font-medium">{format(new Date(attendance.date), 'EEE, MMM d')}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                {attendance.timeIn} - {attendance.timeOut || 'Ongoing'}
              </div>
            </div>
            <div className="text-right">
              <div className="font-semibold text-lg">{attendance.totalHours.toFixed(1)}h</div>
              <div className={`text-xs px-2 py-1 rounded ${
                attendance.isLate 
                  ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300' 
                  : 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
              }`}>
                {attendance.isLate ? 'Late' : 'On Time'}
              </div>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
};
