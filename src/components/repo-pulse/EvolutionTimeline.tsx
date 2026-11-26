'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Code2, Package, Shield, Settings } from 'lucide-react';
import type { EvolutionEvent } from '@/lib/repo-pulse/types';

const EVENT_CONFIGS = {
  language: { icon: Code2, color: 'bg-blue-500', label: 'Language' },
  dependency: { icon: Package, color: 'bg-purple-500', label: 'Dependency' },
  security: { icon: Shield, color: 'bg-red-500', label: 'Security' },
  config: { icon: Settings, color: 'bg-amber-500', label: 'Config' },
};

type FilterType = 'all' | 'language' | 'dependency' | 'security' | 'config';

export default function EvolutionTimeline({ events }: { events: EvolutionEvent[] }) {
  const [filter, setFilter] = useState<FilterType>('all');

  const filters: { value: FilterType; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'language', label: 'Languages' },
    { value: 'dependency', label: 'Dependencies' },
    { value: 'security', label: 'Security' },
    { value: 'config', label: 'Config' },
  ];

  const filtered = filter === 'all' ? events : events.filter(e => e.type === filter);

  if (events.length === 0) {
    return (
      <Card className="bg-card text-card-foreground border-border rounded-3xl">
        <CardHeader><CardTitle className="text-xl font-bold">Evolution Timeline</CardTitle></CardHeader>
        <CardContent>
          <div className="text-center py-12 space-y-3">
            <div className="text-4xl">🕐</div>
            <p className="text-muted-foreground">
              No evolution events yet. Perform multiple scans over time to track repository changes.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card text-card-foreground border-border rounded-3xl">
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <CardTitle className="text-xl font-bold">Evolution Timeline</CardTitle>
          <div className="flex flex-wrap gap-1.5">
            {filters.map(f => (
              <button key={f.value} onClick={() => setFilter(f.value)}
                className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${
                  filter === f.value ? 'bg-primary text-primary-foreground' : 'bg-muted/50 text-muted-foreground hover:bg-muted'
                }`}>
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="relative space-y-0 max-h-[500px] overflow-y-auto pr-2">
          <div className="absolute left-[17px] top-0 bottom-0 w-0.5 bg-border" />
          {filtered.map((event) => {
            const config = EVENT_CONFIGS[event.type] || EVENT_CONFIGS.config;
            return (
              <div key={event.id} className="relative pl-12 pb-6 last:pb-0">
                <div className={`absolute left-2 top-1 w-[14px] h-[14px] rounded-full ${config.color} ring-4 ring-card`} />
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-sm">{event.title}</span>
                    <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-muted/50 text-muted-foreground">{config.label}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{event.description}</p>
                  <p className="text-xs text-muted-foreground/60">{new Date(event.date).toLocaleString()}</p>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
