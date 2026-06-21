export interface StickyNote {
  id: string;
  content: string;
  completed: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface DayData {
  date: string;
  dayOfWeek: number;
  notes: StickyNote[];
}

export interface WeekData {
  weekKey: string;
  startDate: string;
  endDate: string;
  isArchived: boolean;
  days: DayData[];
}

export interface ArchiveMeta {
  weekKey: string;
  startDate: string;
  endDate: string;
  noteCount: number;
  completedCount: number;
  archivedAt: string;
}

export const STORAGE_KEYS = {
  CURRENT_WEEK: 'sticky_board_current_week',
  ARCHIVE_LIST: 'sticky_board_archive_list',
  ARCHIVE_WEEK_PREFIX: 'sticky_board_archive_',
} as const;

export const DAY_COLORS = [
  '#FFF3B0',
  '#FFD6E0',
  '#C7F0DB',
  '#B8E3FF',
  '#E0D3FF',
  '#FFE0B8',
  '#D8F5C8',
];

export const DAY_NAMES = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
