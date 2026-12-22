import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Task, TaskInput, TaskPriority, TaskStatus } from '../../types';

interface TaskModalProps {
  isOpen: boolean;
  editingTask: Task | null;
  defaultStatus?: TaskStatus;
  onSave: (input: TaskInput) => void;
  onUpdate: (taskId: string, input: TaskInput) => void;
  onClose: () => void;
}

const PRIORITIES: TaskPriority[] = ['Low', 'Medium', 'High'];
const STATUSES: TaskStatus[] = ['Pending', 'In Progress', 'Completed'];

export function TaskModal({
  isOpen,
  editingTask,
  defaultStatus = 'Pending',
  onSave,
  onUpdate,
  onClose,
}: TaskModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('Medium');
  const [status, setStatus] = useState<TaskStatus>(defaultStatus);
  const [titleError, setTitleError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description);
      setDueDate(editingTask.dueDate);
      setPriority(editingTask.priority);
      setStatus(editingTask.status);
    } else {
      setTitle('');
      setDescription('');
      setDueDate('');
      setPriority('Medium');
      setStatus(defaultStatus);
    }
    setTitleError('');
  }, [isOpen, editingTask, defaultStatus]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setTitleError('Task title is required.');
      return;
    }

    const payload: TaskInput = {
      title: title.trim(),
      description: description.trim(),
      dueDate,
      priority,
      status,
    };

    if (editingTask) {
      onUpdate(editingTask.id, payload);
    } else {
      onSave(payload);
    }
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="task-modal-heading"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/75 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 14 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="glass-panel-studio relative z-10 w-full max-w-lg overflow-hidden rounded-3xl"
          >
            <div className="flex items-center justify-between border-b border-white/15 px-6 py-5">
              <div>
                <h2 id="task-modal-heading" className="font-display text-xl font-semibold text-white">
                  {editingTask ? 'Edit Task' : 'Create New Task'}
                </h2>
                <p className="mt-0.5 text-xs text-[#A5A5A5]">
                  {editingTask
                    ? 'Modify task details, priority, or workflow status.'
                    : 'Add a structured task to your FlowUp workspace.'}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-[#A5A5A5] transition-colors hover:border-white/30 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-5 p-6">
              <div>
                <label htmlFor="task-title" className="mb-1.5 block text-sm font-medium text-[#D9D9D9]">
                  Task Title <span className="text-white">*</span>
                </label>
                <input
                  id="task-title"
                  type="text"
                  autoFocus
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (titleError) setTitleError('');
                  }}
                  placeholder="e.g., Ship interactive Kanban release"
                  className="chrome-input w-full rounded-xl px-4 py-2.5 text-sm"
                />
                {titleError && <p className="mt-1.5 text-xs text-[#D9D9D9]">{titleError}</p>}
              </div>

              <div>
                <label
                  htmlFor="task-description"
                  className="mb-1.5 block text-sm font-medium text-[#D9D9D9]"
                >
                  Description
                </label>
                <textarea
                  id="task-description"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Add key deliverables, context, or acceptance notes..."
                  className="chrome-input w-full resize-none rounded-xl px-4 py-2.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="task-due-date" className="mb-1.5 block text-sm font-medium text-[#D9D9D9]">
                    Due Date
                  </label>
                  <input
                    id="task-due-date"
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="chrome-input font-mono-num w-full rounded-xl px-3.5 py-2.5 text-sm [color-scheme:dark]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[#D9D9D9]">Priority</label>
                  <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-white/15 bg-black/55 p-1">
                    {PRIORITIES.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPriority(p)}
                        className={`rounded-lg py-2 text-xs font-medium transition-all ${
                          priority === p
                            ? 'bg-white text-[#050505] shadow-sm'
                            : 'text-[#A5A5A5] hover:text-white'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#D9D9D9]">Status</label>
                <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-white/15 bg-black/55 p-1">
                  {STATUSES.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStatus(s)}
                      className={`rounded-lg py-2 text-xs font-medium whitespace-nowrap transition-all ${
                        status === s
                          ? 'bg-white text-[#050505] shadow-sm'
                          : 'text-[#A5A5A5] hover:text-white'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-white/12 pt-5">
                <button
                  type="button"
                  onClick={onClose}
                  className="chrome-btn-secondary rounded-xl px-5 py-2.5 text-sm font-medium whitespace-nowrap"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="chrome-btn-primary rounded-xl px-5 py-2.5 text-sm font-semibold whitespace-nowrap"
                >
                  {editingTask ? 'Update Task' : 'Save Task'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
