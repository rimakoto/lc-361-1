import { create } from 'zustand';
import { WeekData, StickyNote, ArchiveMeta } from '@/types';
import {
  generateNoteId,
  getCurrentWeekKey,
  getPreviousWeekKey,
  getNextWeekKey,
  createEmptyWeekData,
} from '@/utils/dateUtils';
import {
  checkAndArchive,
  saveCurrentWeek,
  loadArchiveList,
  loadArchivedWeek,
  getWeekData as getWeekDataFromStorage,
} from '@/utils/storageUtils';

interface WeekState {
  currentWeek: WeekData | null;
  viewWeek: WeekData | null;
  viewWeekKey: string;
  archiveList: ArchiveMeta[];
  isArchivedView: boolean;
  initialized: boolean;
  
  init: () => void;
  addNote: (date: string, content: string) => void;
  updateNote: (date: string, noteId: string, updates: Partial<StickyNote>) => void;
  deleteNote: (date: string, noteId: string) => void;
  toggleNoteComplete: (date: string, noteId: string) => void;
  reorderNotes: (date: string, activeId: string, overId: string) => void;
  moveNote: (noteId: string, fromDate: string, toDate: string, targetIndex: number) => void;
  goToPreviousWeek: () => void;
  goToNextWeek: () => void;
  goToCurrentWeek: () => void;
  switchToArchive: (weekKey: string) => void;
  switchToCurrent: () => void;
  refreshArchiveList: () => void;
}

export const useWeekStore = create<WeekState>((set, get) => ({
  currentWeek: null,
  viewWeek: null,
  viewWeekKey: '',
  archiveList: [],
  isArchivedView: false,
  initialized: false,

  init: () => {
    const currentWeek = checkAndArchive();
    const archiveList = loadArchiveList();
    set({
      currentWeek,
      viewWeek: currentWeek,
      viewWeekKey: currentWeek.weekKey,
      archiveList,
      initialized: true,
    });
  },

  addNote: (date: string, content: string) => {
    const { viewWeek, isArchivedView } = get();
    if (!viewWeek || isArchivedView) return;

    const now = new Date().toISOString();
    const newNote: StickyNote = {
      id: generateNoteId(),
      content,
      completed: false,
      order: Date.now(),
      createdAt: now,
      updatedAt: now,
    };

    const updatedWeek: WeekData = {
      ...viewWeek,
      days: viewWeek.days.map(day => {
        if (day.date === date) {
          return {
            ...day,
            notes: [...day.notes, newNote],
          };
        }
        return day;
      }),
    };

    saveCurrentWeek(updatedWeek);
    set({ currentWeek: updatedWeek, viewWeek: updatedWeek });
  },

  updateNote: (date: string, noteId: string, updates: Partial<StickyNote>) => {
    const { viewWeek, isArchivedView } = get();
    if (!viewWeek || isArchivedView) return;

    const updatedWeek: WeekData = {
      ...viewWeek,
      days: viewWeek.days.map(day => {
        if (day.date === date) {
          return {
            ...day,
            notes: day.notes.map(note => {
              if (note.id === noteId) {
                return {
                  ...note,
                  ...updates,
                  updatedAt: new Date().toISOString(),
                };
              }
              return note;
            }),
          };
        }
        return day;
      }),
    };

    saveCurrentWeek(updatedWeek);
    set({ currentWeek: updatedWeek, viewWeek: updatedWeek });
  },

  deleteNote: (date: string, noteId: string) => {
    const { viewWeek, isArchivedView } = get();
    if (!viewWeek || isArchivedView) return;

    const updatedWeek: WeekData = {
      ...viewWeek,
      days: viewWeek.days.map(day => {
        if (day.date === date) {
          return {
            ...day,
            notes: day.notes.filter(note => note.id !== noteId),
          };
        }
        return day;
      }),
    };

    saveCurrentWeek(updatedWeek);
    set({ currentWeek: updatedWeek, viewWeek: updatedWeek });
  },

  toggleNoteComplete: (date: string, noteId: string) => {
    const { viewWeek } = get();
    if (!viewWeek) return;

    const dayData = viewWeek.days.find(d => d.date === date);
    const note = dayData?.notes.find(n => n.id === noteId);
    if (!note) return;

    get().updateNote(date, noteId, { completed: !note.completed });
  },

  reorderNotes: (date: string, activeId: string, overId: string) => {
    const { viewWeek, isArchivedView } = get();
    if (!viewWeek || isArchivedView || activeId === overId) return;

    const updatedWeek: WeekData = {
      ...viewWeek,
      days: viewWeek.days.map(day => {
        if (day.date === date) {
          const notes = [...day.notes];
          const activeIndex = notes.findIndex(n => n.id === activeId);
          const overIndex = notes.findIndex(n => n.id === overId);
          
          if (activeIndex === -1 || overIndex === -1) return day;
          
          const [removed] = notes.splice(activeIndex, 1);
          notes.splice(overIndex, 0, removed);
          
          return {
            ...day,
            notes,
          };
        }
        return day;
      }),
    };

    saveCurrentWeek(updatedWeek);
    set({ currentWeek: updatedWeek, viewWeek: updatedWeek });
  },

  moveNote: (noteId: string, fromDate: string, toDate: string, targetIndex: number) => {
    const { viewWeek, isArchivedView } = get();
    if (!viewWeek || isArchivedView || fromDate === toDate) return;

    let movedNote: StickyNote | null = null;

    const updatedWeek: WeekData = {
      ...viewWeek,
      days: viewWeek.days.map(day => {
        if (day.date === fromDate) {
          const noteIndex = day.notes.findIndex(n => n.id === noteId);
          if (noteIndex !== -1) {
            movedNote = { ...day.notes[noteIndex], updatedAt: new Date().toISOString() };
            return {
              ...day,
              notes: day.notes.filter((_, index) => index !== noteIndex),
            };
          }
        }
        return day;
      }),
    };

    if (movedNote) {
      updatedWeek.days = updatedWeek.days.map(day => {
        if (day.date === toDate) {
          const newNotes = [...day.notes];
          newNotes.splice(targetIndex, 0, movedNote!);
          return {
            ...day,
            notes: newNotes,
          };
        }
        return day;
      });
    }

    saveCurrentWeek(updatedWeek);
    set({ currentWeek: updatedWeek, viewWeek: updatedWeek });
  },

  goToPreviousWeek: () => {
    const { viewWeekKey, isArchivedView } = get();
    const prevWeekKey = getPreviousWeekKey(viewWeekKey);
    
    if (isArchivedView) {
      const archivedWeek = loadArchivedWeek(prevWeekKey);
      if (archivedWeek) {
        set({
          viewWeek: archivedWeek,
          viewWeekKey: prevWeekKey,
        });
      }
    } else {
      const currentWeekKey = getCurrentWeekKey();
      if (prevWeekKey === currentWeekKey) {
        const { currentWeek } = get();
        if (currentWeek) {
          set({
            viewWeek: currentWeek,
            viewWeekKey: prevWeekKey,
          });
        }
      } else {
        const archivedWeek = loadArchivedWeek(prevWeekKey);
        if (archivedWeek) {
          set({
            viewWeek: archivedWeek,
            viewWeekKey: prevWeekKey,
            isArchivedView: true,
          });
        }
      }
    }
  },

  goToNextWeek: () => {
    const { viewWeekKey, isArchivedView } = get();
    const nextWeekKey = getNextWeekKey(viewWeekKey);
    const currentWeekKey = getCurrentWeekKey();
    
    if (nextWeekKey === currentWeekKey) {
      const currentWeek = checkAndArchive();
      set({
        currentWeek,
        viewWeek: currentWeek,
        viewWeekKey: nextWeekKey,
        isArchivedView: false,
      });
    } else if (isArchivedView) {
      const archivedWeek = loadArchivedWeek(nextWeekKey);
      if (archivedWeek) {
        set({
          viewWeek: archivedWeek,
          viewWeekKey: nextWeekKey,
        });
      }
    } else if (nextWeekKey < currentWeekKey) {
      const archivedWeek = loadArchivedWeek(nextWeekKey);
      if (archivedWeek) {
        set({
          viewWeek: archivedWeek,
          viewWeekKey: nextWeekKey,
          isArchivedView: true,
        });
      }
    }
  },

  goToCurrentWeek: () => {
    const currentWeek = checkAndArchive();
    const archiveList = loadArchiveList();
    set({
      currentWeek,
      viewWeek: currentWeek,
      viewWeekKey: currentWeek.weekKey,
      archiveList,
      isArchivedView: false,
    });
  },

  switchToArchive: (weekKey: string) => {
    const archivedWeek = getWeekDataFromStorage(weekKey);
    if (archivedWeek) {
      set({
        viewWeek: archivedWeek,
        viewWeekKey: weekKey,
        isArchivedView: true,
      });
    }
  },

  switchToCurrent: () => {
    get().goToCurrentWeek();
  },

  refreshArchiveList: () => {
    const archiveList = loadArchiveList();
    set({ archiveList });
  },
}));
