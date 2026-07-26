'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, Share2, MapPin, Link as LinkIcon, Building2, FolderGit2 as Github, AlertTriangle } from 'lucide-react';
import Link from 'next/link';

import { ThemeToggle } from '@/components/ThemeToggle';

// Sub-components
import ProfileHeader from '@/components/ProfileHeader';
import StatsOverview from '@/components/StatsOverview';
import LanguageCharts from '@/components/LanguageCharts';
import RepoHealthList from '@/components/RepoHealthList';
import ActivityHeatmap from '@/components/ActivityHeatmap';
import TopRepos from '@/components/TopRepos';

export default function ProfilePage() {
  const params = useParams();
  const username = params.username as string;
  const router = useRouter();

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username })
        });
        
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || 'Failed to analyze profile');
        }

        const json = await res.json();
        setData(json);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    if (username) {
      fetchData();
    }
  }, [username]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center transition-colors">
        <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin mb-4" />
        <p className="text-muted-foreground animate-pulse">Analyzing GitHub profile...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 text-center transition-colors">
        <AlertTriangle className="w-16 h-16 text-destructive mb-4" />
        <h2 className="text-2xl font-bold mb-2 text-foreground">Analysis Failed</h2>
        <p className="text-muted-foreground mb-6">{error}</p>
        <button onClick={() => router.push('/')} className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">
          Try Another Profile
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground pb-20 transition-colors">
      <div className="container mx-auto px-4 pt-8">
        <div className="flex items-center justify-between mb-8">
          <Link href="/" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Search
          </Link>
          <div className="flex items-center gap-4">
            <a
              href={`/api/card/${username}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-4 py-2 bg-card border border-border rounded-lg text-sm font-medium hover:bg-accent transition-colors"
            >
              <Share2 className="w-4 h-4 mr-2" />
              Dev Card
            </a>
            <ThemeToggle />
          </div>
        </div>

        <div className="space-y-8">
          <ProfileHeader profile={data.profile} summary={data.summary} orgs={data.orgs} />
          
          <StatsOverview stats={data.stats} contributions={data.contributions} profile={data.profile} />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <LanguageCharts languages={data.languages} trends={data.trends} />
            <ActivityHeatmap activity={data.commitActivity} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <TopRepos repos={data.repos} />
            </div>
            <div className="lg:col-span-1">
              <RepoHealthList repos={data.repos} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
