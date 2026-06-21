import { useState, useRef, useEffect, useCallback } from 'react';
import { Trash2, Check, X } from 'lucide-react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { StickyNote as StickyNoteType } from '@/types';
import { useWeekStore } from '@/store/useWeekStore';

interface StickyNoteProps {
  note: StickyNoteType;
  date: string;
  dayIndex: number;
  isReadOnly?: boolean;
}

const DAY_COLOR_CLASSES = [
  'bg-day-0',
  'bg-day-1',
  'bg-day-2',
  'bg-day-3',
  'bg-day-4',
  'bg-day-5',
  'bg-day-6',
];

export function StickyNote({ note, date, dayIndex, isReadOnly = false }: StickyNoteProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(note.content);
  const [isDeleting, setIsDeleting] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  const { updateNote, deleteNote, toggleNoteComplete, isArchivedView } = useWeekStore();
  
  const isInteractive = !isReadOnly && !isArchivedView;

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: note.id,
    data: {
      type: 'note',
      note,
      date,
      dayIndex,
    },
    disabled: !isInteractive,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.select();
    }
  }, [isEditing]);

  const handleClick = useCallback((e: React.MouseEvent) => {
    if (isEditing || !isInteractive) return;
    e.stopPropagation();
    toggleNoteComplete(date, note.id);
  }, [isEditing, isInteractive, toggleNoteComplete, date, note.id]);

  const handleDoubleClick = useCallback((e: React.MouseEvent) => {
    if (!isInteractive) return;
    e.stopPropagation();
    setIsEditing(true);
  }, [isInteractive]);

  const handleSaveEdit = useCallback(() => {
    if (editContent.trim()) {
      updateNote(date, note.id, { content: editContent.trim() });
    }
    setIsEditing(false);
  }, [editContent, date, note.id, updateNote]);

  const handleCancelEdit = useCallback(() => {
    setEditContent(note.content);
    setIsEditing(false);
  }, [note.content]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSaveEdit();
    } else if (e.key === 'Escape') {
      handleCancelEdit();
    }
  }, [handleSaveEdit, handleCancelEdit]);

  const handleDelete = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isInteractive) return;
    
    setIsDeleting(true);
    setTimeout(() => {
      deleteNote(date, note.id);
    }, 200);
  }, [isInteractive, date, note.id, deleteNote]);

  const dayColorClass = DAY_COLOR_CLASSES[dayIndex % DAY_COLOR_CLASSES.length];
  const completedClass = note.completed ? 'note-completed' : '';
  const deletingClass = isDeleting ? 'note-disappear' : 'note-appear';

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...(isInteractive ? attributes : {})}
      {...(isInteractive && !isEditing ? listeners : {})}
      className={`
        sticky-note relative p-4 pb-10 rounded-lg cursor-pointer
        ${dayColorClass} ${completedClass} ${deletingClass}
        shadow-sticky
        ${isDragging ? 'dragging' : ''}
        ${!isInteractive ? 'cursor-default' : ''}
      `}
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
    >
      <div className="sticky-tape rounded-sm" />
      
      {note.completed && (
        <div className="absolute top-2 right-2">
          <Check className="w-4 h-4 text-green-600" />
        </div>
      )}

      {isEditing ? (
        <div className="relative z-10" onClick={e => e.stopPropagation()}>
          <textarea
            ref={textareaRef}
            value={editContent}
            onChange={e => setEditContent(e.target.value)}
            onKeyDown={handleKeyDown}
            className="w-full min-h-[80px] bg-transparent resize-none text-board-text placeholder-board-textMuted focus:outline-none"
            placeholder="写下要做的事..."
          />
          <div className="flex justify-end gap-2 mt-2">
            <button
              onClick={handleCancelEdit}
              className="p-1.5 rounded hover:bg-black/10 transition-colors"
            >
              <X className="w-4 h-4 text-board-text" />
            </button>
            <button
              onClick={handleSaveEdit}
              className="p-1.5 rounded hover:bg-black/10 transition-colors"
            >
              <Check className="w-4 h-4 text-green-600" />
            </button>
          </div>
        </div>
      ) : (
        <p className="note-content text-sm text-board-text whitespace-pre-wrap break-words z-10 relative">
          {note.content}
        </p>
      )}

      {isInteractive && !isEditing && (
        <button
          onClick={handleDelete}
          className="absolute bottom-2 right-2 p-1 rounded hover:bg-black/10 transition-opacity opacity-0 group-hover:opacity-100"
          title="删除"
          onMouseEnter={e => {
            e.stopPropagation();
            const btn = e.currentTarget;
            btn.style.opacity = '1';
          }}
          onMouseLeave={e => {
            e.stopPropagation();
            const btn = e.currentTarget;
            btn.style.opacity = '0';
          }}
        >
          <Trash2 className="w-3.5 h-3.5 text-board-textMuted hover:text-red-500 transition-colors" />
        </button>
      )}
    </div>
  );
}
