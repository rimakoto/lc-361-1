import { WeekData, ArchiveMeta, STORAGE_KEYS } from '@/types';
import { formatDate, getCurrentWeekKey, createEmptyWeekData } from './dateUtils';

export function saveToStorage<T>(key: string, data: T): void {
  try {
    const serialized = JSON.stringify(data);
    localStorage.setItem(key, serialized);
  } catch (error) {
    console.error('Error saving to localStorage:', error);
  }
}

export function loadFromStorage<T>(key: string, defaultValue: T): T {
  try {
    const serialized = localStorage.getItem(key);
    if (serialized === null) {
      return defaultValue;
    }
    return JSON.parse(serialized) as T;
  } catch (error) {
    console.error('Error loading from localStorage:', error);
    return defaultValue;
  }
}

export function removeFromStorage(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error('Error removing from localStorage:', error);
  }
}

export function loadCurrentWeek(): WeekData | null {
  return loadFromStorage<WeekData | null>(STORAGE_KEYS.CURRENT_WEEK, null);
}

export function saveCurrentWeek(weekData: WeekData): void {
  saveToStorage(STORAGE_KEYS.CURRENT_WEEK, weekData);
}

export function loadArchiveList(): ArchiveMeta[] {
  return loadFromStorage<ArchiveMeta[]>(STORAGE_KEYS.ARCHIVE_LIST, []);
}

export function saveArchiveList(archiveList: ArchiveMeta[]): void {
  saveToStorage(STORAGE_KEYS.ARCHIVE_LIST, archiveList);
}

export function getArchiveKey(weekKey: string): string {
  return `${STORAGE_KEYS.ARCHIVE_WEEK_PREFIX}${weekKey}`;
}

export function archiveWeek(weekData: WeekData): void {
  const archiveKey = getArchiveKey(weekData.weekKey);
  
  const archivedWeek: WeekData = {
    ...weekData,
    isArchived: true,
  };
  
  saveToStorage(archiveKey, archivedWeek);
  
  const archiveList = loadArchiveList();
  
  const noteCount = weekData.days.reduce((sum, day) => sum + day.notes.length, 0);
  const completedCount = weekData.days.reduce(
    (sum, day) => sum + day.notes.filter(note => note.completed).length,
    0
  );
  
  const newArchiveMeta: ArchiveMeta = {
    weekKey: weekData.weekKey,
    startDate: weekData.startDate,
    endDate: weekData.endDate,
    noteCount,
    completedCount,
    archivedAt: formatDate(new Date()),
  };
  
  const existingIndex = archiveList.findIndex(a => a.weekKey === weekData.weekKey);
  if (existingIndex >= 0) {
    archiveList[existingIndex] = newArchiveMeta;
  } else {
    archiveList.unshift(newArchiveMeta);
  }
  
  saveArchiveList(archiveList);
}

export function loadArchivedWeek(weekKey: string): WeekData | null {
  const archiveKey = getArchiveKey(weekKey);
  return loadFromStorage<WeekData | null>(archiveKey, null);
}

export function checkAndArchive(): WeekData {
  const currentSystemWeekKey = getCurrentWeekKey();
  const storedCurrentWeek = loadCurrentWeek();
  
  if (!storedCurrentWeek) {
    const newWeek = createEmptyWeekData(currentSystemWeekKey);
    saveCurrentWeek(newWeek);
    return newWeek;
  }
  
  if (storedCurrentWeek.weekKey !== currentSystemWeekKey) {
    archiveWeek(storedCurrentWeek);
    const newWeek = createEmptyWeekData(currentSystemWeekKey);
    saveCurrentWeek(newWeek);
    return newWeek;
  }
  
  return storedCurrentWeek;
}

export function getWeekData(weekKey: string): WeekData | null {
  const currentWeek = loadCurrentWeek();
  if (currentWeek && currentWeek.weekKey === weekKey) {
    return currentWeek;
  }
  return loadArchivedWeek(weekKey);
}
