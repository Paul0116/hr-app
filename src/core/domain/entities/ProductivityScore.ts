import { z } from 'zod';

export const ProductivityScoreSchema = z.object({
  userId: z.string(),
  date: z.string(),
  activeHours: z.number(),
  totalWorkHours: z.number(),
  taskCompletionRate: z.number(),
  pomodoroConsistency: z.number(),
  overtimeAdjustment: z.number(),
  finalScore: z.number(),
});

export type ProductivityScore = z.infer<typeof ProductivityScoreSchema>;

export const WeeklyScoreSchema = z.object({
  userId: z.string(),
  weekStart: z.string(),
  weekEnd: z.string(),
  dailyScores: z.array(ProductivityScoreSchema),
  averageScore: z.number(),
  trend: z.enum(['up', 'down', 'stable']),
  peakHours: z.array(z.number()),
});

export type WeeklyScore = z.infer<typeof WeeklyScoreSchema>;
