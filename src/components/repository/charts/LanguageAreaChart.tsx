'use client';

import { useMemo } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  ResponsiveContainer, Tooltip as RechartsTooltip, Legend,
} from 'recharts';
import type { HistoricalDataPoint, LanguageData } from '@/lib/repository/types';
import { getLanguageColor } from '@/lib/repository/lang-colors';

interface LanguageAreaChartProps {
  history: HistoricalDataPoint[];
  currentLanguages: LanguageData[];
}

export default function LanguageAreaChart({ history, currentLanguages }: LanguageAreaChartProps) {
  const topLangs = useMemo(() => {
    return currentLanguages.slice(0, 7).map((l) => l.name);
  }, [currentLanguages]);

  if (history.length < 2) {
    return (
      <div className="h-[360px] flex flex-col items-center justify-center text-center p-6 bg-muted/20 rounded-2xl border border-dashed border-border">
        <div className="text-3xl mb-2">📊</div>
        <h4 className="font-semibold text-foreground mb-1">Historical Composition Data Needed</h4>
        <p className="text-sm text-muted-foreground max-w-md">
          The stacked composition area chart requires at least 2 historical snapshots to show changes in language dominance.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="text-sm font-semibold text-foreground flex items-center justify-between">
        <span>Language Composition Over Time (Stacked 100%)</span>
        <span className="text-xs text-muted-foreground font-normal">
          {history.length} snapshots analyzed
        </span>
      </div>

      <div className="h-[380px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={history} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
              unit="%"
              domain={[0, 100]}
              tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
            />
            <RechartsTooltip
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="bg-popover text-popover-foreground p-3 rounded-2xl border border-border shadow-xl text-xs space-y-1.5 min-w-[160px]">
                      <p className="font-bold border-b border-border/60 pb-1">{label}</p>
                      {payload
                        .filter((p) => typeof p.value === 'number' && p.value > 0)
                        .map((p: any) => (
                          <div key={p.name} className="flex items-center justify-between gap-3">
                            <span className="flex items-center gap-1.5 font-medium">
                              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: p.color }} />
                              {p.name}
                            </span>
                            <span className="font-mono font-bold">{p.value}%</span>
                          </div>
                        ))}
                    </div>
                  );
                }
                return null;
              }}
            />
            <Legend wrapperStyle={{ paddingTop: '16px', fontSize: '12px' }} />
            {topLangs.map((lang) => {
              const color = getLanguageColor(lang);
              return (
                <Area
                  key={lang}
                  type="monotone"
                  dataKey={lang}
                  stackId="1"
                  stroke={color}
                  fill={color}
                  fillOpacity={0.6}
                />
              );
            })}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
