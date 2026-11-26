'use client';

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, ExternalLink, GitCommit, UserCheck } from 'lucide-react';
import type { RepoContributor } from '@/lib/repository/types';

interface TopContributorsProps {
  contributors: RepoContributor[];
}

export default function TopContributors({ contributors }: TopContributorsProps) {
  if (!contributors || contributors.length === 0) {
    return (
      <Card className="bg-card text-card-foreground border-border rounded-3xl shadow-xs">
        <CardHeader>
          <CardTitle className="text-xl font-bold flex items-center gap-2">
            <Users className="w-5 h-5 text-primary" /> Top 15 Contributors
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-8">
            Contributor statistics are unavailable for this repository.
          </p>
        </CardContent>
      </Card>
    );
  }

  const maxContributions = Math.max(...contributors.map((c) => c.contributions), 1);
  const totalTopContributions = contributors.reduce((sum, c) => sum + c.contributions, 0);

  return (
    <Card className="bg-card text-card-foreground border-border rounded-3xl shadow-xs">
      <CardHeader className="pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <CardTitle className="text-xl font-bold flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" /> Top {contributors.length} Contributors
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-1">
              Most active contributors by commit count ({totalTopContributions.toLocaleString()} total commits across top {contributors.length})
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {contributors.map((contributor) => {
            const barPct = Math.max(4, Math.round((contributor.contributions / maxContributions) * 100));
            const sharePct =
              totalTopContributions > 0
                ? ((contributor.contributions / totalTopContributions) * 100).toFixed(1)
                : '0';
            const isTop3 = contributor.rank <= 3;

            return (
              <div
                key={contributor.login}
                className="p-4 rounded-2xl bg-muted/30 hover:bg-muted/50 border border-border/60 transition-colors flex flex-col gap-3"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 ${
                      contributor.rank === 1
                        ? 'bg-amber-500/20 text-amber-500 border border-amber-500/30'
                        : contributor.rank === 2
                        ? 'bg-slate-400/20 text-slate-400 border border-slate-400/30'
                        : contributor.rank === 3
                        ? 'bg-orange-500/20 text-orange-500 border border-orange-500/30'
                        : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    #{contributor.rank}
                  </div>

                  {contributor.avatarUrl ? (
                    <img
                      src={contributor.avatarUrl}
                      alt={contributor.login}
                      className="w-10 h-10 rounded-full border border-border shrink-0 object-cover"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm shrink-0">
                      {contributor.login.slice(0, 2).toUpperCase()}
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-sm text-foreground truncate">
                        @{contributor.login}
                      </span>
                      {contributor.type === 'Bot' && (
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-muted text-muted-foreground font-mono">
                          bot
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                      <GitCommit className="w-3.5 h-3.5 text-primary/80" />
                      <span className="font-semibold text-foreground/90">
                        {contributor.contributions.toLocaleString()}
                      </span>
                      <span>commits ({sharePct}%)</span>
                    </div>
                  </div>
                </div>

                {/* Relative contribution bar */}
                <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      isTop3 ? 'bg-primary' : 'bg-primary/60'
                    }`}
                    style={{ width: `${barPct}%` }}
                  />
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between pt-1 border-t border-border/40 text-xs">
                  {contributor.type !== 'Bot' ? (
                    <Link
                      href={`/profile/${contributor.login}`}
                      className="inline-flex items-center gap-1 text-primary hover:underline font-medium"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      Analyze Profile
                    </Link>
                  ) : (
                    <span className="text-muted-foreground text-[11px]">Automated account</span>
                  )}

                  <a
                    href={contributor.profileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <span>GitHub</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
