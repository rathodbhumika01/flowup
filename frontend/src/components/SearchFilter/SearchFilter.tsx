import { RotateCcw, Search } from 'lucide-react';
import { DueDateFilter, TaskFilters, TaskPriority, TaskSortOption, TaskStatus } from '../../types';

interface SearchFilterProps {
  filters: TaskFilters;
  onChange: (next: TaskFilters) => void;
  onClear: () => void;
  hideStatusFilter?: boolean;
  defaultSortBy?: TaskSortOption;
}

export function SearchFilter({
  filters,
  onChange,
  onClear,
  hideStatusFilter = false,
  defaultSortBy = 'newest',
}: SearchFilterProps) {
  const hasActiveFilters =
    filters.search.trim() !== '' ||
    (!hideStatusFilter && filters.status !== 'All') ||
    filters.priority !== 'All' ||
    filters.dueDate !== 'all' ||
    filters.sortBy !== defaultSortBy;

  return (
    <div className="glass-panel rounded-2xl p-4">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
        {/* Search Input */}
        <div className={`relative ${hideStatusFilter ? 'md:col-span-4' : 'md:col-span-4'}`}>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
          <input
            type="search"
            value={filters.search}
            onChange={(e) => onChange({ ...filters, search: e.target.value })}
            placeholder="Search tasks by title..."
            aria-label="Search tasks by title"
            className="chrome-input w-full rounded-xl py-2.5 pl-10 pr-3.5 text-sm"
          />
        </div>

        {/* Status Filter */}
        {!hideStatusFilter && (
          <div className="md:col-span-2">
            <select
              aria-label="Filter by status"
              value={filters.status}
              onChange={(e) =>
                onChange({ ...filters, status: e.target.value as TaskStatus | 'All' })
              }
              className="chrome-input w-full rounded-xl px-3 py-2.5 text-sm [color-scheme:dark]"
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        )}

        {/* Priority Filter */}
        <div className="md:col-span-2">
          <select
            aria-label="Filter by priority"
            value={filters.priority}
            onChange={(e) =>
              onChange({ ...filters, priority: e.target.value as TaskPriority | 'All' })
            }
            className="chrome-input w-full rounded-xl px-3 py-2.5 text-sm [color-scheme:dark]"
          >
            <option value="All">All Priorities</option>
            <option value="High">High Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="Low">Low Priority</option>
          </select>
        </div>

        {/* Due Date Filter */}
        <div className={hideStatusFilter ? 'md:col-span-3' : 'md:col-span-2'}>
          <select
            aria-label="Filter by due date"
            value={filters.dueDate}
            onChange={(e) =>
              onChange({ ...filters, dueDate: e.target.value as DueDateFilter })
            }
            className="chrome-input w-full rounded-xl px-3 py-2.5 text-sm [color-scheme:dark]"
          >
            <option value="all">All Due Dates</option>
            <option value="overdue">Overdue</option>
            <option value="today">Due Today</option>
            <option value="week">Due Within 7 Days</option>
            <option value="upcoming">Upcoming</option>
            <option value="none">No Due Date</option>
          </select>
        </div>

        {/* Sort */}
        <div className={hideStatusFilter ? 'md:col-span-3' : 'md:col-span-2'}>
          <select
            aria-label="Sort tasks"
            value={filters.sortBy}
            onChange={(e) =>
              onChange({ ...filters, sortBy: e.target.value as TaskSortOption })
            }
            className="chrome-input w-full rounded-xl px-3 py-2.5 text-sm [color-scheme:dark]"
          >
            <option value="due_asc">Due Date: Earliest First</option>
            <option value="due_desc">Due Date: Latest First</option>
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="priority_desc">Priority: High to Low</option>
            <option value="priority_asc">Priority: Low to High</option>
          </select>
        </div>
      </div>

      {hasActiveFilters && (
        <div className="mt-3 flex items-center justify-end border-t border-white/10 pt-3">
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-[#D9D9D9] transition-colors hover:bg-white/10 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Clear Filters</span>
          </button>
        </div>
      )}
    </div>
  );
}
