'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Code2, Package, Shield, Settings, History } from 'lucide-react';
import type { EvolutionEvent } from '@/lib/repository/types';

interface EvolutionTimelineProps {
  events: EvolutionEvent[];
}

const EVENT_STYLES: Record<
  string,
  { icon: React.ComponentType<{ className?: string }>; color: string; badge: string }
> = {
  language: {
    icon: Code2,
    color: 'bg-blue-500 ring-blue-500/20',
    badge: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  },
  dependency: {
    icon: Package,
    color: 'bg-purple-500 ring-purple-500/20',
    badge: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
  },
  security: {
    icon: Shield,
    color: 'bg-rose-500 ring-rose-500/20',
    badge: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
  },
  config: {
    icon: Settings,
    color: 'bg-amber-500 ring-amber-500/20',
    badge: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  },
};

type FilterType = 'all' | 'language' | 'dependency' | 'security' | 'config';

export default function EvolutionTimeline({ events }: EvolutionTimelineProps) {
  const [filter, setFilter] = useState<FilterType>('all');

  const filtered = filter === 'all' ? events : events.filter((e) => e.type === filter);

  if (events.length === 0) {
    return (
      <Card className="bg-card text-card-foreground border-border rounded-3xl shadow-xs">
        <CardHeader>
          <CardTitle className="text-xl font-bold flex items-center gap-2">
            <History className="w-5 h-5 text-primary" /> Repository Evolution Timeline
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12 space-y-2">
            <div className="text-3xl">⏳</div>
            <p className="text-sm font-medium text-foreground">
              Evolution timeline will populate as multiple snapshots are recorded over time.
            </p>
            <p className="text-xs text-muted-foreground max-w-md mx-auto">
              Scan this repository periodically to automatically detect package additions, version upgrades, and language distribution shifts.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card text-card-foreground border-border rounded-3xl shadow-xs">
      <CardHeader className="pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <CardTitle className="text-xl font-bold flex items-center gap-2">
              <History className="w-5 h-5 text-primary" /> Technology Evolution Timeline
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-1">
              Chronological ledger of detected language shifts and dependency modifications
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(['all', 'language', 'dependency', 'security'] as FilterType[]).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1 text-xs font-semibold rounded-full capitalize transition-colors ${
                  filter === f
                    ? 'bg-primary text-primary-foreground shadow-xs'
                    : 'bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="relative pl-6 space-y-6 max-h-[500px] overflow-y-auto pr-3">
          {/* Vertical line */}
          <div className="absolute left-[13px] top-2 bottom-2 w-0.5 bg-border" />

          {filtered.map((evt) => {
            const style = EVENT_STYLES[evt.type] || EVENT_STYLES.config;
            const Icon = style.icon;
            return (
              <div key={evt.id} className="relative pl-6 group">
                {/* Dot */}
                <div
                  className={`absolute -left-[18px] top-1 w-3.5 h-3.5 rounded-full ${style.color} ring-4 ring-card`}
                />

                <div className="p-4 rounded-2xl bg-muted/30 border border-border/60 hover:bg-muted/50 transition-colors space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-foreground">{evt.title}</span>
                      <span className={`px-2 py-0.5 rounded-md text-[11px] font-semibold uppercase font-mono ${style.badge}`}>
                        {evt.type}
                      </span>
                    </div>
                    <span className="text-xs text-muted-foreground font-mono">
                      {new Date(evt.date).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    {evt.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
