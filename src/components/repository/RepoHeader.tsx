'use client';

import { motion } from 'framer-motion';
import { Star, GitFork, Eye, Clock, ExternalLink, RefreshCw, Shield, GitBranch, AlertCircle, CheckCircle2 } from 'lucide-react';
import type { RepoMetadata } from '@/lib/repository/types';

interface RepoHeaderProps {
  repository: RepoMetadata;
  scannedAt: string;
  onRescan: () => void;
  scanning: boolean;
  commitSha?: string;
  isReconstructed?: boolean;
}

export default function RepoHeader({
  repository,
  scannedAt,
  onRescan,
  scanning,
  commitSha,
  isReconstructed,
}: RepoHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card text-card-foreground rounded-3xl p-6 sm:p-8 shadow-xs border border-border"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex-1 min-w-0">
          {/* Owner / Name */}
          <div className="flex items-center gap-3 mb-2 flex-wrap">
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight truncate">
              <span className="text-muted-foreground font-normal">{repository.owner} / </span>
              <span className="text-foreground">{repository.name}</span>
            </h1>

            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20 uppercase tracking-wider">
              {repository.visibility}
            </span>

            {repository.isArchived && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-500 border border-amber-500/20">
                Archived
              </span>
            )}
          </div>

          {/* Description */}
          {repository.description && (
            <p className="text-sm sm:text-base text-muted-foreground mb-4 max-w-3xl leading-relaxed">
              {repository.description}
            </p>
          )}

          {/* Quick Metrics */}
          <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5 font-medium">
              <Star className="w-4 h-4 text-amber-500" />
              <strong className="text-foreground">{repository.stars.toLocaleString()}</strong> stars
            </span>
            <span className="flex items-center gap-1.5 font-medium">
              <GitFork className="w-4 h-4 text-primary" />
              <strong className="text-foreground">{repository.forks.toLocaleString()}</strong> forks
            </span>
            <span className="flex items-center gap-1.5 font-medium">
              <Eye className="w-4 h-4 text-blue-500" />
              <strong className="text-foreground">{repository.watchers.toLocaleString()}</strong> watchers
            </span>
            <span className="flex items-center gap-1.5 font-medium">
              <GitBranch className="w-4 h-4 text-muted-foreground" />
              <strong className="text-foreground font-mono">{repository.defaultBranch}</strong>
            </span>
            {repository.license && (
              <span className="flex items-center gap-1.5 font-medium">
                <Shield className="w-4 h-4 text-emerald-500" />
                <strong className="text-foreground">{repository.license}</strong>
              </span>
            )}
          </div>

          {/* Topics */}
          {repository.topics && repository.topics.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-4">
              {repository.topics.slice(0, 10).map((topic) => (
                <span
                  key={topic}
                  className="px-2.5 py-0.5 rounded-lg text-xs font-medium bg-muted/60 text-muted-foreground hover:text-foreground border border-border/60 transition-colors"
                >
                  #{topic}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Scan Actions */}
        <div className="flex flex-col sm:items-end gap-3 shrink-0">
          <div className="flex items-center gap-2">
            <a
              href={repository.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-4 py-2.5 bg-muted/40 hover:bg-muted text-foreground border border-border rounded-xl text-xs sm:text-sm font-semibold transition-colors"
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              GitHub
            </a>

            <button
              onClick={onRescan}
              disabled={scanning}
              className="inline-flex items-center px-5 py-2.5 bg-primary hover:bg-primary/90 disabled:bg-primary/50 text-primary-foreground rounded-xl text-xs sm:text-sm font-semibold transition-all shadow-xs"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${scanning ? 'animate-spin' : ''}`} />
              {scanning ? 'Scanning...' : 'Scan Now'}
            </button>
          </div>

          <div className="text-right space-y-1">
            <p className="text-xs text-muted-foreground flex items-center gap-1.5 justify-end">
              <Clock className="w-3.5 h-3.5" />
              <span>Scanned {new Date(scannedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </p>
            {commitSha && (
              <p className="text-[11px] font-mono text-muted-foreground/80 flex items-center gap-1 justify-end">
                <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                <span>commit: {commitSha.substring(0, 7)}</span>
                {isReconstructed && (
                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-500/10 text-amber-500 font-sans">
                    reconstructed
                  </span>
                )}
              </p>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
