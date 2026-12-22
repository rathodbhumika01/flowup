import { DueDateFilter, Task, TaskFilters, TaskPriority } from '../types';

export const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  High: 3,
  Medium: 2,
  Low: 1,
};

const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export function parseDueDateTimestamp(dateStr: string): number | null {
  if (!dateStr) return null;
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3) return null;
  const [year, month, day] = parts;
  if (!year || !month || !day) return null;
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  const ts = date.getTime();
  return Number.isNaN(ts) ? null : ts;
}

export function getTodayISO(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysISO(days: number): string {
  const now = new Date();
  now.setDate(now.getDate() + days);
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDisplayDate(dateStr: string): string {
  const ts = parseDueDateTimestamp(dateStr);
  if (ts === null) return 'No due date';
  const date = new Date(ts);
  const day = String(date.getDate()).padStart(2, '0');
  const month = SHORT_MONTHS[date.getMonth()];
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}

export function isTaskOverdue(task: Task): boolean {
  if (task.status === 'Completed') return false;
  const dueTs = parseDueDateTimestamp(task.dueDate);
  const todayTs = parseDueDateTimestamp(getTodayISO());
  if (dueTs === null || todayTs === null) return false;
  return dueTs < todayTs;
}

export function matchesDueDateFilter(dueDate: string, filter: DueDateFilter): boolean {
  if (filter === 'all') return true;
  const dueTs = parseDueDateTimestamp(dueDate);
  if (filter === 'none') return dueTs === null;
  if (dueTs === null) return false;

  const todayTs = parseDueDateTimestamp(getTodayISO());
  const weekAheadTs = parseDueDateTimestamp(addDaysISO(7));
  if (todayTs === null || weekAheadTs === null) return true;

  switch (filter) {
    case 'overdue':
      return dueTs < todayTs;
    case 'today':
      return dueTs === todayTs;
    case 'week':
      return dueTs >= todayTs && dueTs <= weekAheadTs;
    case 'upcoming':
      return dueTs > todayTs;
    default:
      return true;
  }
}

function compareByDueDate(a: Task, b: Task, direction: 'asc' | 'desc'): number {
  const tsA = parseDueDateTimestamp(a.dueDate);
  const tsB = parseDueDateTimestamp(b.dueDate);

  // Tasks without a due date always appear at the bottom
  if (tsA === null && tsB === null) {
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  }
  if (tsA === null) return 1;
  if (tsB === null) return -1;

  if (tsA !== tsB) {
    return direction === 'asc' ? tsA - tsB : tsB - tsA;
  }

  // Tasks with identical due dates appear together, ordered by priority then recency
  const priorityDiff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
  if (priorityDiff !== 0) return priorityDiff;
  return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
}

export function filterAndSortTasks(tasks: Task[], filters: TaskFilters): Task[] {
  const searchLower = filters.search.trim().toLowerCase();

  const filtered = tasks.filter((task) => {
    if (searchLower) {
      const matchTitle = task.title.toLowerCase().includes(searchLower);
      const matchDesc = task.description.toLowerCase().includes(searchLower);
      if (!matchTitle && !matchDesc) return false;
    }

    if (filters.status !== 'All' && task.status !== filters.status) {
      return false;
    }

    if (filters.priority !== 'All' && task.priority !== filters.priority) {
      return false;
    }

    if (!matchesDueDateFilter(task.dueDate, filters.dueDate)) {
      return false;
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    switch (filters.sortBy) {
      case 'due_asc':
        return compareByDueDate(a, b, 'asc');
      case 'due_desc':
        return compareByDueDate(a, b, 'desc');
      case 'oldest':
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      case 'priority_desc':
        return PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
      case 'priority_asc':
        return PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority];
      case 'newest':
      default:
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    }
  });
}
