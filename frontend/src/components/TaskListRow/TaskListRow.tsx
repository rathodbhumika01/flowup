import { Calendar, Check, Pencil, Trash2 } from 'lucide-react';
import { Task, TaskStatus } from '../../types';
import { formatDisplayDate, isTaskOverdue } from '../../utils/taskUtils';

interface TaskListRowProps {
  task: Task;
  onToggleComplete: (taskId: string, nextStatus: TaskStatus) => void;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  compact?: boolean;
}

export function TaskListRow({
  task,
  onToggleComplete,
  onEdit,
  onDelete,
  compact = false,
}: TaskListRowProps) {
  const isCompleted = task.status === 'Completed';
  const overdue = isTaskOverdue(task);

  const handleCheckboxClick = () => {
    onToggleComplete(task.id, isCompleted ? 'Pending' : 'Completed');
  };

  return (
    <div
      className={`glass-card-interactive group flex flex-col gap-3 rounded-2xl border border-white/16 px-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4 ${
        compact ? 'py-2.5' : 'py-3.5'
      } ${isCompleted ? 'bg-white/[0.03]' : ''}`}
    >
      {/* Left: Square Checkbox + Task Title */}
      <div className="flex min-w-0 flex-1 items-center gap-3.5">
        <button
          type="button"
          role="checkbox"
          aria-checked={isCompleted}
          aria-label={
            isCompleted
              ? `Mark "${task.title}" as Pending`
              : `Mark "${task.title}" as Completed`
          }
          onClick={handleCheckboxClick}
          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] border transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${
            isCompleted
              ? 'border-white bg-white text-[#050505] shadow-[0_0_12px_rgba(255,255,255,0.28)]'
              : 'border-white/35 bg-black/50 text-transparent hover:border-white/75 hover:bg-white/10'
          }`}
        >
          <Check className="h-3.5 w-3.5 stroke-[2.8]" />
        </button>

        <span
          className={`truncate font-display text-sm font-medium transition-colors ${
            isCompleted ? 'text-[#8E8E8E] line-through decoration-white/35' : 'text-white'
          }`}
        >
          {task.title}
        </span>
      </div>

      {/* Right: Due Date, Priority, Status, Edit & Delete */}
      <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 pl-8 sm:shrink-0 sm:justify-end sm:pl-0">
        {/* Due Date with Calendar Icon */}
        <div className="flex items-center gap-1.5 font-mono-num text-xs text-[#A5A5A5] sm:min-w-[126px]">
          <Calendar className="h-3.5 w-3.5 shrink-0 text-[#777777]" />
          <span className={overdue ? 'font-medium text-white' : ''}>
            {formatDisplayDate(task.dueDate)}
          </span>
        </div>

        {/* Priority Indicator */}
        <div className="flex items-center gap-1.5 text-xs sm:min-w-[78px]">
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
          <span
            className={
              task.priority === 'High'
                ? 'font-semibold text-white'
                : task.priority === 'Medium'
                  ? 'font-medium text-[#D9D9D9]'
                  : 'text-[#8E8E8E]'
            }
          >
            {task.priority}
          </span>
        </div>

        {/* Current Status */}
        <div className="text-xs sm:min-w-[84px]">
          <span
            className={
              task.status === 'Completed'
                ? 'text-[#D9D9D9]'
                : task.status === 'In Progress'
                  ? 'font-medium text-white'
                  : 'text-[#8E8E8E]'
            }
          >
            {task.status}
          </span>
        </div>

        {/* Edit & Delete Actions */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onEdit(task)}
            aria-label={`Edit ${task.title}`}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-[#8E8E8E] transition-colors hover:border-white/20 hover:bg-white/10 hover:text-white"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(task.id)}
            aria-label={`Delete ${task.title}`}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-[#8E8E8E] transition-colors hover:border-white/20 hover:bg-white/10 hover:text-white"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
