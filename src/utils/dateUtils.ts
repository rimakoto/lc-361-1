import { WeekData, DayData } from '@/types';

export function getMondayOfWeek(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(d.setDate(diff));
  monday.setHours(0, 0, 0, 0);
  return monday;
}

export function getWeekKey(date: Date): string {
  const monday = getMondayOfWeek(date);
  return formatDate(monday);
}

export function getWeekDates(weekKey: string): Date[] {
  const monday = parseDate(weekKey);
  const dates: Date[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    dates.push(d);
  }
  return dates;
}

export function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDate(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function formatDisplayDate(date: Date): string {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  return `${month}月${day}日`;
}

export function formatFullDisplayDate(dateStr: string): string {
  const date = parseDate(dateStr);
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  return `${year}年${month}月${day}日`;
}

export function getDayOfWeekName(dayIndex: number): string {
  const names = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
  return names[dayIndex];
}

export function isToday(date: Date): boolean {
  const today = new Date();
  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
}

export function isTodayByString(dateStr: string): boolean {
  return isToday(parseDate(dateStr));
}

export function isSameWeek(date1: Date, date2: Date): boolean {
  return getWeekKey(date1) === getWeekKey(date2);
}

export function getWeekRangeDisplay(startDate: string, endDate: string): string {
  const start = parseDate(startDate);
  const end = parseDate(endDate);
  const startMonth = start.getMonth() + 1;
  const startDay = start.getDate();
  const endMonth = end.getMonth() + 1;
  const endDay = end.getDate();
  const year = start.getFullYear();
  
  if (startMonth === endMonth) {
    return `${year}年${startMonth}月${startDay}日 - ${endDay}日`;
  }
  return `${year}年${startMonth}月${startDay}日 - ${endMonth}月${endDay}日`;
}

export function createEmptyWeekData(weekKey: string): WeekData {
  const dates = getWeekDates(weekKey);
  const days: DayData[] = dates.map((date, index) => ({
    date: formatDate(date),
    dayOfWeek: index,
    notes: [],
  }));
  
  const startDate = formatDate(dates[0]);
  const endDate = formatDate(dates[6]);
  
  return {
    weekKey,
    startDate,
    endDate,
    isArchived: false,
    days,
  };
}

export function getCurrentWeekKey(): string {
  return getWeekKey(new Date());
}

export function getPreviousWeekKey(currentWeekKey: string): string {
  const currentMonday = parseDate(currentWeekKey);
  const prevMonday = new Date(currentMonday);
  prevMonday.setDate(currentMonday.getDate() - 7);
  return getWeekKey(prevMonday);
}

export function getNextWeekKey(currentWeekKey: string): string {
  const currentMonday = parseDate(currentWeekKey);
  const nextMonday = new Date(currentMonday);
  nextMonday.setDate(currentMonday.getDate() + 7);
  return getWeekKey(nextMonday);
}

export function generateNoteId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
