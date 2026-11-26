'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import type { LanguageData } from '@/lib/repo-pulse/types';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function LanguageDistribution({ languages }: { languages: LanguageData[] }) {
  if (languages.length === 0) {
    return (
      <Card className="bg-card text-card-foreground border-border rounded-3xl">
        <CardHeader><CardTitle className="text-xl font-bold">Language Distribution</CardTitle></CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-8">No language data detected for this repository.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card text-card-foreground border-border rounded-3xl">
      <CardHeader><CardTitle className="text-xl font-bold">Language Distribution</CardTitle></CardHeader>
      <CardContent className="space-y-6">
        {/* Horizontal distribution bar */}
        <div className="w-full h-6 rounded-full overflow-hidden flex" role="img" aria-label="Language distribution bar">
          {languages.map((lang) => (
            <Tooltip key={lang.name}>
              <TooltipTrigger>
                <div
                  className="h-full transition-all hover:opacity-80 cursor-pointer first:rounded-l-full last:rounded-r-full"
                  style={{ width: `${Math.max(lang.percentage, 0.5)}%`, backgroundColor: lang.color }}
                />
              </TooltipTrigger>
              <TooltipContent className="bg-card text-card-foreground border-border shadow-md">
                <p className="font-semibold">{lang.name}</p>
                <p className="text-xs text-muted-foreground">{lang.percentage}% · {formatBytes(lang.bytes)}</p>
              </TooltipContent>
            </Tooltip>
          ))}
        </div>

        {/* Language list */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {languages.map((lang) => (
            <div key={lang.name} className="flex items-center gap-3 p-3 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors">
              <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: lang.color }} />
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm truncate">{lang.name}</div>
                <div className="text-xs text-muted-foreground">{formatBytes(lang.bytes)}</div>
              </div>
              <div className="font-semibold text-sm tabular-nums">{lang.percentage}%</div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
