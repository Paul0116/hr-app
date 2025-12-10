import { z } from 'zod';

export const PomodoroSessionSchema = z.object({
  id: z.string(),
  userId: z.string(),
  startTime: z.string(),
  endTime: z.string().nullable(),
  duration: z.number(),
  type: z.enum(['work', 'short-break', 'long-break']),
  completed: z.boolean(),
  interrupted: z.boolean(),
});

export type PomodoroSession = z.infer<typeof PomodoroSessionSchema>;

export const PomodoroSettingsSchema = z.object({
  workDuration: z.number(),
  shortBreakDuration: z.number(),
  longBreakDuration: z.number(),
  sessionsUntilLongBreak: z.number(),
  autoStartBreaks: z.boolean(),
  autoStartPomodoros: z.boolean(),
});

export type PomodoroSettings = z.infer<typeof PomodoroSettingsSchema>;
