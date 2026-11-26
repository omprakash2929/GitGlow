'use client';

import {
  PieChart, Pie, Cell, ResponsiveContainer,
  Tooltip as RechartsTooltip, Legend,
} from 'recharts';
import type { LanguageData } from '@/lib/repository/types';
import { formatBytes } from '../LanguageDistributionBar';

interface LanguageDonutChartProps {
  languages: LanguageData[];
}

export default function LanguageDonutChart({ languages }: LanguageDonutChartProps) {
  if (languages.length === 0) {
    return (
      <div className="h-[360px] flex items-center justify-center text-muted-foreground text-sm">
        No language data available.
      </div>
    );
  }

  // Top 8 languages + "Other"
  const top = languages.slice(0, 8);
  const remaining = languages.slice(8);
  const otherBytes = remaining.reduce((s, l) => s + l.bytes, 0);
  const otherPercentage = Math.round(remaining.reduce((s, l) => s + l.percentage, 0) * 100) / 100;

  const data = [...top];
  if (remaining.length > 0) {
    data.push({
      name: `Other (${remaining.length})`,
      bytes: otherBytes,
      percentage: otherPercentage,
      color: '#64748b',
      rank: 999,
    });
  }

  const totalBytes = languages.reduce((s, l) => s + l.bytes, 0);

  return (
    <div className="space-y-4">
      <div className="text-sm font-semibold text-foreground flex items-center justify-between">
        <span>Current Tech Stack Breakdown</span>
        <span className="text-xs text-muted-foreground font-normal">
          {languages.length} languages detected
        </span>
      </div>

      <div className="h-[380px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="48%"
              innerRadius={75}
              outerRadius={125}
              paddingAngle={3}
              dataKey="bytes"
              nameKey="name"
            >
              {data.map((entry, index) => (
                <Cell key={`donut-${index}`} fill={entry.color} stroke="var(--card)" strokeWidth={2} />
              ))}
            </Pie>
            <RechartsTooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const item = payload[0].payload as LanguageData;
                  return (
                    <div className="bg-popover text-popover-foreground p-3 rounded-2xl border border-border shadow-xl text-xs space-y-1">
                      <p className="font-bold flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                        {item.name}
                      </p>
                      <p className="text-foreground font-semibold">
                        {item.percentage}% ({formatBytes(item.bytes)})
                      </p>
                      <p className="text-muted-foreground text-[11px]">
                        {((item.bytes / totalBytes) * 100).toFixed(2)}% of total codebase
                      </p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Legend
              wrapperStyle={{ paddingTop: '16px', fontSize: '12px' }}
              formatter={(value, entry: any) => (
                <span className="text-foreground/90 font-medium">
                  {value} ({entry.payload.percentage}%)
                </span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
