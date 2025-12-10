import { z } from 'zod';

export const TaskSchema = z.object({
  id: z.string(),
  userId: z.string(),
  title: z.string().min(3),
  description: z.string(),
  project: z.string().optional(),
  duration: z.number(),
  date: z.string(),
  completed: z.boolean(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
  tags: z.array(z.string()).optional(),
});

export type Task = z.infer<typeof TaskSchema>;

export const DailyReportSchema = z.object({
  id: z.string(),
  userId: z.string(),
  date: z.string(),
  tasks: z.array(z.string()),
  totalDuration: z.number(),
  summary: z.string(),
  submitted: z.boolean(),
  approvedBy: z.string().nullable(),
});

export type DailyReport = z.infer<typeof DailyReportSchema>;
