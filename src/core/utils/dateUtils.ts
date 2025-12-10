import { format, startOfWeek, endOfWeek, addDays, parseISO, differenceInMinutes } from 'date-fns';

export const formatTime = (date: Date): string => {
  return format(date, 'HH:mm:ss');
};

export const formatDate = (date: Date): string => {
  return format(date, 'yyyy-MM-dd');
};

export const formatDateTime = (date: Date): string => {
  return format(date, 'yyyy-MM-dd HH:mm:ss');
};

export const getWeekRange = (date: Date) => {
  return {
    start: formatDate(startOfWeek(date, { weekStartsOn: 1 })),
    end: formatDate(endOfWeek(date, { weekStartsOn: 1 })),
  };
};

export const getDaysInWeek = (startDate: string): string[] => {
  const start = parseISO(startDate);
  return Array.from({ length: 7 }, (_, i) => formatDate(addDays(start, i)));
};

export const calculateDuration = (start: string, end: string): number => {
  const startDate = parseISO(start);
  const endDate = parseISO(end);
  return differenceInMinutes(endDate, startDate);
};

export const minutesToHours = (minutes: number): number => {
  return Number((minutes / 60).toFixed(2));
};

export const getCurrentTime = (): string => {
  return formatDateTime(new Date());
};

export const isLateEntry = (timeIn: string, expectedTime: string = '09:00:00'): boolean => {
  const [hours, minutes] = timeIn.split(':').map(Number);
  const [expectedHours, expectedMinutes] = expectedTime.split(':').map(Number);
  
  if (hours > expectedHours) return true;
  if (hours === expectedHours && minutes > expectedMinutes) return true;
  return false;
};
