import { create } from 'zustand';
import type { Attendance, BreakSession } from '../core/domain/entities/Attendance';
import { formatDate, getCurrentTime, isLateEntry } from '../core/utils/dateUtils';
import { calculateWorkHours } from '../core/usecases/calculateWorkHours';

interface AttendanceState {
  attendances: Attendance[];
  breaks: BreakSession[];
  currentAttendance: Attendance | null;
  currentBreak: BreakSession | null;
  clockIn: (workType: 'office' | 'wfh', geoLocation?: { lat: number; lng: number }) => void;
  clockOut: () => void;
  startBreak: () => void;
  endBreak: () => void;
  addManualLog: (log: Omit<Attendance, 'id'>) => void;
  getWeeklyAttendances: (weekStart: string) => Attendance[];
  getTodayAttendance: () => Attendance | null;
}

const generateMockData = (): Attendance[] => {
  const today = new Date();
  const mockData: Attendance[] = [];
  
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = formatDate(date);
    
    const timeIn = `0${8 + Math.floor(Math.random() * 2)}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}:00`;
    const hoursWorked = 7 + Math.random() * 2;
    const breakMins = 30 + Math.floor(Math.random() * 30);
    
    mockData.push({
      id: crypto.randomUUID(),
      userId: 'user-1',
      date: dateStr,
      timeIn,
      timeOut: `${17 + Math.floor(Math.random() * 2)}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}:00`,
      totalHours: Number(hoursWorked.toFixed(2)),
      breakMinutes: breakMins,
      isLate: isLateEntry(timeIn),
      status: 'approved',
      workType: Math.random() > 0.5 ? 'office' : 'wfh',
      geoLocation: null,
    });
  }
  
  return mockData;
};

export const useAttendanceStore = create<AttendanceState>((set, get) => ({
  attendances: generateMockData(),
  breaks: [],
  currentAttendance: null,
  currentBreak: null,
  
  clockIn: (workType, geoLocation) => {
    const timeIn = getCurrentTime().split(' ')[1];
    const attendance: Attendance = {
      id: crypto.randomUUID(),
      userId: 'user-1',
      date: formatDate(new Date()),
      timeIn,
      timeOut: null,
      totalHours: 0,
      breakMinutes: 0,
      isLate: isLateEntry(timeIn),
      status: 'pending',
      workType,
      geoLocation: geoLocation || null,
    };
    
    set({ currentAttendance: attendance });
  },
  
  clockOut: () => {
    const { currentAttendance, breaks } = get();
    if (!currentAttendance) return;
    
    const timeOut = getCurrentTime().split(' ')[1];
    const attendanceBreaks = breaks.filter(b => b.attendanceId === currentAttendance.id);
    const totalHours = calculateWorkHours(
      { ...currentAttendance, timeOut },
      attendanceBreaks
    );
    const breakMinutes = attendanceBreaks.reduce((sum, b) => sum + b.duration, 0);
    
    const completedAttendance: Attendance = {
      ...currentAttendance,
      timeOut,
      totalHours,
      breakMinutes,
      status: 'approved',
    };
    
    set(state => ({
      attendances: [...state.attendances, completedAttendance],
      currentAttendance: null,
    }));
  },
  
  startBreak: () => {
    const { currentAttendance } = get();
    if (!currentAttendance) return;
    
    const breakSession: BreakSession = {
      id: crypto.randomUUID(),
      attendanceId: currentAttendance.id,
      startTime: getCurrentTime(),
      endTime: null,
      duration: 0,
    };
    
    set({ currentBreak: breakSession });
  },
  
  endBreak: () => {
    const { currentBreak } = get();
    if (!currentBreak) return;
    
    const endTime = getCurrentTime();
    const duration = Math.floor((new Date(endTime).getTime() - new Date(currentBreak.startTime).getTime()) / 60000);
    
    const completedBreak: BreakSession = {
      ...currentBreak,
      endTime,
      duration,
    };
    
    set(state => ({
      breaks: [...state.breaks, completedBreak],
      currentBreak: null,
    }));
  },
  
  addManualLog: (log) => {
    const attendance: Attendance = {
      ...log,
      id: crypto.randomUUID(),
    };
    
    set(state => ({
      attendances: [...state.attendances, attendance],
    }));
  },
  
  getWeeklyAttendances: (weekStart) => {
    const { attendances } = get();
    const startDate = new Date(weekStart);
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 7);
    
    return attendances.filter(att => {
      const attDate = new Date(att.date);
      return attDate >= startDate && attDate < endDate;
    });
  },
  
  getTodayAttendance: () => {
    const { attendances, currentAttendance } = get();
    const today = formatDate(new Date());
    
    if (currentAttendance && currentAttendance.date === today) {
      return currentAttendance;
    }
    
    return attendances.find(att => att.date === today) || null;
  },
}));
