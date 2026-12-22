import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Task } from '../../types';

interface ProductivityChartProps {
  tasks: Task[];
}

interface ChartPoint {
  name: string;
  count: number;
  share: number;
  fill: string;
}

export function ProductivityChart({ tasks }: ProductivityChartProps) {
  const data = useMemo<ChartPoint[]>(() => {
    const total = tasks.length || 1;
    const pending = tasks.filter((t) => t.status === 'Pending').length;
    const inProgress = tasks.filter((t) => t.status === 'In Progress').length;
    const completed = tasks.filter((t) => t.status === 'Completed').length;

    return [
      {
        name: 'Pending',
        count: pending,
        share: Math.round((pending / total) * 100),
        fill: '#6E6E6E',
      },
      {
        name: 'In Progress',
        count: inProgress,
        share: Math.round((inProgress / total) * 100),
        fill: '#B5B5B5',
      },
      {
        name: 'Completed',
        count: completed,
        share: Math.round((completed / total) * 100),
        fill: '#F2F2F2',
      },
    ];
  }, [tasks]);

  const completionPct =
    tasks.length > 0
      ? Math.round((tasks.filter((t) => t.status === 'Completed').length / tasks.length) * 100)
      : 0;

  return (
    <div className="glass-panel flex flex-col rounded-3xl p-6">
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-white">Productivity Breakdown</h2>
          <p className="mt-1 text-sm text-[#A5A5A5]">
            Live distribution across Pending, In Progress, and Completed tasks.
          </p>
        </div>
        <div className="text-right">
          <span className="font-mono-num text-2xl font-semibold text-white">{completionPct}%</span>
          <p className="text-xs text-[#8E8E8E]">completion rate</p>
        </div>
      </div>

      <div className="relative h-[260px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 12, left: -18, bottom: 4 }} barSize={56}>
            <CartesianGrid stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="name"
              axisLine={{ stroke: 'rgba(255,255,255,0.16)' }}
              tickLine={false}
              tick={{ fill: '#D9D9D9', fontSize: 13 }}
            />
            <YAxis
              allowDecimals={false}
              domain={tasks.length === 0 ? [0, 4] : [0, 'auto']}
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#8E8E8E', fontSize: 12 }}
            />
            {tasks.length > 0 && (
              <Tooltip
                cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                content={({ active, payload }) => {
                  if (!active || !payload || !payload.length) return null;
                  const item = payload[0].payload as ChartPoint;
                  return (
                    <div className="glass-panel-studio rounded-xl px-3.5 py-2.5 text-xs shadow-xl">
                      <div className="font-medium text-white">{item.name}</div>
                      <div className="font-mono-num mt-1 text-[#D9D9D9]">
                        {item.count} {item.count === 1 ? 'task' : 'tasks'} · {item.share}%
                      </div>
                    </div>
                  );
                }}
              />
            )}
            <Bar dataKey="count" radius={[10, 10, 2, 2]}>
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>

        {tasks.length === 0 && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pb-6 text-center">
            <p className="font-display text-sm font-medium text-[#D9D9D9]">
              Your productivity journey starts here.
            </p>
            <p className="mt-1 text-xs text-[#777777]">
              Add tasks to see your live status distribution.
            </p>
          </div>
        )}
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3 border-t border-white/12 pt-4">
        {data.map((item) => (
          <div key={item.name} className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-2 text-[#A5A5A5]">
              <span
                className="h-2.5 w-2.5 rounded-sm"
                style={{ backgroundColor: item.fill }}
                aria-hidden="true"
              />
              <span>{item.name}</span>
            </span>
            <span className="font-mono-num font-medium text-white">{item.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
