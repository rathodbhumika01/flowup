export type TaskPriority = 'Low' | 'Medium' | 'High';

export type TaskStatus = 'Pending' | 'In Progress' | 'Completed';

export type TaskViewMode = 'all' | 'status';

export type TaskSortOption =
  | 'due_asc'
  | 'due_desc'
  | 'newest'
  | 'oldest'
  | 'priority_desc'
  | 'priority_asc';

export type DueDateFilter = 'all' | 'overdue' | 'today' | 'week' | 'upcoming' | 'none';

export interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string; // YYYY-MM-DD or ''
  priority: TaskPriority;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
}

export interface TaskInput {
  title: string;
  description: string;
  dueDate: string;
  priority: TaskPriority;
  status: TaskStatus;
}

export interface TaskFilters {
  search: string;
  status: TaskStatus | 'All';
  priority: TaskPriority | 'All';
  dueDate: DueDateFilter;
  sortBy: TaskSortOption;
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  password?: string;
  avatarId: string;
  roleTitle: string;
  createdAt: string;
}

export interface AppearanceSettings {
  chromeFinish: 'subtle' | 'studio';
  compactCards: boolean;
  reduceMotion: boolean;
}

export type AvatarGender = 'female' | 'male';

export interface AvatarOption {
  id: string;
  name: string;
  gender: AvatarGender;
  styleTag: string;
  hairStyle: number;
  outfitStyle: number;
  expression: number;
  accessory: number;
  toneContrast: number;
}
