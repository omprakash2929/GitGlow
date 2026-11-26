'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, GitCommit, GitBranch, Shield, HardDrive, AlertCircle, ExternalLink, Globe } from 'lucide-react';
import type { RepoMetadata } from '@/lib/repository/types';

interface RepoOverviewProps {
  repository: RepoMetadata;
}

export default function RepoOverview({ repository }: RepoOverviewProps) {
  const details = [
    {
      label: 'Repository URL',
      value: repository.url,
      isLink: true,
      icon: Globe,
    },
    {
      label: 'Default Branch',
      value: repository.defaultBranch,
      isMono: true,
      icon: GitBranch,
    },
    {
      label: 'Created Date',
      value: new Date(repository.createdAt).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
      icon: Calendar,
    },
    {
      label: 'Last Updated',
      value: new Date(repository.lastUpdated).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
      icon: Calendar,
    },
    {
      label: 'Last Pushed',
      value: new Date(repository.lastPushed).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
      icon: GitCommit,
    },
    {
      label: 'Open Issues',
      value: `${repository.openIssues.toLocaleString()} issues`,
      icon: AlertCircle,
    },
    {
      label: 'Repository Size',
      value: `${(repository.size / 1024).toFixed(1)} MB`,
      icon: HardDrive,
    },
    {
      label: 'License',
      value: repository.license || 'Not specified',
      icon: Shield,
    },
  ];

  return (
    <Card className="bg-card text-card-foreground border-border rounded-3xl shadow-xs">
      <CardHeader className="pb-3">
        <CardTitle className="text-xl font-bold">Section 1: Repository Overview</CardTitle>
        <p className="text-xs text-muted-foreground">
          Core metadata and repository parameters fetched from GitHub
        </p>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {details.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="p-4 rounded-2xl bg-muted/30 border border-border/60 flex items-start gap-3"
              >
                <div className="p-2 rounded-xl bg-primary/10 text-primary shrink-0 mt-0.5">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs text-muted-foreground font-medium mb-1">{item.label}</div>
                  {item.isLink ? (
                    <a
                      href={item.value}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-primary font-medium hover:underline flex items-center gap-1 truncate"
                    >
                      <span className="truncate">{item.value.replace(/^https?:\/\//, '')}</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  ) : (
                    <div
                      className={`text-sm font-semibold text-foreground truncate ${
                        item.isMono ? 'font-mono' : ''
                      }`}
                    >
                      {item.value}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
