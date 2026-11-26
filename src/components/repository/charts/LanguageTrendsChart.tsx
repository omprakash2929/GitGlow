'use client';

import { useState, useMemo } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  ResponsiveContainer, Legend, Tooltip as RechartsTooltip,
} from 'recharts';
import type { HistoricalDataPoint, LanguageData } from '@/lib/repository/types';
import { getLanguageColor } from '@/lib/repository/lang-colors';

interface LanguageTrendsChartProps {
  history: HistoricalDataPoint[];
  currentLanguages: LanguageData[];
  selectedRange: '7d' | '30d' | '90d' | '6m' | '1y' | 'all';
  onRangeChange: (range: '7d' | '30d' | '90d' | '6m' | '1y' | 'all') => void;
  availableRanges: ('7d' | '30d' | '90d' | '6m' | '1y' | 'all')[];
}

export default function LanguageTrendsChart({
  history,
  currentLanguages,
  selectedRange,
  onRangeChange,
  availableRanges,
}: LanguageTrendsChartProps) {
  const [hiddenLangs, setHiddenLangs] = useState<Set<string>>(new Set());

  // Extract top languages to avoid visual clutter
  const topLangs = useMemo(() => {
    return currentLanguages.slice(0, 8).map((l) => l.name);
  }, [currentLanguages]);

  const toggleLanguage = (lang: string) => {
    setHiddenLangs((prev) => {
      const next = new Set(prev);
      if (next.has(lang)) next.delete(lang);
      else next.add(lang);
      return next;
    });
  };

  if (history.length < 2) {
    return (
      <div className="h-[360px] flex flex-col items-center justify-center text-center p-6 bg-muted/20 rounded-2xl border border-dashed border-border">
        <div className="text-3xl mb-2">📈</div>
        <h4 className="font-semibold text-foreground mb-1">Insufficient Historical Snapshots</h4>
        <p className="text-sm text-muted-foreground max-w-md">
          Language trends require at least 2 snapshot data points over time. Scan this repository again later or trigger a scan to build history.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filters toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-sm font-semibold text-foreground flex items-center gap-2">
          <span>Language Share Over Time</span>
          <span className="text-xs text-muted-foreground font-normal">
            (Click legend items to toggle languages)
          </span>
        </div>

        {/* Date-Range Selector */}
        <div className="flex items-center gap-1 bg-muted/50 p-1 rounded-xl border border-border/60">
          {(['7d', '30d', '90d', '6m', '1y', 'all'] as const).map((range) => {
            const isAvailable = availableRanges.includes(range);
            return (
              <button
                key={range}
                onClick={() => onRangeChange(range)}
                disabled={!isAvailable}
                className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-all ${
                  selectedRange === range
                    ? 'bg-primary text-primary-foreground shadow-xs'
                    : isAvailable
                    ? 'text-muted-foreground hover:text-foreground hover:bg-muted'
                    : 'text-muted-foreground/40 cursor-not-allowed'
                }`}
              >
                {range}
              </button>
            );
          })}
        </div>
      </div>

      {/* Chart */}
      <div className="h-[380px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={history} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
                  const point = payload[0]?.payload;
                  return (
                    <div className="bg-popover text-popover-foreground p-3 rounded-2xl border border-border shadow-xl text-xs space-y-1.5 min-w-[175px]">
                      <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-1">
                        <span className="font-bold">{label}</span>
                        {point?.isReconstructed ? (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-500 font-medium">
                            Git Tree
                          </span>
                        ) : (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-500 font-medium">
                            Live Scan
                          </span>
                        )}
                      </div>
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
            <Legend
              onClick={(e: any) => toggleLanguage(e.value)}
              wrapperStyle={{ cursor: 'pointer', paddingTop: '16px', fontSize: '12px' }}
            />
            {topLangs.map((lang) =>
              !hiddenLangs.has(lang) ? (
                <Line
                  key={lang}
                  type="monotone"
                  dataKey={lang}
                  stroke={getLanguageColor(lang)}
                  strokeWidth={2.5}
                  dot={{ r: 3, strokeWidth: 1 }}
                  activeDot={{ r: 6 }}
                />
              ) : null
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
