'use client';

import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  ResponsiveContainer, Tooltip as RechartsTooltip, Legend,
} from 'recharts';
import type { HistoricalDataPoint } from '@/lib/repository/types';

interface DependencyGrowthChartProps {
  history: HistoricalDataPoint[];
}

export default function DependencyGrowthChart({ history }: DependencyGrowthChartProps) {
  if (history.length < 2) {
    return (
      <div className="h-[360px] flex flex-col items-center justify-center text-center p-6 bg-muted/20 rounded-2xl border border-dashed border-border">
        <div className="text-3xl mb-2">📦</div>
        <h4 className="font-semibold text-foreground mb-1">Insufficient Snapshots for Dependency Growth</h4>
        <p className="text-sm text-muted-foreground max-w-md">
          Tracking total, direct, and transitive dependencies over time requires multiple snapshots.
        </p>
      </div>
    );
  }

  const data = history.map((h) => ({
    date: h.date,
    total: h.totalDependencies || 0,
    direct: h.directDependencies || 0,
    transitive: h.transitiveDependencies || 0,
  }));

  return (
    <div className="space-y-4">
      <div className="text-sm font-semibold text-foreground flex items-center justify-between">
        <span>Dependency Count Growth Over Time</span>
        <span className="text-xs text-muted-foreground font-normal">
          Direct vs Transitive vs Total
        </span>
      </div>

      <div className="h-[380px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" opacity={0.6} />
            <XAxis
              dataKey="date"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
            />
            <RechartsTooltip
              contentStyle={{
                borderRadius: '16px',
                border: '1px solid var(--border)',
                backgroundColor: 'var(--card)',
                color: 'var(--foreground)',
              }}
            />
            <Legend wrapperStyle={{ paddingTop: '16px', fontSize: '12px' }} />
            <Line
              type="monotone"
              dataKey="total"
              name="Total Dependencies"
              stroke="#6366f1"
              strokeWidth={3}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />
            <Line
              type="monotone"
              dataKey="direct"
              name="Direct Dependencies"
              stroke="#3b82f6"
              strokeWidth={2}
              dot={{ r: 3 }}
            />
            <Line
              type="monotone"
              dataKey="transitive"
              name="Transitive Dependencies"
              stroke="#10b981"
              strokeWidth={2}
              dot={{ r: 3 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
