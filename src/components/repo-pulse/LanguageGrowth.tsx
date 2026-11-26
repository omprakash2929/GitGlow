'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, TrendingDown, Sparkles, XCircle } from 'lucide-react';
import type { LanguageChange } from '@/lib/repo-pulse/types';

export default function LanguageGrowth({ changes }: { changes: LanguageChange[] }) {
  const meaningful = changes.filter(c => c.changeType !== 'unchanged');

  if (meaningful.length === 0) {
    return (
      <Card className="bg-card text-card-foreground border-border rounded-3xl">
        <CardHeader><CardTitle className="text-xl font-bold">Language Growth</CardTitle></CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-8">
            No significant language changes detected. Scan again later to track changes.
          </p>
        </CardContent>
      </Card>
    );
  }

  const icons = {
    growing: <TrendingUp className="w-4 h-4 text-green-500" />,
    declining: <TrendingDown className="w-4 h-4 text-red-500" />,
    new: <Sparkles className="w-4 h-4 text-blue-500" />,
    removed: <XCircle className="w-4 h-4 text-orange-500" />,
  };

  const bgColors = {
    growing: 'bg-green-500/10 border-green-500/20',
    declining: 'bg-red-500/10 border-red-500/20',
    new: 'bg-blue-500/10 border-blue-500/20',
    removed: 'bg-orange-500/10 border-orange-500/20',
  };

  return (
    <Card className="bg-card text-card-foreground border-border rounded-3xl">
      <CardHeader><CardTitle className="text-xl font-bold">Language Growth</CardTitle></CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {meaningful.map((change) => (
            <div key={change.language}
              className={`flex items-center gap-3 p-4 rounded-xl border ${bgColors[change.changeType as keyof typeof bgColors] || 'border-border'}`}
            >
              {icons[change.changeType as keyof typeof icons]}
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm">{change.language}</div>
                <div className="text-xs text-muted-foreground">
                  {change.changeType === 'growing' ? 'Growing' : change.changeType === 'declining' ? 'Declining' : change.changeType === 'new' ? 'New' : 'Removed'}
                  {change.changePoints != null && ` (${change.changePoints > 0 ? '+' : ''}${change.changePoints.toFixed(1)}pp)`}
                </div>
              </div>
              <div className="text-sm font-semibold tabular-nums">{change.newPercentage}%</div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
