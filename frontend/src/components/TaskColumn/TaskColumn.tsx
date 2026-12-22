import { useMemo } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus } from 'lucide-react';
import { Task } from '../../types';
import { TaskCard } from '../TaskCard/TaskCard';

interface TaskColumnProps {
  id: string;
  title: string;
  subtitle?: string;
  tasks: Task[];
  onAddTask: () => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  compact?: boolean;
  isHighlighted?: boolean;
}

export function TaskColumn({
  id,
  title,
  subtitle,
  tasks,
  onAddTask,
  onEditTask,
  onDeleteTask,
  compact = false,
  isHighlighted = false,
}: TaskColumnProps) {
  const droppableData = useMemo(
    () => ({
      type: 'column',
      columnId: id,
    }),
    [id]
  );

  const itemIds = useMemo(() => tasks.map((t) => t.id), [tasks]);

  const { setNodeRef, isOver } = useDroppable({
    id,
    data: droppableData,
  });

  const activeHighlight = isOver || isHighlighted;

  return (
    <section
      ref={setNodeRef}
      aria-label={`${title} column`}
      className={`flex min-h-[420px] flex-col rounded-3xl border p-4 transition-all duration-200 ${
        activeHighlight
          ? 'border-white/45 bg-white/[0.11] shadow-[inset_0_1px_0_rgba(255,255,255,0.38),0_0_32px_rgba(255,255,255,0.08)] backdrop-blur-2xl'
          : 'glass-panel'
      }`}
    >
      {/* Column Header */}
      <div className="mb-4 flex items-center justify-between gap-2 px-1">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="font-display text-base font-semibold text-white">{title}</h2>
            <span className="font-mono-num text-xs font-medium text-[#A5A5A5]">
              {tasks.length}
            </span>
          </div>
          {subtitle && <p className="mt-0.5 text-xs text-[#777777]">{subtitle}</p>}
        </div>

        <button
          type="button"
          onClick={onAddTask}
          aria-label={`Add task to ${title}`}
          className="flex h-8 items-center gap-1 rounded-xl border border-white/15 bg-white/[0.06] px-2.5 text-xs font-medium text-[#D9D9D9] transition-colors hover:border-white/30 hover:bg-white/12 hover:text-white whitespace-nowrap"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add</span>
        </button>
      </div>

      {/* Column Task Stack */}
      <SortableContext items={itemIds} strategy={verticalListSortingStrategy}>
        <div className="flex flex-1 flex-col gap-3">
          {tasks.length === 0 ? (
            <div
              className={`flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed px-4 py-10 text-center transition-colors ${
                activeHighlight ? 'border-white/45 bg-white/[0.06]' : 'border-white/12 bg-black/20'
              }`}
            >
              <p className="text-xs font-medium text-[#A5A5A5]">
                {activeHighlight ? `Drop task into ${title}` : `No tasks in ${title}`}
              </p>
              <button
                type="button"
                onClick={onAddTask}
                className="mt-3 text-xs font-medium text-white underline decoration-white/30 underline-offset-4 hover:decoration-white"
              >
                Create task here
              </button>
            </div>
          ) : (
            tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onEdit={onEditTask}
                onDelete={onDeleteTask}
                compact={compact}
              />
            ))
          )}
        </div>
      </SortableContext>
    </section>
  );
}
