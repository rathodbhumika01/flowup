import { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  closestCorners,
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  DragStartEvent,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { Kanban, ListChecks, Plus } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { LayoutOutletContext } from '../../components/Layout/AppLayout';
import { ProfileCard } from '../../components/ProfileCard/ProfileCard';
import { SearchFilter } from '../../components/SearchFilter/SearchFilter';
import { TaskCard } from '../../components/TaskCard/TaskCard';
import { TaskColumn } from '../../components/TaskColumn/TaskColumn';
import { TaskListRow } from '../../components/TaskListRow/TaskListRow';
import { TaskModal } from '../../components/TaskModal/TaskModal';
import { useAuth } from '../../context/AuthContext';
import { useTasks } from '../../context/TaskContext';
import { Task, TaskFilters, TaskInput, TaskStatus, TaskViewMode } from '../../types';
import { filterAndSortTasks } from '../../utils/taskUtils';

const STATUS_COLUMNS: { id: TaskStatus; title: string; subtitle: string }[] = [
  { id: 'Pending', title: 'Pending', subtitle: 'Queued to start' },
  { id: 'In Progress', title: 'In Progress', subtitle: 'Active focus' },
  { id: 'Completed', title: 'Completed', subtitle: 'Finished items' },
];

const INITIAL_FILTERS: TaskFilters = {
  search: '',
  status: 'All',
  priority: 'All',
  dueDate: 'all',
  sortBy: 'due_asc',
};

export function MyTasksPage() {
  const { user, appearance } = useAuth();
  const {
    tasks,
    addTask,
    updateTask,
    moveTaskStatus,
    reorderTaskPositions,
    deleteTask,
  } = useTasks();
  const { openAvatarPicker } = useOutletContext<LayoutOutletContext>();

  const [viewMode, setViewMode] = useState<TaskViewMode>('status');
  const [filters, setFilters] = useState<TaskFilters>(INITIAL_FILTERS);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [defaultModalStatus, setDefaultModalStatus] = useState<TaskStatus>('Pending');
  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  const [overColumnId, setOverColumnId] = useState<TaskStatus | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 6,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 150,
        tolerance: 6,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const filteredTasks = useMemo(
    () => filterAndSortTasks(tasks, filters),
    [tasks, filters]
  );

  const activeDragTask = useMemo(
    () => tasks.find((t) => t.id === activeDragId) ?? null,
    [tasks, activeDragId]
  );

  const openCreateModal = (status: TaskStatus = 'Pending') => {
    setEditingTask(null);
    setDefaultModalStatus(status);
    setModalOpen(true);
  };

  const openEditModal = (task: Task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const resolveTargetStatus = (overId: string): TaskStatus | null => {
    if (STATUS_COLUMNS.some((col) => col.id === overId)) {
      return overId as TaskStatus;
    }
    const overTask = tasks.find((t) => t.id === overId);
    return overTask ? overTask.status : null;
  };

  const handleDragStart = (event: DragStartEvent) => {
    const id = String(event.active.id);
    setActiveDragId(id);
    const dragged = tasks.find((t) => t.id === id);
    setOverColumnId(dragged?.status ?? null);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { over } = event;
    if (!over) {
      if (overColumnId !== null) setOverColumnId(null);
      return;
    }

    const overId = String(over.id);
    const targetStatus = resolveTargetStatus(overId);
    if (targetStatus !== overColumnId) {
      setOverColumnId(targetStatus);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveDragId(null);
    setOverColumnId(null);
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);

    const draggedTask = tasks.find((t) => t.id === activeId);
    const targetStatus = resolveTargetStatus(overId);
    if (draggedTask && targetStatus && draggedTask.status !== targetStatus) {
      moveTaskStatus(activeId, targetStatus);
    }

    if (activeId !== overId && !STATUS_COLUMNS.some((col) => col.id === overId)) {
      reorderTaskPositions(activeId, overId);
    }
  };

  const handleSaveTask = (input: TaskInput) => {
    addTask(input);
  };

  const handleUpdateTask = (taskId: string, input: TaskInput) => {
    updateTask(taskId, input);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6"
    >
      {/* Top Workspace Header */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            My Tasks
          </h1>
          <p className="mt-1 text-sm text-[#A5A5A5]">
            Drag task cards smoothly between Pending, In Progress, and Completed columns.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {user && (
            <ProfileCard user={user} onClick={openAvatarPicker} variant="compact" />
          )}
          <button
            type="button"
            onClick={() => openCreateModal('Pending')}
            className="chrome-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>Add Task</span>
          </button>
        </div>
      </div>

      {/* View Switcher + Task Count */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Task view modes"
          className="inline-flex items-center gap-1 rounded-2xl border border-white/15 bg-[#0e0e0e] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'status'}
            onClick={() => setViewMode('status')}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-all ${
              viewMode === 'status'
                ? 'bg-white text-[#050505] shadow-sm'
                : 'text-[#A5A5A5] hover:text-white'
            }`}
          >
            <Kanban className="h-3.5 w-3.5" />
            <span>Status Board</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'all'}
            onClick={() => setViewMode('all')}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-all ${
              viewMode === 'all'
                ? 'bg-white text-[#050505] shadow-sm'
                : 'text-[#A5A5A5] hover:text-white'
            }`}
          >
            <ListChecks className="h-3.5 w-3.5" />
            <span>All Tasks</span>
          </button>
        </div>

        <p className="font-mono-num text-xs text-[#A5A5A5]">
          Showing <strong className="text-white">{filteredTasks.length}</strong> of{' '}
          <strong className="text-white">{tasks.length}</strong> tasks
        </p>
      </div>

      {/* Search & Filter Bar (Priority remains a filter & sort option) */}
      <SearchFilter
        filters={filters}
        onChange={setFilters}
        onClear={() => setFilters(INITIAL_FILTERS)}
        defaultSortBy="due_asc"
      />

      {/* Empty collection or no-match notice on Status Board */}
      {viewMode === 'status' && tasks.length === 0 ? (
        <div className="glass-panel flex flex-col items-start justify-between gap-4 rounded-2xl px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <p className="font-display text-sm font-semibold text-white">
              No tasks yet. Create your first task.
            </p>
            <p className="mt-0.5 text-xs text-[#8E8E8E]">
              Your Pending, In Progress, and Completed columns are ready.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openCreateModal('Pending')}
            className="chrome-btn-primary inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Task</span>
          </button>
        </div>
      ) : viewMode === 'status' && filteredTasks.length === 0 ? (
        <div className="glass-panel flex flex-col items-start justify-between gap-4 rounded-2xl px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <p className="font-display text-sm font-semibold text-white">
              No matching tasks found
            </p>
            <p className="mt-0.5 text-xs text-[#8E8E8E]">
              Try adjusting your search query, priority filter, status filter, or due date criteria.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setFilters(INITIAL_FILTERS)}
              className="chrome-btn-secondary rounded-xl px-4 py-2 text-xs font-medium whitespace-nowrap"
            >
              Clear Filters
            </button>
            <button
              type="button"
              onClick={() => openCreateModal('Pending')}
              className="chrome-btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Task</span>
            </button>
          </div>
        </div>
      ) : null}

      <AnimatePresence mode="wait">
        {viewMode === 'all' ? (
          <motion.div
            key="all-tasks-list"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="glass-panel rounded-3xl p-4 sm:p-5"
          >
            {/* Subtle desktop column headers */}
            <div className="mb-3 hidden items-center justify-between gap-4 border-b border-white/10 px-4 pb-2.5 text-[11px] font-medium tracking-wider text-[#777777] uppercase sm:flex">
              <span>Task</span>
              <div className="flex items-center gap-5">
                <span className="min-w-[126px]">Due Date</span>
                <span className="min-w-[78px]">Priority</span>
                <span className="min-w-[84px]">Status</span>
                <span className="w-[68px] text-right">Actions</span>
              </div>
            </div>

            {filteredTasks.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/12 px-4 py-14 text-center">
                <p className="font-display text-sm font-semibold text-white">
                  {tasks.length === 0
                    ? 'No tasks yet. Create your first task.'
                    : 'No matching tasks found.'}
                </p>
                <p className="mt-1 text-xs text-[#8E8E8E]">
                  {tasks.length === 0
                    ? 'Tasks you add will appear chronologically in this list.'
                    : 'Try adjusting your search query, priority filter, status filter, or due date criteria.'}
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  {tasks.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setFilters(INITIAL_FILTERS)}
                      className="chrome-btn-secondary rounded-xl px-4 py-2 text-xs font-medium"
                    >
                      Clear Filters
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => openCreateModal('Pending')}
                    className="chrome-btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Task</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                {filteredTasks.map((task) => (
                  <TaskListRow
                    key={task.id}
                    task={task}
                    onToggleComplete={moveTaskStatus}
                    onEdit={openEditModal}
                    onDelete={deleteTask}
                    compact={appearance.compactCards}
                  />
                ))}
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="status-board"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Three Status-Based Kanban Columns: Pending, In Progress, Completed */}
            <DndContext
              sensors={sensors}
              collisionDetection={closestCorners}
              onDragStart={handleDragStart}
              onDragOver={handleDragOver}
              onDragEnd={handleDragEnd}
              onDragCancel={() => {
                setActiveDragId(null);
                setOverColumnId(null);
              }}
            >
              <div className="flex gap-5 overflow-x-auto pb-3 lg:grid lg:grid-cols-3 lg:overflow-visible lg:pb-0">
                {STATUS_COLUMNS.map((col) => {
                  const columnTasks = filteredTasks.filter((t) => t.status === col.id);
                  return (
                    <div key={col.id} className="min-w-[295px] flex-1 lg:min-w-0">
                      <TaskColumn
                        id={col.id}
                        title={col.title}
                        subtitle={col.subtitle}
                        tasks={columnTasks}
                        onAddTask={() => openCreateModal(col.id)}
                        onEditTask={openEditModal}
                        onDeleteTask={deleteTask}
                        compact={appearance.compactCards}
                        isHighlighted={Boolean(activeDragId) && overColumnId === col.id}
                      />
                    </div>
                  );
                })}
              </div>

              <DragOverlay dropAnimation={{ duration: 200, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }}>
                {activeDragTask ? (
                  <TaskCard
                    task={activeDragTask}
                    onEdit={() => {}}
                    onDelete={() => {}}
                    compact={appearance.compactCards}
                    isOverlay
                  />
                ) : null}
              </DragOverlay>
            </DndContext>
          </motion.div>
        )}
      </AnimatePresence>

      <TaskModal
        isOpen={modalOpen}
        editingTask={editingTask}
        defaultStatus={defaultModalStatus}
        onSave={handleSaveTask}
        onUpdate={handleUpdateTask}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
      />
    </motion.div>
  );
}
