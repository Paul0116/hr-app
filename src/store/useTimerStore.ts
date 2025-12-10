import { create } from 'zustand';
import type { PomodoroSession, PomodoroSettings } from '../core/domain/entities/Pomodoro';
import { formatDate } from '../core/utils/dateUtils';

interface TimerState {
  sessions: PomodoroSession[];
  currentSession: PomodoroSession | null;
  settings: PomodoroSettings;
  isRunning: boolean;
  timeRemaining: number;
  completedSessionsCount: number;
  startSession: (type: 'work' | 'short-break' | 'long-break') => void;
  pauseSession: () => void;
  resumeSession: () => void;
  completeSession: () => void;
  interruptSession: () => void;
  updateSettings: (settings: Partial<PomodoroSettings>) => void;
  tick: () => void;
  getDailySessions: (date: string) => PomodoroSession[];
  resetTimer: () => void;
}

const generateMockSessions = (): PomodoroSession[] => {
  const today = new Date();
  const mockSessions: PomodoroSession[] = [];
  
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = formatDate(date);
    
    const sessionsPerDay = 4 + Math.floor(Math.random() * 6);
    
    for (let j = 0; j < sessionsPerDay; j++) {
      const hour = 9 + Math.floor(j * 1.5);
      const startTime = `${dateStr} ${String(hour).padStart(2, '0')}:${String(j * 15 % 60).padStart(2, '0')}:00`;
      const isWork = j % 4 !== 3;
      const type = isWork ? 'work' : (j % 8 === 7 ? 'long-break' : 'short-break');
      
      mockSessions.push({
        id: crypto.randomUUID(),
        userId: 'user-1',
        startTime,
        endTime: startTime.replace(/\d{2}:\d{2}:\d{2}$/, (match) => {
          const [h, m, s] = match.split(':').map(Number);
          const totalMinutes = h * 60 + m + (type === 'work' ? 25 : 5);
          return `${String(Math.floor(totalMinutes / 60)).padStart(2, '0')}:${String(totalMinutes % 60).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
        }),
        duration: type === 'work' ? 25 : (type === 'short-break' ? 5 : 15),
        type,
        completed: Math.random() > 0.15,
        interrupted: Math.random() < 0.15,
      });
    }
  }
  
  return mockSessions;
};

const defaultSettings: PomodoroSettings = {
  workDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 15,
  sessionsUntilLongBreak: 4,
  autoStartBreaks: false,
  autoStartPomodoros: false,
};

export const useTimerStore = create<TimerState>((set, get) => ({
  sessions: generateMockSessions(),
  currentSession: null,
  settings: defaultSettings,
  isRunning: false,
  timeRemaining: defaultSettings.workDuration * 60,
  completedSessionsCount: 0,
  
  startSession: (type) => {
    const { settings, completedSessionsCount } = get();
    
    const duration = type === 'work'
      ? settings.workDuration
      : type === 'short-break'
      ? settings.shortBreakDuration
      : settings.longBreakDuration;
    
    const session: PomodoroSession = {
      id: crypto.randomUUID(),
      userId: 'user-1',
      startTime: new Date().toISOString(),
      endTime: null,
      duration,
      type,
      completed: false,
      interrupted: false,
    };
    
    set({
      currentSession: session,
      isRunning: true,
      timeRemaining: duration * 60,
    });
  },
  
  pauseSession: () => {
    set({ isRunning: false });
  },
  
  resumeSession: () => {
    set({ isRunning: true });
  },
  
  completeSession: () => {
    const { currentSession, sessions, completedSessionsCount } = get();
    if (!currentSession) return;
    
    const completedSession: PomodoroSession = {
      ...currentSession,
      endTime: new Date().toISOString(),
      completed: true,
    };
    
    set({
      sessions: [...sessions, completedSession],
      currentSession: null,
      isRunning: false,
      timeRemaining: 0,
      completedSessionsCount: currentSession.type === 'work' ? completedSessionsCount + 1 : completedSessionsCount,
    });
  },
  
  interruptSession: () => {
    const { currentSession, sessions } = get();
    if (!currentSession) return;
    
    const interruptedSession: PomodoroSession = {
      ...currentSession,
      endTime: new Date().toISOString(),
      interrupted: true,
    };
    
    set({
      sessions: [...sessions, interruptedSession],
      currentSession: null,
      isRunning: false,
      timeRemaining: 0,
    });
  },
  
  updateSettings: (newSettings) => {
    set(state => ({
      settings: { ...state.settings, ...newSettings },
    }));
  },
  
  tick: () => {
    const { isRunning, timeRemaining, completeSession } = get();
    
    if (!isRunning || timeRemaining <= 0) return;
    
    const newTime = timeRemaining - 1;
    
    if (newTime <= 0) {
      completeSession();
    } else {
      set({ timeRemaining: newTime });
    }
  },
  
  getDailySessions: (date) => {
    const { sessions } = get();
    return sessions.filter(session => session.startTime.startsWith(date));
  },
  
  resetTimer: () => {
    const { settings } = get();
    set({
      currentSession: null,
      isRunning: false,
      timeRemaining: settings.workDuration * 60,
      completedSessionsCount: 0,
    });
  },
}));
