import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { taskService } from '../services/taskService';
import { Task, TaskInput, TaskPriority, TaskStatus } from '../types';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

interface TaskStats {
  total: number;
  pending: number;
  inProgress: number;
  completed: number;
  completionRate: number;
  highPriority: number;
}

interface TaskContextValue {
  tasks: Task[];
  stats: TaskStats;
  addTask: (input: TaskInput) => void;
  updateTask: (taskId: string, updates: Partial<TaskInput>) => void;
  moveTaskStatus: (taskId: string, nextStatus: TaskStatus) => void;
  moveTaskPriority: (taskId: string, nextPriority: TaskPriority) => void;
  reorderTaskPositions: (activeId: string, overId: string) => void;
  deleteTask: (taskId: string) => void;
}

const TaskContext = createContext<TaskContextValue | undefined>(undefined);

export function TaskProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const showToast = useToast();
  const [tasks, setTasks] = useState<Task[]>([]);

  const fail = useCallback(
    (err: unknown) => {
      showToast(err instanceof Error ? err.message : 'Something went wrong.', 'error');
    },
    [showToast]
  );

  // Load the latest tasks from the database
  const reload = useCallback(async () => {
    try {
      setTasks(await taskService.getTasks());
    } catch (err) {
      fail(err);
    }
  }, [fail]);

  const userId = user?.id;

  useEffect(() => {
    setTasks([]);
    if (!userId) return;
    let active = true;
    taskService
      .getTasks()
      .then((data) => active && setTasks(data))
      .catch((err) => active && fail(err));
    return () => {
      active = false;
    };
  }, [userId, fail]);

  const addTask = useCallback(
    async (input: TaskInput) => {
      try {
        const created = await taskService.createTask(input);
        setTasks((prev) => [created, ...prev]);
        showToast('Task added');
      } catch (err) {
        fail(err);
      }
    },
    [showToast, fail]
  );

  // Update the screen immediately, then save to the database
  const change = useCallback(
    async (taskId: string, updates: Partial<TaskInput>, message: string) => {
      setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, ...updates } : t)));
      try {
        const saved = await taskService.updateTask(taskId, updates);
        setTasks((prev) => prev.map((t) => (t.id === taskId ? saved : t)));
        showToast(message);
      } catch (err) {
        fail(err);
        await reload();
      }
    },
    [showToast, fail, reload]
  );

  const updateTask = useCallback(
    (taskId: string, updates: Partial<TaskInput>) => {
      change(taskId, updates, 'Task updated');
    },
    [change]
  );

  const moveTaskStatus = useCallback(
    (taskId: string, status: TaskStatus) => {
      const current = tasks.find((t) => t.id === taskId);
      if (!current || current.status === status) return;
      change(taskId, { status }, status === 'Completed' ? 'Task completed' : `Task moved to ${status}`);
    },
    [tasks, change]
  );

  const moveTaskPriority = useCallback(
    (taskId: string, priority: TaskPriority) => {
      const current = tasks.find((t) => t.id === taskId);
      if (!current || current.priority === priority) return;
      change(taskId, { priority }, 'Priority updated');
    },
    [tasks, change]
  );

  const reorderTaskPositions = useCallback(
    (activeId: string, overId: string) => {
      const from = tasks.findIndex((t) => t.id === activeId);
      const to = tasks.findIndex((t) => t.id === overId);
      if (from === -1 || to === -1 || from === to) return;
      const ids = tasks.map((t) => t.id);
      ids.splice(to, 0, ...ids.splice(from, 1));
      setTasks((prev) => [...prev].sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id)));
      taskService.saveOrder(ids).catch(fail);
    },
    [tasks, fail]
  );

  const deleteTask = useCallback(
    async (taskId: string) => {
      try {
        await taskService.deleteTask(taskId);
        setTasks((prev) => prev.filter((t) => t.id !== taskId));
        showToast('Task deleted', 'error');
      } catch (err) {
        fail(err);
      }
    },
    [showToast, fail]
  );

  const stats = useMemo<TaskStats>(() => {
    const total = tasks.length;
    const pending = tasks.filter((t) => t.status === 'Pending').length;
    const inProgress = tasks.filter((t) => t.status === 'In Progress').length;
    const completed = tasks.filter((t) => t.status === 'Completed').length;
    const highPriority = tasks.filter((t) => t.priority === 'High' && t.status !== 'Completed').length;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
    return {
      total,
      pending,
      inProgress,
      completed,
      completionRate,
      highPriority,
    };
  }, [tasks]);

  return (
    <TaskContext.Provider
      value={{
        tasks,
        stats,
        addTask,
        updateTask,
        moveTaskStatus,
        moveTaskPriority,
        reorderTaskPositions,
        deleteTask,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
}

export function useTasks(): TaskContextValue {
  const ctx = useContext(TaskContext);
  if (!ctx) {
    throw new Error('useTasks must be used inside a TaskProvider');
  }
  return ctx;
}
