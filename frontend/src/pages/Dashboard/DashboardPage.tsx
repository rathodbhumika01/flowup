import { useMemo, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock, Layers, ListTodo, Plus } from 'lucide-react';
import { motion } from 'motion/react';
import { LayoutOutletContext } from '../../components/Layout/AppLayout';
import { ProductivityChart } from '../../components/ProductivityChart/ProductivityChart';
import { ProfileCard } from '../../components/ProfileCard/ProfileCard';
import { StatCard } from '../../components/StatCard/StatCard';
import { TaskModal } from '../../components/TaskModal/TaskModal';
import { useAuth } from '../../context/AuthContext';
import { useTasks } from '../../context/TaskContext';
import { Task, TaskInput } from '../../types';
import { formatDisplayDate } from '../../utils/taskUtils';

export function DashboardPage() {
  const { user } = useAuth();
  const { tasks, stats, addTask, updateTask } = useTasks();
  const { openAvatarPicker } = useOutletContext<LayoutOutletContext>();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const recentTasks = useMemo(() => {
    return [...tasks]
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .slice(0, 5);
  }, [tasks]);

  const handleCreateTask = (input: TaskInput) => {
    addTask(input);
  };

  const handleUpdateTask = (taskId: string, input: TaskInput) => {
    updateTask(taskId, input);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-8"
    >
      {/* Top Welcome + Profile Card */}
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        <div className="glass-panel flex flex-col justify-between rounded-3xl p-6 sm:p-8 lg:col-span-7">
          <div>
            <p className="text-xs font-medium tracking-wide text-[#A5A5A5]">FlowUp Overview</p>
            <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Welcome back, {user?.fullName ?? 'Member'}
            </h1>
            <p className="mt-2 max-w-xl text-sm text-[#A5A5A5]">
              Here&apos;s an overview of your productivity. Track active queues, adjust task priorities, and drag tasks across stages in real time.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setEditingTask(null);
                setModalOpen(true);
              }}
              className="chrome-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold whitespace-nowrap"
            >
              <Plus className="h-4 w-4" />
              <span>Add Task</span>
            </button>
            <Link
              to="/tasks"
              className="chrome-btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium whitespace-nowrap"
            >
              <span>Open Board</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5">
          {user && (
            <ProfileCard
              user={user}
              activeCount={stats.pending + stats.inProgress}
              completedCount={stats.completed}
              onClick={openAvatarPicker}
              variant="full"
            />
          )}
        </div>
      </div>

      {/* Four Dynamic Statistics Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Tasks"
          value={stats.total}
          icon={Layers}
          subtitle={`${stats.highPriority} high priority remaining`}
          index={0}
        />
        <StatCard
          label="Pending"
          value={stats.pending}
          icon={ListTodo}
          subtitle="Awaiting execution"
          index={1}
        />
        <StatCard
          label="In Progress"
          value={stats.inProgress}
          icon={Clock}
          subtitle="Currently underway"
          index={2}
        />
        <StatCard
          label="Completed"
          value={stats.completed}
          icon={CheckCircle2}
          subtitle={`${stats.completionRate}% overall completion`}
          index={3}
        />
      </div>

      {/* Productivity Chart + Recent Tasks */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <ProductivityChart tasks={tasks} />
        </div>

        <div className="glass-panel flex flex-col rounded-3xl p-6 xl:col-span-5">
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-white">Recent Tasks</h2>
              <p className="mt-0.5 text-xs text-[#A5A5A5]">Latest 5 created or updated items</p>
            </div>
            <Link
              to="/tasks"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D9D9D9] underline decoration-white/25 underline-offset-4 transition-colors hover:text-white hover:decoration-white whitespace-nowrap"
            >
              <span>View All Tasks</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentTasks.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 px-6 py-12 text-center">
              <p className="font-display text-sm font-semibold text-white">
                Your productivity journey starts here.
              </p>
              <p className="mt-1.5 text-xs text-[#8E8E8E]">
                No recent tasks yet. Create your first task to start tracking progress.
              </p>
              <button
                type="button"
                onClick={() => {
                  setEditingTask(null);
                  setModalOpen(true);
                }}
                className="chrome-btn-primary mt-5 inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Task</span>
              </button>
            </div>
          ) : (
            <div className="divide-y divide-white/10">
              {recentTasks.map((task) => (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => {
                    setEditingTask(task);
                    setModalOpen(true);
                  }}
                  className="group flex w-full items-start justify-between gap-4 py-3.5 text-left transition-colors first:pt-1 last:pb-1 hover:bg-white/[0.03] -mx-2 px-2 rounded-xl"
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-white transition-colors group-hover:text-[#D9D9D9]">
                      {task.title}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#8E8E8E]">
                      <span className="font-mono-num">{formatDisplayDate(task.dueDate)}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          task.priority === 'High'
                            ? 'font-medium text-white'
                            : task.priority === 'Medium'
                              ? 'text-[#D9D9D9]'
                              : 'text-[#8E8E8E]'
                        }
                      >
                        {task.priority} priority
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{task.status}</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <TaskModal
        isOpen={modalOpen}
        editingTask={editingTask}
        onSave={handleCreateTask}
        onUpdate={handleUpdateTask}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
      />
    </motion.div>
  );
}
