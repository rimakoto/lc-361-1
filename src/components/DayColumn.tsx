import { useState, useCallback } from 'react';
import { Plus } from 'lucide-react';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { useDroppable } from '@dnd-kit/core';
import { DayData } from '@/types';
import { DAY_NAMES } from '@/types';
import { isTodayByString, formatDisplayDate, parseDate } from '@/utils/dateUtils';
import { useWeekStore } from '@/store/useWeekStore';
import { StickyNote } from './StickyNote';

interface DayColumnProps {
  dayData: DayData;
  dayIndex: number;
  isReadOnly?: boolean;
}

const DAY_BG_COLORS = [
  'bg-day-0/20',
  'bg-day-1/20',
  'bg-day-2/20',
  'bg-day-3/20',
  'bg-day-4/20',
  'bg-day-5/20',
  'bg-day-6/20',
];

const DAY_HEADER_BG_COLORS = [
  'bg-day-0/60',
  'bg-day-1/60',
  'bg-day-2/60',
  'bg-day-3/60',
  'bg-day-4/60',
  'bg-day-5/60',
  'bg-day-6/60',
];

export function DayColumn({ dayData, dayIndex, isReadOnly = false }: DayColumnProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [newNoteContent, setNewNoteContent] = useState('');
  
  const { addNote, isArchivedView } = useWeekStore();
  
  const isInteractive = !isReadOnly && !isArchivedView;
  const isToday = isTodayByString(dayData.date);
  const dayBgColor = DAY_BG_COLORS[dayIndex % DAY_BG_COLORS.length];
  const dayHeaderBgColor = DAY_HEADER_BG_COLORS[dayIndex % DAY_HEADER_BG_COLORS.length];

  const { setNodeRef, isOver } = useDroppable({
    id: dayData.date,
    data: {
      type: 'column',
      date: dayData.date,
      dayIndex,
    },
  });

  const handleDoubleClick = useCallback((e: React.MouseEvent) => {
    if (!isInteractive) return;
    e.stopPropagation();
    setIsAdding(true);
    setNewNoteContent('');
  }, [isInteractive]);

  const handleAddNote = useCallback(() => {
    if (newNoteContent.trim()) {
      addNote(dayData.date, newNoteContent.trim());
    }
    setIsAdding(false);
    setNewNoteContent('');
  }, [newNoteContent, dayData.date, addNote]);

  const handleCancelAdd = useCallback(() => {
    setIsAdding(false);
    setNewNoteContent('');
  }, []);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleAddNote();
    } else if (e.key === 'Escape') {
      handleCancelAdd();
    }
  }, [handleAddNote, handleCancelAdd]);

  const noteIds = dayData.notes.map(note => note.id);
  const dayName = DAY_NAMES[dayIndex];
  const displayDate = formatDisplayDate(parseDate(dayData.date));

  return (
    <div
      className={`
        flex flex-col h-full rounded-xl overflow-hidden border-2 transition-all duration-200
        ${dayBgColor}
        ${isToday ? 'border-board-text shadow-lg' : 'border-board-border/50'}
        ${isOver ? 'drop-highlight' : ''}
        paper-texture
      `}
    >
      <div
        className={`
          px-3 py-3 flex flex-col items-center border-b
          ${dayHeaderBgColor}
          ${isToday ? 'border-board-text' : 'border-board-border/50'}
        `}
      >
        <span className={`text-lg font-display font-bold ${isToday ? 'text-board-text' : 'text-board-text/80'}`}>
          {dayName}
        </span>
        <span className={`text-sm ${isToday ? 'text-board-text font-semibold' : 'text-board-textMuted'}`}>
          {displayDate}
          {isToday && <span className="ml-2 px-2 py-0.5 rounded-full bg-board-text text-white text-xs">今天</span>}
        </span>
      </div>

      <div
        ref={setNodeRef}
        className={`
          flex-1 overflow-y-auto p-3 space-y-3
          ${isInteractive ? 'cursor-pointer' : ''}
          min-h-[400px]
        `}
        onDoubleClick={handleDoubleClick}
      >
        <SortableContext items={noteIds} strategy={verticalListSortingStrategy}>
          {dayData.notes.map((note, index) => (
            <div key={note.id} style={{ animationDelay: `${index * 0.05}s` }}>
              <StickyNote
                note={note}
                date={dayData.date}
                dayIndex={dayIndex}
                isReadOnly={isReadOnly}
              />
            </div>
          ))}
        </SortableContext>

        {isAdding ? (
          <div
            className={`sticky-note relative p-4 pb-10 rounded-lg ${DAY_HEADER_BG_COLORS[dayIndex % DAY_HEADER_BG_COLORS.length].replace('/60', '')} shadow-sticky note-appear`}
            onClick={e => e.stopPropagation()}
          >
            <div className="sticky-tape rounded-sm" />
            <textarea
              autoFocus
              value={newNoteContent}
              onChange={e => setNewNoteContent(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="写下要做的事..."
              className="w-full min-h-[80px] bg-transparent resize-none text-board-text placeholder-board-textMuted focus:outline-none text-sm"
            />
            <div className="flex justify-end gap-2 mt-2">
              <button
                onClick={handleCancelAdd}
                className="px-3 py-1 text-xs rounded hover:bg-black/10 transition-colors text-board-text"
              >
                取消
              </button>
              <button
                onClick={handleAddNote}
                className="px-3 py-1 text-xs rounded bg-board-text text-white hover:bg-board-text/90 transition-colors"
              >
                添加
              </button>
            </div>
          </div>
        ) : (
          isInteractive && dayData.notes.length === 0 && (
            <div className="flex flex-col items-center justify-center py-8 text-board-textMuted opacity-50 hover:opacity-80 transition-opacity">
              <Plus className="w-8 h-8 mb-2" />
              <p className="text-sm">双击添加便利贴</p>
            </div>
          )
        )}
      </div>

      {isInteractive && !isAdding && (
        <div className="p-3 border-t border-board-border/30">
          <button
            onClick={() => setIsAdding(true)}
            className="w-full py-2 rounded-lg border-2 border-dashed border-board-border/50 text-board-textMuted hover:border-board-text hover:text-board-text transition-colors flex items-center justify-center gap-2 text-sm"
          >
            <Plus className="w-4 h-4" />
            添加便利贴
          </button>
        </div>
      )}
    </div>
  );
}
