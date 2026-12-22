import { useMemo } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Calendar, GripVertical, Pencil, Trash2 } from 'lucide-react';
import { Task, TaskStatus } from '../../types';
import { formatDisplayDate, isTaskOverdue } from '../../utils/taskUtils';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onStatusChange?: (taskId: string, status: TaskStatus) => void;
  compact?: boolean;
  isOverlay?: boolean;
  showStatusSelect?: boolean;
}

export function TaskCard({
  task,
  onEdit,
  onDelete,
  onStatusChange,
  compact = false,
  isOverlay = false,
  showStatusSelect = false,
}: TaskCardProps) {
  const sortableData = useMemo(
    () => ({
      type: 'task',
      taskId: task.id,
      status: task.status,
    }),
    [task.id, task.status]
  );

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: sortableData,
    disabled: isOverlay,
  });

  const style = isOverlay
    ? undefined
    : {
        transform: CSS.Transform.toString(transform),
        transition: transition || undefined,
      };

  const overdue = isTaskOverdue(task);
  const isPlaceholder = isDragging && !isOverlay;

  return (
    <article
      ref={isOverlay ? undefined : setNodeRef}
      style={style}
      {...(isOverlay ? {} : attributes)}
      {...(isOverlay ? {} : listeners)}
      className={`group relative select-none rounded-2xl transition-shadow ${
        compact ? 'p-3.5' : 'p-4'
      } ${
        isOverlay
          ? 'glass-panel-studio scale-[1.03] cursor-grabbing border-white/45 shadow-[0_28px_56px_-10px_rgba(0,0,0,0.9),0_0_0_1px_rgba(255,255,255,0.35)]'
          : isPlaceholder
            ? 'border border-dashed border-white/35 bg-white/[0.03] opacity-45'
            : 'glass-card-interactive cursor-grab active:cursor-grabbing'
      }`}
    >
      {/* Subtle specular highlight line */}
      {!isPlaceholder && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"
        />
      )}

      <div className={isPlaceholder ? 'invisible' : ''}>
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex min-w-0 flex-1 items-start gap-2">
            <GripVertical
              aria-hidden="true"
              className="mt-0.5 h-4 w-4 shrink-0 text-[#666666] transition-colors group-hover:text-[#A5A5A5]"
            />
            <h3 className="font-display text-sm font-semibold leading-snug text-white">
              {task.title}
            </h3>
          </div>

          <div
            className="flex shrink-0 items-center gap-1"
            onPointerDown={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(task);
              }}
              aria-label={`Edit ${task.title}`}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-[#8E8E8E] transition-colors hover:border-white/20 hover:bg-white/10 hover:text-white"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(task.id);
              }}
              aria-label={`Delete ${task.title}`}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-[#8E8E8E] transition-colors hover:border-white/20 hover:bg-white/10 hover:text-white"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {task.description && (
          <p className="mt-2 line-clamp-2 pl-6 text-xs leading-relaxed text-[#A5A5A5]">
            {task.description}
          </p>
        )}

        {/* Zero-pill clean typographic metadata */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 pl-6 text-xs">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[#8E8E8E]">
            <span className="inline-flex items-center gap-1 font-mono-num">
              <Calendar className="h-3 w-3 text-[#777777]" />
              <span className={overdue ? 'font-medium text-white' : ''}>
                {formatDisplayDate(task.dueDate)}
                {overdue ? ' (Overdue)' : ''}
              </span>
            </span>
            <span aria-hidden="true">·</span>
            <span
              className={`inline-flex items-center gap-1.5 ${
                task.priority === 'High'
                  ? 'font-semibold text-white'
                  : task.priority === 'Medium'
                    ? 'font-medium text-[#D9D9D9]'
                    : 'text-[#8E8E8E]'
              }`}
            >
              <span
                aria-hidden="true"
                className={`inline-block h-1.5 w-1.5 rounded-full ${
                  task.priority === 'High'
                    ? 'bg-white shadow-[0_0_6px_rgba(255,255,255,0.7)]'
                    : task.priority === 'Medium'
                      ? 'bg-[#B0B0B0]'
                      : 'bg-[#5E5E5E]'
                }`}
              />
              {task.priority} priority
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-[#A5A5A5]">{task.status}</span>
          </div>

          {showStatusSelect && onStatusChange && (
            <div
              onPointerDown={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
            >
              <select
                aria-label={`Change status for ${task.title}`}
                value={task.status}
                onChange={(e) => onStatusChange(task.id, e.target.value as TaskStatus)}
                className="rounded-lg border border-white/18 bg-[#101010] px-2.5 py-1 text-xs text-[#D9D9D9] focus:border-white/45 focus:outline-none"
              >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
