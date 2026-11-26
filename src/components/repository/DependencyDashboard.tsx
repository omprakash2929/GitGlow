'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Package, Layers, PlusCircle, MinusCircle, ArrowUpDown, ShieldCheck } from 'lucide-react';
import type { DependencyStats } from '@/lib/repository/types';

interface DependencyDashboardProps {
  stats: DependencyStats;
}

const ECO_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#ef4444'];

export default function DependencyDashboard({ stats }: DependencyDashboardProps) {
  if (stats.total === 0) {
    return (
      <Card className="bg-card text-card-foreground border-border rounded-3xl shadow-xs">
        <CardHeader>
          <CardTitle className="text-xl font-bold flex items-center gap-2">
            <Package className="w-5 h-5 text-primary" /> Dependency Analytics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-10 text-muted-foreground text-sm">
            No package manifests (package.json, requirements.txt, go.mod, Cargo.toml, etc.) detected in this repository.
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="p-4 rounded-2xl bg-card border border-border shadow-xs">
          <div className="text-xs text-muted-foreground font-medium mb-1 flex items-center gap-1.5">
            <Package className="w-3.5 h-3.5 text-primary" /> Total
          </div>
          <div className="text-2xl font-bold text-foreground">{stats.total}</div>
        </div>

        <div className="p-4 rounded-2xl bg-card border border-border shadow-xs">
          <div className="text-xs text-muted-foreground font-medium mb-1 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-blue-500" /> Direct
          </div>
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stats.direct}</div>
        </div>

        <div className="p-4 rounded-2xl bg-card border border-border shadow-xs">
          <div className="text-xs text-muted-foreground font-medium mb-1 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-teal-500" /> Transitive
          </div>
          <div className="text-2xl font-bold text-teal-600 dark:text-teal-400">{stats.transitive}</div>
        </div>

        <div className="p-4 rounded-2xl bg-card border border-border shadow-xs">
          <div className="text-xs text-muted-foreground font-medium mb-1 flex items-center gap-1.5">
            <PlusCircle className="w-3.5 h-3.5 text-emerald-500" /> Added
          </div>
          <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {stats.addedCount ?? 0}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-card border border-border shadow-xs">
          <div className="text-xs text-muted-foreground font-medium mb-1 flex items-center gap-1.5">
            <MinusCircle className="w-3.5 h-3.5 text-rose-500" /> Removed
          </div>
          <div className="text-2xl font-bold text-rose-600 dark:text-rose-400">
            {stats.removedCount ?? 0}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-card border border-border shadow-xs">
          <div className="text-xs text-muted-foreground font-medium mb-1 flex items-center gap-1.5">
            <ArrowUpDown className="w-3.5 h-3.5 text-amber-500" /> Updated
          </div>
          <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">
            {stats.updatedCount ?? 0}
          </div>
        </div>
      </div>

      {/* Ecosystem breakdown card */}
      <Card className="bg-card text-card-foreground border-border rounded-3xl shadow-xs">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-primary" /> Supported Ecosystems
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {stats.ecosystems.map((eco, i) => {
              const pct = Math.round((eco.count / stats.total) * 100);
              const color = ECO_COLORS[i % ECO_COLORS.length];
              return (
                <div key={eco.name} className="p-3 rounded-2xl bg-muted/30 border border-border/60 space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="uppercase tracking-wider font-mono">{eco.name}</span>
                    <span>
                      {eco.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
