import { useEffect, useCallback } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
} from '@dnd-kit/core';
import {
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import { useWeekStore } from '@/store/useWeekStore';
import { DayColumn } from './DayColumn';
import { Header } from './Header';

interface WeekBoardProps {
  isReadOnly?: boolean;
}

export function WeekBoard({ isReadOnly = false }: WeekBoardProps) {
  const { init, viewWeek, isArchivedView, reorderNotes, moveNote, initialized } = useWeekStore();

  useEffect(() => {
    if (!initialized) {
      init();
    }
  }, [init, initialized]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const findNoteDate = useCallback((noteId: string): string | null => {
    if (!viewWeek) return null;
    for (const day of viewWeek.days) {
      if (day.notes.some(note => note.id === noteId)) {
        return day.date;
      }
    }
    return null;
  }, [viewWeek]);

  const findDayIndexByDate = useCallback((date: string): number => {
    if (!viewWeek) return 0;
    return viewWeek.days.findIndex(day => day.date === date);
  }, [viewWeek]);

  const handleDragStart = useCallback((event: DragStartEvent) => {
    // Optional: Add visual feedback when dragging starts
  }, []);

  const handleDragOver = useCallback((event: DragOverEvent) => {
    const { active, over } = event;
    if (!over || !viewWeek) return;

    const activeData = active.data.current;
    const overData = over.data.current;

    if (!activeData || activeData.type !== 'note') return;

    const activeDate = findNoteDate(active.id as string);
    if (!activeDate) return;

    if (overData?.type === 'column') {
      // Dragging over a column (empty area)
      const toDate = overData.date;
      if (activeDate !== toDate) {
        const targetIndex = viewWeek.days.find(d => d.date === toDate)?.notes.length || 0;
        moveNote(active.id as string, activeDate, toDate, targetIndex);
      }
    } else if (overData?.type === 'note') {
      // Dragging over another note
      const overNoteId = over.id as string;
      const overDate = findNoteDate(overNoteId);
      
      if (!overDate) return;

      if (activeDate === overDate) {
        // Same column - reorder
        reorderNotes(activeDate, active.id as string, overNoteId);
      } else {
        // Different column - move
        const toDayData = viewWeek.days.find(d => d.date === overDate);
        const overNoteIndex = toDayData?.notes.findIndex(n => n.id === overNoteId) ?? 0;
        moveNote(active.id as string, activeDate, overDate, overNoteIndex);
      }
    }
  }, [viewWeek, findNoteDate, reorderNotes, moveNote]);

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    // Drag completed, state should already be updated in handleDragOver
    // Add any cleanup if needed
  }, []);

  if (!viewWeek) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-board-textMuted">加载中...</div>
      </div>
    );
  }

  const showArchiveBanner = isArchivedView && !isReadOnly;

  return (
    <div className="min-h-screen bg-board-bg">
      <Header />
      
      {showArchiveBanner && (
        <div className="bg-amber-50 border-b border-amber-200">
          <div className="max-w-7xl mx-auto px-4 py-2 text-center text-sm text-amber-700">
            📅 正在查看历史归档周，内容为只读模式
          </div>
        </div>
      )}
      
      <main className="max-w-7xl mx-auto px-4 py-6">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <div className="grid grid-cols-7 gap-3 h-[calc(100vh-180px)]">
            {viewWeek.days.map((dayData, index) => (
              <DayColumn
                key={dayData.date}
                dayData={dayData}
                dayIndex={index}
                isReadOnly={isReadOnly || isArchivedView}
              />
            ))}
          </div>
        </DndContext>
      </main>

      <footer className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-sm border-t border-board-border py-2">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between text-xs text-board-textMuted">
          <div className="flex items-center gap-4">
            <span>💡 双击空白处添加便利贴</span>
            <span>✋ 拖拽调整顺序和日期</span>
            <span>👆 点击标记完成</span>
          </div>
          <div>
            数据自动保存在本地浏览器中
          </div>
        </div>
      </footer>
    </div>
  );
}
