'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Crown, Medal, TrendingUp, TrendingDown, Sparkles, AlertCircle } from 'lucide-react';
import type { LanguageRanking } from '@/lib/repository/types';
import { formatBytes } from './LanguageDistributionBar';

interface LanguageRankingCardsProps {
  ranking: LanguageRanking;
  hasHistoricalData?: boolean;
}

export default function LanguageRankingCards({ ranking, hasHistoricalData = true }: LanguageRankingCardsProps) {
  const { mostUsed, secondMostUsed, fastestGrowing, declining, newlyIntroduced } = ranking;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {/* 1. Most Used */}
      <Card className="bg-card text-card-foreground border-border rounded-3xl shadow-xs">
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2.5 rounded-2xl bg-amber-500/10 text-amber-500">
              <Crown className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Rank #1
            </span>
          </div>
          <div className="text-xs font-medium text-muted-foreground mb-1">Most Used</div>
          {mostUsed ? (
            <div>
              <div className="text-xl font-bold truncate flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: mostUsed.color }} />
                <span>{mostUsed.name}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {mostUsed.percentage}% · {formatBytes(mostUsed.bytes)}
              </p>
            </div>
          ) : (
            <div className="text-sm text-muted-foreground">None detected</div>
          )}
        </CardContent>
      </Card>

      {/* 2. Second Most Used */}
      <Card className="bg-card text-card-foreground border-border rounded-3xl shadow-xs">
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2.5 rounded-2xl bg-slate-500/10 text-slate-400">
              <Medal className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Rank #2
            </span>
          </div>
          <div className="text-xs font-medium text-muted-foreground mb-1">Second Most Used</div>
          {secondMostUsed ? (
            <div>
              <div className="text-xl font-bold truncate flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: secondMostUsed.color }} />
                <span>{secondMostUsed.name}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {secondMostUsed.percentage}% · {formatBytes(secondMostUsed.bytes)}
              </p>
            </div>
          ) : (
            <div className="text-sm text-muted-foreground">Single language</div>
          )}
        </CardContent>
      </Card>

      {/* 3. Fastest Growing */}
      <Card className="bg-card text-card-foreground border-border rounded-3xl shadow-xs">
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2.5 rounded-2xl bg-emerald-500/10 text-emerald-500">
              <TrendingUp className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Share Gain
            </span>
          </div>
          <div className="text-xs font-medium text-muted-foreground mb-1">Fastest Growing</div>
          {fastestGrowing ? (
            <div>
              <div className="text-xl font-bold truncate">{fastestGrowing.language}</div>
              <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1 font-medium">
                +{fastestGrowing.changePoints?.toFixed(1)}pp share
                {fastestGrowing.byteGrowth ? ` (+${formatBytes(fastestGrowing.byteGrowth)})` : ''}
              </p>
            </div>
          ) : (
            <div className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
              {hasHistoricalData ? 'Stable proportions' : 'Needs 2+ snapshots'}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 4. Declining */}
      <Card className="bg-card text-card-foreground border-border rounded-3xl shadow-xs">
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2.5 rounded-2xl bg-rose-500/10 text-rose-500">
              <TrendingDown className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400">
              Share Drop
            </span>
          </div>
          <div className="text-xs font-medium text-muted-foreground mb-1">Declining Language</div>
          {declining ? (
            <div>
              <div className="text-xl font-bold truncate">{declining.language}</div>
              <p className="text-xs text-rose-600 dark:text-rose-400 mt-1 font-medium">
                {declining.changePoints?.toFixed(1)}pp share
              </p>
            </div>
          ) : (
            <div className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
              {hasHistoricalData ? 'No significant drop' : 'Needs 2+ snapshots'}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 5. Newly Introduced */}
      <Card className="bg-card text-card-foreground border-border rounded-3xl shadow-xs">
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2.5 rounded-2xl bg-indigo-500/10 text-indigo-500">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Detected
            </span>
          </div>
          <div className="text-xs font-medium text-muted-foreground mb-1">Newly Introduced</div>
          {newlyIntroduced ? (
            <div>
              <div className="text-xl font-bold truncate">{newlyIntroduced.language}</div>
              <p className="text-xs text-indigo-600 dark:text-indigo-400 mt-1 font-medium">
                Started at {newlyIntroduced.newPercentage}%
              </p>
            </div>
          ) : (
            <div className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
              No new languages
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
