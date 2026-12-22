import { Task, TaskInput } from '../types';
import { request } from './authService';

export const taskService = {
  getTasks(): Promise<Task[]> {
    return request('/tasks', 'GET');
  },

  createTask(input: TaskInput): Promise<Task> {
    return request('/tasks', 'POST', input);
  },

  updateTask(taskId: string, updates: Partial<TaskInput>): Promise<Task> {
    return request(`/tasks/${taskId}`, 'PATCH', updates);
  },

  deleteTask(taskId: string): Promise<void> {
    return request(`/tasks/${taskId}`, 'DELETE');
  },

  saveOrder(ids: string[]): Promise<void> {
    return request('/task-order', 'PUT', { ids });
  },
};
