import { z } from 'zod';

export const AttendanceSchema = z.object({
  id: z.string(),
  userId: z.string(),
  date: z.string(),
  timeIn: z.string(),
  timeOut: z.string().nullable(),
  totalHours: z.number(),
  breakMinutes: z.number(),
  isLate: z.boolean(),
  status: z.enum(['approved', 'pending', 'rejected']),
  workType: z.enum(['office', 'wfh']),
  geoLocation: z.object({
    lat: z.number(),
    lng: z.number(),
  }).nullable(),
});

export type Attendance = z.infer<typeof AttendanceSchema>;

export const BreakSessionSchema = z.object({
  id: z.string(),
  attendanceId: z.string(),
  startTime: z.string(),
  endTime: z.string().nullable(),
  duration: z.number(),
});

export type BreakSession = z.infer<typeof BreakSessionSchema>;
