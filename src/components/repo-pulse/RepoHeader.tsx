'use client';

import { motion } from 'framer-motion';
import { Star, GitFork, Clock, ExternalLink, RefreshCw, Code2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { RepoMetadata } from '@/lib/repo-pulse/types';

interface RepoHeaderProps {
  repository: RepoMetadata;
  scannedAt: string;
  onRescan: () => void;
  scanning: boolean;
}

export default function RepoHeader({ repository, scannedAt, onRescan, scanning }: RepoHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card text-card-foreground rounded-3xl p-6 sm:p-8 shadow-sm border border-border"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-2 flex-wrap">
            <div className="p-2 bg-primary/10 rounded-xl">
              <Code2 className="w-6 h-6 text-primary" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold truncate">
              <span className="text-muted-foreground font-normal">{repository.owner}/</span>
              {repository.name}
            </h1>
          </div>

          {repository.description && (
            <p className="text-muted-foreground mb-4 max-w-2xl">{repository.description}</p>
          )}

          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Star className="w-4 h-4 text-yellow-500" /> {repository.stars.toLocaleString()} stars
            </span>
            <span className="flex items-center gap-1.5">
              <GitFork className="w-4 h-4" /> {repository.forks.toLocaleString()} forks
            </span>
            {repository.primaryLanguage && (
              <span className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-full bg-primary" /> {repository.primaryLanguage}
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4" /> Updated {new Date(repository.lastUpdated).toLocaleDateString()}
            </span>
          </div>

          {repository.topics.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-4">
              {repository.topics.slice(0, 8).map(topic => (
                <Badge key={topic} variant="secondary" className="text-xs bg-primary/10 text-primary hover:bg-primary/20">
                  {topic}
                </Badge>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col items-end gap-3 shrink-0">
          <div className="flex gap-2">
            <a href={repository.url} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center px-4 py-2 bg-muted/50 border border-border rounded-xl text-sm font-medium hover:bg-muted transition-colors">
              <ExternalLink className="w-4 h-4 mr-2" /> View on GitHub
            </a>
            <button onClick={onRescan} disabled={scanning}
              className="inline-flex items-center px-4 py-2 bg-primary hover:bg-primary/90 disabled:bg-primary/50 text-primary-foreground rounded-xl text-sm font-medium transition-colors">
              <RefreshCw className={`w-4 h-4 mr-2 ${scanning ? 'animate-spin' : ''}`} />
              {scanning ? 'Scanning...' : 'Scan Now'}
            </button>
          </div>
          <p className="text-xs text-muted-foreground">Last scanned: {new Date(scannedAt).toLocaleString()}</p>
        </div>
      </div>
    </motion.div>
  );
}
