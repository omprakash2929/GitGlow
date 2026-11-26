'use client';

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  ResponsiveContainer, Tooltip as RechartsTooltip, Legend,
} from 'recharts';
import type { HistoricalDataPoint } from '@/lib/repository/types';

interface DependencyChangesChartProps {
  history: HistoricalDataPoint[];
}

export default function DependencyChangesChart({ history }: DependencyChangesChartProps) {
  if (history.length < 2) {
    return (
      <div className="h-[360px] flex flex-col items-center justify-center text-center p-6 bg-muted/20 rounded-2xl border border-dashed border-border">
        <div className="text-3xl mb-2">🔄</div>
        <h4 className="font-semibold text-foreground mb-1">Insufficient Historical Snapshots</h4>
        <p className="text-sm text-muted-foreground max-w-md">
          Package change detection (added, removed, updated) compares successive snapshots.
        </p>
      </div>
    );
  }

  const data = history.map((h) => ({
    date: h.date,
    added: h.addedDependencies || 0,
    removed: h.removedDependencies || 0,
    updated: h.updatedDependencies || 0,
  }));

  return (
    <div className="space-y-4">
      <div className="text-sm font-semibold text-foreground flex items-center justify-between">
        <span>Package Changes Per Snapshot</span>
        <span className="text-xs text-muted-foreground font-normal">
          Additions, Removals, and Version Upgrades
        </span>
      </div>

      <div className="h-[380px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
            <Bar dataKey="added" name="Added Packages" fill="#10b981" radius={[4, 4, 0, 0]} />
            <Bar dataKey="removed" name="Removed Packages" fill="#ef4444" radius={[4, 4, 0, 0]} />
            <Bar dataKey="updated" name="Updated Packages" fill="#f59e0b" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
