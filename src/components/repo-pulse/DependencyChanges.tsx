'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PlusCircle, MinusCircle, ArrowUpCircle, ArrowDownCircle } from 'lucide-react';
import type { DependencyChange } from '@/lib/repo-pulse/types';

export default function DependencyChanges({ changes }: { changes: DependencyChange[] }) {
  const meaningful = changes.filter(c => c.changeType !== 'unchanged');

  if (meaningful.length === 0) {
    return (
      <Card className="bg-card text-card-foreground border-border rounded-3xl">
        <CardHeader><CardTitle className="text-xl font-bold">Dependency Changes</CardTitle></CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-8">
            No dependency changes detected. Scan again later to track changes over time.
          </p>
        </CardContent>
      </Card>
    );
  }

  const icons = {
    added: <PlusCircle className="w-4 h-4 text-green-500" />,
    removed: <MinusCircle className="w-4 h-4 text-red-500" />,
    upgraded: <ArrowUpCircle className="w-4 h-4 text-blue-500" />,
    downgraded: <ArrowDownCircle className="w-4 h-4 text-orange-500" />,
  };

  const bgColors = {
    added: 'border-l-green-500 bg-green-500/5',
    removed: 'border-l-red-500 bg-red-500/5',
    upgraded: 'border-l-blue-500 bg-blue-500/5',
    downgraded: 'border-l-orange-500 bg-orange-500/5',
  };

  return (
    <Card className="bg-card text-card-foreground border-border rounded-3xl">
      <CardHeader><CardTitle className="text-xl font-bold">Dependency Changes ({meaningful.length})</CardTitle></CardHeader>
      <CardContent>
        <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
          {meaningful.map((change, i) => (
            <div key={`${change.ecosystem}-${change.name}-${i}`}
              className={`flex items-center gap-3 p-3 rounded-xl border-l-4 ${bgColors[change.changeType as keyof typeof bgColors] || ''}`}>
              {icons[change.changeType as keyof typeof icons]}
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm">{change.name}</div>
                <div className="text-xs text-muted-foreground">{change.ecosystem}</div>
              </div>
              <div className="text-xs text-muted-foreground font-mono text-right">
                {change.changeType === 'added' && <span className="text-green-600 dark:text-green-400">{change.newVersion}</span>}
                {change.changeType === 'removed' && <span className="text-red-600 dark:text-red-400 line-through">{change.oldVersion}</span>}
                {(change.changeType === 'upgraded' || change.changeType === 'downgraded') && (
                  <span>
                    <span className="text-muted-foreground line-through">{change.oldVersion}</span>
                    {' → '}
                    <span className="text-foreground">{change.newVersion}</span>
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
