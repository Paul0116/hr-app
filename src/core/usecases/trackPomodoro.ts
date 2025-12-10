import type { PomodoroSession, PomodoroSettings } from '../domain/entities/Pomodoro';
import { getCurrentTime } from '../utils/dateUtils';

export const startPomodoroSession = (
  userId: string,
  type: 'work' | 'short-break' | 'long-break',
  settings: PomodoroSettings
): PomodoroSession => {
  const duration = type === 'work' 
    ? settings.workDuration 
    : type === 'short-break' 
    ? settings.shortBreakDuration 
    : settings.longBreakDuration;

  return {
    id: crypto.randomUUID(),
    userId,
    startTime: getCurrentTime(),
    endTime: null,
    duration,
    type,
    completed: false,
    interrupted: false,
  };
};

export const completePomodoroSession = (session: PomodoroSession): PomodoroSession => {
  return {
    ...session,
    endTime: getCurrentTime(),
    completed: true,
  };
};

export const interruptPomodoroSession = (session: PomodoroSession): PomodoroSession => {
  return {
    ...session,
    endTime: getCurrentTime(),
    interrupted: true,
    completed: false,
  };
};

export const calculatePomodoroStats = (sessions: PomodoroSession[]) => {
  const workSessions = sessions.filter(s => s.type === 'work');
  const completedSessions = workSessions.filter(s => s.completed);
  const interruptedSessions = workSessions.filter(s => s.interrupted);
  
  return {
    total: workSessions.length,
    completed: completedSessions.length,
    interrupted: interruptedSessions.length,
    completionRate: workSessions.length > 0 
      ? (completedSessions.length / workSessions.length) * 100 
      : 0,
    focusMinutes: completedSessions.reduce((sum, s) => sum + s.duration, 0),
  };
};
