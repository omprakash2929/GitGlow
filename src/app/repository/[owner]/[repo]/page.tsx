'use client';

import { useEffect, useState, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, AlertTriangle, GitFork } from 'lucide-react';
import type { RepositoryAnalysis } from '@/lib/repository/types';

// Component imports
import RepoHeader from '@/components/repository/RepoHeader';
import OverviewCards from '@/components/repository/OverviewCards';
import RepoOverview from '@/components/repository/RepoOverview';
import LanguageDistribution from '@/components/repository/LanguageDistributionBar';
import LanguageRankingCards from '@/components/repository/LanguageRankingCards';
import GraphSection from '@/components/repository/GraphSection';
import DependencyGrowthChart from '@/components/repository/charts/DependencyGrowthChart';
import DependencyChangesChart from '@/components/repository/charts/DependencyChangesChart';
import DependencyDashboard from '@/components/repository/DependencyDashboard';
import DependencyTable from '@/components/repository/DependencyTable';
import EvolutionTimeline from '@/components/repository/EvolutionTimeline';
import TechInsights from '@/components/repository/TechInsights';
import TopContributors from '@/components/repository/TopContributors';

export default function RepositoryAnalysisPage() {
  const params = useParams();
  const owner = params.owner as string;
  const repo = params.repo as string;
  const router = useRouter();

  const [data, setData] = useState<RepositoryAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedRange, setSelectedRange] = useState<'7d' | '30d' | '90d' | '6m' | '1y' | 'all'>('all');

  const fetchAnalysis = async (force = false) => {
    try {
      if (force) setScanning(true);
      else setLoading(true);
      setError(null);

      const endpoint = force
        ? `/api/repositories/${owner}/${repo}/scan`
        : `/api/repositories/${owner}/${repo}`;

      const res = await fetch(endpoint, {
        method: force ? 'POST' : 'GET',
        headers: { 'Content-Type': 'application/json' },
        body: force ? JSON.stringify({ force: true }) : undefined,
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || `HTTP ${res.status}: Failed to fetch repository analysis`);
      }

      const json: RepositoryAnalysis = await res.json();
      setData(json);
    } catch (err: any) {
      setError(err.message || 'An error occurred while loading repository analytics.');
    } finally {
      setLoading(false);
      setScanning(false);
    }
  };

  useEffect(() => {
    if (owner && repo) {
      fetchAnalysis(false);
    }
  }, [owner, repo]);

  const filteredLanguageHistory = useMemo(() => {
    if (!data?.languageHistory) return [];
    if (selectedRange === 'all') return data.languageHistory;

    const daysMap: Record<string, number> = {
      '7d': 7,
      '30d': 30,
      '90d': 90,
      '6m': 180,
      '1y': 365,
    };
    const days = daysMap[selectedRange];
    if (!days) return data.languageHistory;

    const latestTs =
      data.languageHistory[data.languageHistory.length - 1]?.timestamp || Date.now();
    const cutoff = latestTs - days * 24 * 60 * 60 * 1000;
    const filtered = data.languageHistory.filter((pt) => pt.timestamp >= cutoff);
    return filtered.length >= 2 ? filtered : data.languageHistory;
  }, [data?.languageHistory, selectedRange]);

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-background flex flex-col items-center justify-center p-4 text-center">
        <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin mb-4" />
        <h3 className="text-lg font-bold text-foreground mb-1">Analyzing Repository</h3>
        <p className="text-sm text-muted-foreground animate-pulse">
          Fetching metadata, analyzing language bytes, and scanning dependency manifests...
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-background flex flex-col items-center justify-center p-6 text-center">
        <div className="p-4 rounded-3xl bg-destructive/10 text-destructive mb-4">
          <AlertTriangle className="w-12 h-12" />
        </div>
        <h2 className="text-2xl font-bold mb-2 text-foreground">Analysis Unavailable</h2>
        <p className="text-sm text-muted-foreground max-w-md mb-6 leading-relaxed">
          {error || 'Unable to load repository data.'}
        </p>
        <div className="flex gap-3">
          <Link
            href="/repository"
            className="px-5 py-2.5 bg-primary text-primary-foreground text-sm font-semibold rounded-xl hover:bg-primary/90 transition-colors"
          >
            Try Another Repository
          </Link>
          <button
            onClick={() => fetchAnalysis(true)}
            className="px-5 py-2.5 bg-muted border border-border text-foreground text-sm font-semibold rounded-xl hover:bg-accent transition-colors"
          >
            Retry Scan
          </button>
        </div>
      </div>
    );
  }

  const {
    repository,
    languages,
    languageRanking,
    languageHistory,
    dependencies,
    dependencyStats,
    dependencyHistory,
    snapshot,
    previousSnapshot,
    changes,
    evolutionEvents,
    techInsights,
    availableRanges,
  } = data;

  return (
    <div className="min-h-screen bg-background text-foreground pb-24 transition-colors">
      <div className="container mx-auto px-4 pt-6 space-y-8">
        {/* Back Link */}
        <div className="flex items-center justify-between">
          <Link
            href="/repository"
            className="inline-flex items-center text-xs sm:text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-1.5" />
            Back to Repository Search
          </Link>

          <span className="text-xs text-muted-foreground font-mono">
            {owner}/{repo}
          </span>
        </div>

        {/* Header */}
        <RepoHeader
          repository={repository}
          scannedAt={snapshot.scannedAt}
          onRescan={() => fetchAnalysis(true)}
          scanning={scanning}
          commitSha={snapshot.commitSha}
          isReconstructed={snapshot.isReconstructed}
        />

        {/* Overview Cards */}
        <OverviewCards
          totalLanguages={languages.length}
          totalDependencies={dependencies.length}
          stars={repository.stars}
          forks={repository.forks}
          scanStatus={snapshot.isReconstructed ? 'Reconstructed' : 'Verified Live'}
        />

        {/* Section 1: Repository Overview */}
        <section aria-label="Repository Overview" className="space-y-6">
          <RepoOverview repository={repository} />
          <TopContributors contributors={data.contributors || []} />
        </section>

        {/* Section 2: Language Analytics */}
        <section aria-label="Language Analytics" className="space-y-4">
          <div className="border-b border-border/60 pb-2">
            <h2 className="text-2xl font-bold tracking-tight text-foreground">
              Section 2: Language Analytics
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Code byte metrics, percentage distribution, and relative growth rankings
            </p>
          </div>

          <LanguageDistribution languages={languages} />

          <LanguageRankingCards
            ranking={languageRanking}
            hasHistoricalData={Boolean(previousSnapshot || languageHistory.length > 1)}
          />
        </section>

        {/* Section 3: Interactive Graph Analytics */}
        <section aria-label="Graph Analytics" className="space-y-4">
          <div className="border-b border-border/60 pb-2">
            <h2 className="text-2xl font-bold tracking-tight text-foreground">
              Section 3: Graph Analytics
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Explore Line, Area, Bar, and Donut charts tracking language composition and dependency evolution
            </p>
          </div>

          <GraphSection
            history={filteredLanguageHistory}
            currentLanguages={languages}
            previousLanguages={previousSnapshot?.languages}
            changes={changes?.languageChanges}
            selectedRange={selectedRange}
            onRangeChange={setSelectedRange}
            availableRanges={availableRanges}
            depGrowthComponent={<DependencyGrowthChart history={dependencyHistory} />}
            depChangesComponent={<DependencyChangesChart history={dependencyHistory} />}
          />
        </section>

        {/* Section 4: Dependency Analytics */}
        <section aria-label="Dependency Analytics" className="space-y-4">
          <div className="border-b border-border/60 pb-2">
            <h2 className="text-2xl font-bold tracking-tight text-foreground">
              Section 4: Dependency Analytics
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Verified package inventory across 7 package manager ecosystems
            </p>
          </div>

          <DependencyDashboard stats={dependencyStats} />
          <DependencyTable dependencies={dependencies} />
        </section>

        {/* Section 5: Repository Evolution & Insights */}
        <section aria-label="Repository Evolution" className="space-y-4">
          <div className="border-b border-border/60 pb-2">
            <h2 className="text-2xl font-bold tracking-tight text-foreground">
              Section 5: Repository Evolution
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Chronological milestones and data-backed technology insights
            </p>
          </div>

          <EvolutionTimeline events={evolutionEvents} />
          <TechInsights insights={techInsights} />
        </section>
      </div>
    </div>
  );
}
