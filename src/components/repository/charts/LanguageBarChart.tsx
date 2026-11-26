'use client';

import { useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  ResponsiveContainer, Tooltip as RechartsTooltip, Legend, Cell,
} from 'recharts';
import type { LanguageData, LanguageChange } from '@/lib/repository/types';
import { getLanguageColor } from '@/lib/repository/lang-colors';
import { formatBytes } from '../LanguageDistributionBar';

interface LanguageBarChartProps {
  currentLanguages: LanguageData[];
  previousLanguages?: LanguageData[] | null;
  changes?: LanguageChange[] | null;
}

export default function LanguageBarChart({
  currentLanguages,
  previousLanguages,
  changes,
}: LanguageBarChartProps) {
  const [orientation, setOrientation] = useState<'vertical' | 'horizontal'>('vertical');
  const [metric, setMetric] = useState<'percentage' | 'bytes'>('percentage');

  const topLangs = currentLanguages.slice(0, 10);
  const prevMap = new Map((previousLanguages || []).map((l) => [l.name, l]));

  const chartData = topLangs.map((lang) => {
    const prev = prevMap.get(lang.name);
    return {
      name: lang.name,
      current: metric === 'percentage' ? lang.percentage : Math.round(lang.bytes / 1024),
      previous: prev
        ? metric === 'percentage' ? prev.percentage : Math.round(prev.bytes / 1024)
        : 0,
      color: lang.color || getLanguageColor(lang.name),
      bytes: lang.bytes,
    };
  });

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-sm font-semibold text-foreground">
          Language Comparison {previousLanguages && previousLanguages.length > 0 ? '(Current vs Previous)' : '(Current Distribution)'}
        </div>
        <div className="flex items-center gap-2">
          {/* Metric toggle */}
          <div className="flex items-center bg-muted/50 p-1 rounded-xl border border-border/60 text-xs">
            <button
              onClick={() => setMetric('percentage')}
              className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                metric === 'percentage' ? 'bg-primary text-primary-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Share (%)
            </button>
            <button
              onClick={() => setMetric('bytes')}
              className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                metric === 'bytes' ? 'bg-primary text-primary-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Size (KB)
            </button>
          </div>

          {/* Orientation toggle */}
          <div className="flex items-center bg-muted/50 p-1 rounded-xl border border-border/60 text-xs">
            <button
              onClick={() => setOrientation('vertical')}
              className={`px-2 py-1 rounded-lg font-medium transition-all ${
                orientation === 'vertical' ? 'bg-primary text-primary-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Vertical
            </button>
            <button
              onClick={() => setOrientation('horizontal')}
              className={`px-2 py-1 rounded-lg font-medium transition-all ${
                orientation === 'horizontal' ? 'bg-primary text-primary-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Horizontal
            </button>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="h-[380px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          {orientation === 'vertical' ? (
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" opacity={0.6} />
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                angle={-25}
                textAnchor="end"
                interval={0}
                tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                unit={metric === 'percentage' ? '%' : 'KB'}
                tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
              />
              <RechartsTooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-popover text-popover-foreground p-3 rounded-2xl border border-border shadow-xl text-xs space-y-1">
                        <p className="font-bold flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: data.color }} />
                          {label}
                        </p>
                        <p className="font-medium text-foreground">
                          Current: {data.current}{metric === 'percentage' ? '%' : ' KB'} ({formatBytes(data.bytes)})
                        </p>
                        {previousLanguages && previousLanguages.length > 0 && (
                          <p className="text-muted-foreground">
                            Previous: {data.previous}{metric === 'percentage' ? '%' : ' KB'}
                          </p>
                        )}
                      </div>
                    );
                  }
                  return null;
                }}
              />
              {previousLanguages && previousLanguages.length > 0 && (
                <Bar dataKey="previous" name="Previous Scan" fill="var(--muted-foreground)" opacity={0.4} radius={[6, 6, 0, 0]} />
              )}
              <Bar dataKey="current" name="Current Scan" radius={[6, 6, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
              <Legend wrapperStyle={{ paddingTop: '10px', fontSize: '12px' }} />
            </BarChart>
          ) : (
            <BarChart data={chartData} layout="vertical" margin={{ top: 10, right: 20, left: 30, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--border)" opacity={0.6} />
              <XAxis
                type="number"
                axisLine={false}
                tickLine={false}
                unit={metric === 'percentage' ? '%' : 'KB'}
                tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
              />
              <YAxis
                type="category"
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
              />
              <RechartsTooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-popover text-popover-foreground p-3 rounded-2xl border border-border shadow-xl text-xs space-y-1">
                        <p className="font-bold flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: data.color }} />
                          {label}
                        </p>
                        <p className="font-medium text-foreground">
                          Current: {data.current}{metric === 'percentage' ? '%' : ' KB'}
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="current" name="Current Scan" radius={[0, 6, 6, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-h-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
