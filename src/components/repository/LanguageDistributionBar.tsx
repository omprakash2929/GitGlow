'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import type { LanguageData } from '@/lib/repository/types';

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

interface LanguageDistributionProps {
  languages: LanguageData[];
}

export default function LanguageDistribution({ languages }: LanguageDistributionProps) {
  if (languages.length === 0) {
    return (
      <Card className="bg-card text-card-foreground border-border rounded-3xl">
        <CardHeader>
          <CardTitle className="text-xl font-bold">Current Language Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-8">
            No programming languages detected in this repository.
          </p>
        </CardContent>
      </Card>
    );
  }

  const totalBytes = languages.reduce((s, l) => s + l.bytes, 0);

  return (
    <Card className="bg-card text-card-foreground border-border rounded-3xl shadow-xs">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <div>
          <CardTitle className="text-xl font-bold">Current Language Usage</CardTitle>
          <p className="text-xs text-muted-foreground mt-1">
            {languages.length} languages detected · {formatBytes(totalBytes)} total code
          </p>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Horizontal distribution bar */}
        <div
          className="w-full h-7 rounded-full overflow-hidden flex bg-muted/50 p-0.5 border border-border"
          role="img"
          aria-label="Language distribution bar"
        >
          {languages.map((lang) => (
            <Tooltip key={lang.name}>
              <TooltipTrigger>
                <div
                  className="h-full transition-all hover:opacity-85 hover:scale-y-110 cursor-pointer first:rounded-l-full last:rounded-r-full"
                  style={{
                    width: `${Math.max(lang.percentage, 0.4)}%`,
                    backgroundColor: lang.color,
                  }}
                />
              </TooltipTrigger>
              <TooltipContent className="bg-card text-card-foreground border-border shadow-md">
                <p className="font-semibold text-xs">{lang.name}</p>
                <p className="text-xs text-muted-foreground">
                  #{lang.rank} · {lang.percentage}% · {formatBytes(lang.bytes)}
                </p>
              </TooltipContent>
            </Tooltip>
          ))}
        </div>

        {/* Detailed Language Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {languages.map((lang) => (
            <div
              key={lang.name}
              className="flex items-center gap-3 p-3 rounded-2xl bg-muted/30 hover:bg-muted/50 border border-border/50 transition-colors"
            >
              <div
                className="w-3.5 h-3.5 rounded-full shrink-0 shadow-xs"
                style={{ backgroundColor: lang.color }}
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm truncate">{lang.name}</span>
                  <span className="text-[11px] px-1.5 py-0.2 rounded-md bg-muted text-muted-foreground font-mono">
                    #{lang.rank}
                  </span>
                </div>
                <div className="text-xs text-muted-foreground">{formatBytes(lang.bytes)}</div>
              </div>
              <div className="text-right">
                <div className="font-bold text-sm tabular-nums text-foreground">
                  {lang.percentage}%
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
