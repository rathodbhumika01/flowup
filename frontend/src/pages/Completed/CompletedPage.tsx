import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  closestCenter,
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  TouchSensor,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { SortableContext, rectSortingStrategy } from '@dnd-kit/sortable';
import { ArrowLeft, CheckCircle2, Clock, ListTodo } from 'lucide-react';
import { motion } from 'motion/react';
import { SearchFilter } from '../../components/SearchFilter/SearchFilter';
import { TaskCard } from '../../components/TaskCard/TaskCard';
import { TaskModal } from '../../components/TaskModal/TaskModal';
import { useAuth } from '../../context/AuthContext';
import { useTasks } from '../../context/TaskContext';
import { Task, TaskFilters, TaskInput, TaskStatus } from '../../types';
import { filterAndSortTasks } from '../../utils/taskUtils';

const INITIAL_FILTERS: TaskFilters = {
  search: '',
  status: 'Completed',
  priority: 'All',
  dueDate: 'all',
  sortBy: 'newest',
};

function ReopenDropTarget({
  id,
  title,
  subtitle,
  isDragging,
  icon: Icon,
}: {
  id: TaskStatus;
  title: string;
  subtitle: string;
  isDragging: boolean;
  icon: typeof ListTodo;
}) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div
      ref={setNodeRef}
      className={`flex items-center gap-3.5 rounded-2xl border p-4 transition-all duration-200 ${
        isOver
          ? 'border-white/60 bg-white/[0.14] shadow-[0_0_28px_rgba(255,255,255,0.12)]'
          : isDragging
            ? 'border-dashed border-white/35 bg-white/[0.06]'
            : 'border-white/12 bg-white/[0.03]'
      }`}
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/18 bg-white/[0.06] text-[#D9D9D9]">
        <Icon className="h-4 w-4" />
      </span>
      <div>
        <div className="text-sm font-medium text-white">{title}</div>
        <div className="text-xs text-[#8E8E8E]">{subtitle}</div>
      </div>
    </div>
  );
}

export function CompletedPage() {
  const { appearance } = useAuth();
  const { tasks, addTask, updateTask, moveTaskStatus, deleteTask } = useTasks();

  const [filters, setFilters] = useState<TaskFilters>(INITIAL_FILTERS);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [activeDragId, setActiveDragId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 6 } })
  );

  const completedTasks = useMemo(
    () =>
      filterAndSortTasks(tasks, {
        ...filters,
        status: 'Completed',
      }),
    [tasks, filters]
  );

  const completedTaskIds = useMemo(
    () => completedTasks.map((t) => t.id),
    [completedTasks]
  );

  const activeDragTask = useMemo(
    () => tasks.find((t) => t.id === activeDragId) ?? null,
    [tasks, activeDragId]
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveDragId(String(event.active.id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveDragId(null);
    if (!over) return;

    const overId = String(over.id);
    if (overId === 'Pending' || overId === 'In Progress') {
      moveTaskStatus(String(active.id), overId);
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
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Completed
            </h1>
            <span className="font-mono-num text-sm font-medium text-[#A5A5A5]">
              ({completedTasks.length})
            </span>
          </div>
          <p className="mt-1 text-sm text-[#A5A5A5]">
            Completed deliverables. Drag any card onto Pending or In Progress below to reopen it.
          </p>
        </div>

        <Link
          to="/tasks"
          className="chrome-btn-secondary inline-flex items-center gap-2 self-start rounded-xl px-4 py-2.5 text-sm font-medium whitespace-nowrap sm:self-auto"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Board</span>
        </Link>
      </div>

      <SearchFilter
        filters={filters}
        onChange={setFilters}
        onClear={() => setFilters(INITIAL_FILTERS)}
        hideStatusFilter
      />

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setActiveDragId(null)}
      >
        {/* Reopen Drop Zones */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <ReopenDropTarget
            id="Pending"
            title="Drop to Move to Pending"
            subtitle="Reopen and place back in the Pending queue"
            isDragging={Boolean(activeDragId)}
            icon={ListTodo}
          />
          <ReopenDropTarget
            id="In Progress"
            title="Drop to Move to In Progress"
            subtitle="Resume active work on this task"
            isDragging={Boolean(activeDragId)}
            icon={Clock}
          />
        </div>

        {completedTasks.length === 0 ? (
          <div className="glass-panel flex flex-col items-center justify-center rounded-3xl px-6 py-16 text-center">
            <CheckCircle2 className="h-10 w-10 text-[#777777]" />
            <p className="mt-4 font-display text-lg font-semibold text-white">
              {tasks.some((t) => t.status === 'Completed')
                ? 'No completed tasks match your filters.'
                : 'No completed tasks yet.'}
            </p>
            <p className="mt-1.5 max-w-md text-sm text-[#A5A5A5]">
              {tasks.some((t) => t.status === 'Completed')
                ? 'Try adjusting your search query, priority filter, or due date criteria.'
                : 'Tasks you mark as Completed or drop into the Completed column will appear here.'}
            </p>
            <Link
              to="/tasks"
              className="chrome-btn-primary mt-5 rounded-xl px-4 py-2.5 text-sm font-semibold"
            >
              Go to My Tasks
            </Link>
          </div>
        ) : (
          <SortableContext
            items={completedTaskIds}
            strategy={rectSortingStrategy}
          >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {completedTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onEdit={(t) => {
                    setEditingTask(t);
                    setModalOpen(true);
                  }}
                  onDelete={deleteTask}
                  onStatusChange={moveTaskStatus}
                  compact={appearance.compactCards}
                  showStatusSelect
                />
              ))}
            </div>
          </SortableContext>
        )}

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

      <TaskModal
        isOpen={modalOpen}
        editingTask={editingTask}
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
