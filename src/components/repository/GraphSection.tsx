'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, Layers, BarChart2, PieChart as PieIcon, PackagePlus, GitCommit } from 'lucide-react';
import type { HistoricalDataPoint, LanguageData, LanguageChange } from '@/lib/repository/types';
import LanguageTrendsChart from './charts/LanguageTrendsChart';
import LanguageAreaChart from './charts/LanguageAreaChart';
import LanguageBarChart from './charts/LanguageBarChart';
import LanguageDonutChart from './charts/LanguageDonutChart';

export type GraphViewType = 'trends' | 'area' | 'bar' | 'donut' | 'depGrowth' | 'depChanges';

interface GraphSectionProps {
  history: HistoricalDataPoint[];
  currentLanguages: LanguageData[];
  previousLanguages?: LanguageData[] | null;
  changes?: LanguageChange[] | null;
  selectedRange: '7d' | '30d' | '90d' | '6m' | '1y' | 'all';
  onRangeChange: (range: '7d' | '30d' | '90d' | '6m' | '1y' | 'all') => void;
  availableRanges: ('7d' | '30d' | '90d' | '6m' | '1y' | 'all')[];
  depGrowthComponent?: React.ReactNode;
  depChangesComponent?: React.ReactNode;
}

export default function GraphSection({
  history,
  currentLanguages,
  previousLanguages,
  changes,
  selectedRange,
  onRangeChange,
  availableRanges,
  depGrowthComponent,
  depChangesComponent,
}: GraphSectionProps) {
  const [activeView, setActiveView] = useState<GraphViewType>('trends');

  const views: { id: GraphViewType; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'trends', label: 'Language Trends (Line)', icon: TrendingUp },
    { id: 'area', label: 'Composition (Area)', icon: Layers },
    { id: 'bar', label: 'Comparison (Bar)', icon: BarChart2 },
    { id: 'donut', label: 'Current Stack (Donut)', icon: PieIcon },
    { id: 'depGrowth', label: 'Dependency Growth', icon: PackagePlus },
    { id: 'depChanges', label: 'Dependency Changes', icon: GitCommit },
  ];

  return (
    <Card className="bg-card text-card-foreground border-border rounded-3xl shadow-xs">
      <CardHeader className="pb-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <CardTitle className="text-xl font-bold">Interactive Graph Analytics</CardTitle>
            <p className="text-xs text-muted-foreground mt-1">
              Switch between multiple specialized visualizations of repository evolution
            </p>
          </div>

          {/* View Switcher Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 bg-muted/40 p-1.5 rounded-2xl border border-border/60">
            {views.map((v) => {
              const Icon = v.icon;
              return (
                <button
                  key={v.id}
                  onClick={() => setActiveView(v.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    activeView === v.id
                      ? 'bg-primary text-primary-foreground shadow-xs'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{v.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {activeView === 'trends' && (
          <LanguageTrendsChart
            history={history}
            currentLanguages={currentLanguages}
            selectedRange={selectedRange}
            onRangeChange={onRangeChange}
            availableRanges={availableRanges}
          />
        )}
        {activeView === 'area' && (
          <LanguageAreaChart history={history} currentLanguages={currentLanguages} />
        )}
        {activeView === 'bar' && (
          <LanguageBarChart
            currentLanguages={currentLanguages}
            previousLanguages={previousLanguages}
            changes={changes}
          />
        )}
        {activeView === 'donut' && (
          <LanguageDonutChart languages={currentLanguages} />
        )}
        {activeView === 'depGrowth' && (
          depGrowthComponent || (
            <div className="h-[360px] flex items-center justify-center text-muted-foreground text-sm">
              Dependency growth history is loaded with snapshots.
            </div>
          )
        )}
        {activeView === 'depChanges' && (
          depChangesComponent || (
            <div className="h-[360px] flex items-center justify-center text-muted-foreground text-sm">
              Dependency changes history is loaded with snapshots.
            </div>
          )
        )}
      </CardContent>
    </Card>
  );
}
