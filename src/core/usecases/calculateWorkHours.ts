import type { Attendance, BreakSession } from '../domain/entities/Attendance';
import { calculateDuration, getCurrentTime, minutesToHours } from '../utils/dateUtils';

export const calculateWorkHours = (attendance: Attendance, breaks: BreakSession[]): number => {
  if (!attendance.timeOut) {
    return 0;
  }
  
  const totalMinutes = calculateDuration(attendance.timeIn, attendance.timeOut);
  const breakMinutes = breaks.reduce((sum, b) => {
    if (b.endTime) {
      return sum + calculateDuration(b.startTime, b.endTime);
    }
    return sum;
  }, 0);
  
  const workMinutes = totalMinutes - breakMinutes;
  return minutesToHours(workMinutes);
};

export const startBreak = (attendanceId: string): BreakSession => {
  return {
    id: crypto.randomUUID(),
    attendanceId,
    startTime: getCurrentTime(),
    endTime: null,
    duration: 0,
  };
};

export const endBreak = (breakSession: BreakSession): BreakSession => {
  const endTime = getCurrentTime();
  const duration = calculateDuration(breakSession.startTime, endTime);
  
  return {
    ...breakSession,
    endTime,
    duration,
  };
};

export const calculateWeeklyHours = (attendances: Attendance[]): number => {
  return attendances.reduce((sum, att) => sum + att.totalHours, 0);
};

export const getAverageWorkHours = (attendances: Attendance[]): number => {
  if (attendances.length === 0) return 0;
  const total = calculateWeeklyHours(attendances);
  return Number((total / attendances.length).toFixed(2));
};
