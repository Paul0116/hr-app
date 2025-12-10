import type { Attendance } from '../domain/entities/Attendance';
import type { Task } from '../domain/entities/Task';
import type { PomodoroSession } from '../domain/entities/Pomodoro';
import type { ProductivityScore } from '../domain/entities/ProductivityScore';
import { calculateDuration, minutesToHours } from '../utils/dateUtils';
import { parseISO } from 'date-fns';

interface ProductivityInput {
  attendance: Attendance;
  tasks: Task[];
  pomodoroSessions: PomodoroSession[];
}

export const computeProductivity = (input: ProductivityInput): ProductivityScore => {
  const { attendance, tasks, pomodoroSessions } = input;
  
  const activeHours = attendance.totalHours - minutesToHours(attendance.breakMinutes);
  const totalWorkHours = attendance.totalHours;
  
  const completedTasks = tasks.filter(t => t.completed).length;
  const taskCompletionRate = tasks.length > 0 ? completedTasks / tasks.length : 0;
  
  const completedPomodoros = pomodoroSessions.filter(p => p.completed && p.type === 'work').length;
  const expectedPomodoros = Math.floor(activeHours * 2);
  const pomodoroConsistency = expectedPomodoros > 0 
    ? Math.min(completedPomodoros / expectedPomodoros, 1) 
    : 0;
  
  const standardHours = 8;
  const overtimeAdjustment = totalWorkHours > standardHours 
    ? Math.min((totalWorkHours - standardHours) / standardHours, 0.2)
    : totalWorkHours < standardHours
    ? -Math.min((standardHours - totalWorkHours) / standardHours, 0.2)
    : 0;
  
  const activeHoursScore = (activeHours / totalWorkHours) * 0.4;
  const taskScore = taskCompletionRate * 0.3;
  const pomodoroScore = pomodoroConsistency * 0.2;
  const overtimeScore = overtimeAdjustment * 0.1;
  
  const finalScore = Math.max(0, Math.min(100, (activeHoursScore + taskScore + pomodoroScore + overtimeScore) * 100));
  
  return {
    userId: attendance.userId,
    date: attendance.date,
    activeHours,
    totalWorkHours,
    taskCompletionRate,
    pomodoroConsistency,
    overtimeAdjustment,
    finalScore: Math.round(finalScore),
  };
};
