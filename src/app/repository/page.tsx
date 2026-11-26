'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Search, GitFork, Clock, ArrowRight, BarChart3, PackageCheck, History, ShieldAlert } from 'lucide-react';
import { motion } from 'framer-motion';

export function parseRepoInput(input: string): { owner: string; repo: string } | null {
  const clean = input.trim();
  if (!clean) return null;

  try {
    if (clean.includes('github.com')) {
      const url = new URL(clean.startsWith('http') ? clean : `https://${clean}`);
      const parts = url.pathname.split('/').filter(Boolean);
      if (parts.length >= 2) {
        return {
          owner: parts[0],
          repo: parts[1].replace(/\.git$/, ''),
        };
      }
    }
  } catch {}

  const match = clean.match(/^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/);
  if (match) {
    return { owner: match[1], repo: match[2].replace(/\.git$/, '') };
  }

  return null;
}

const SAMPLE_REPOS = [
  { owner: 'facebook', repo: 'react', name: 'facebook/react', desc: 'The library for web and native user interfaces' },
  { owner: 'vercel', repo: 'next.js', name: 'vercel/next.js', desc: 'The React Framework for the Web' },
  { owner: 'tailwindlabs', repo: 'tailwindcss', name: 'tailwindlabs/tailwindcss', desc: 'A utility-first CSS framework' },
  { owner: 'golang', repo: 'go', name: 'golang/go', desc: 'The Go programming language' },
];

export default function RepositorySearchPage() {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recentRepos, setRecentRepos] = useState<{ owner: string; repo: string }[]>([]);
  const router = useRouter();

  useEffect(() => {
    try {
      const saved = localStorage.getItem('gitglow-recent-repos');
      if (saved) {
        setRecentRepos(JSON.parse(saved));
      }
    } catch {}
  }, []);

  const handleAnalyze = (e?: React.FormEvent, directRepo?: { owner: string; repo: string }) => {
    if (e) e.preventDefault();
    setError(null);

    const target = directRepo || parseRepoInput(input);
    if (!target) {
      setError('Please enter a valid GitHub repository URL (e.g., https://github.com/facebook/react) or owner/repo.');
      return;
    }

    setLoading(true);

    try {
      const nextRecent = [
        target,
        ...recentRepos.filter(r => !(r.owner.toLowerCase() === target.owner.toLowerCase() && r.repo.toLowerCase() === target.repo.toLowerCase())),
      ].slice(0, 6);

      setRecentRepos(nextRecent);
      localStorage.setItem('gitglow-recent-repos', JSON.stringify(nextRecent));
    } catch {}

    router.push(`/repository/${target.owner}/${target.repo}`);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background text-foreground selection:bg-primary/30 transition-colors pb-20">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background -z-10 pointer-events-none" />

      <main className="container mx-auto px-4 py-16 flex flex-col items-center justify-center min-h-[75vh]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="text-center max-w-3xl w-full"
        >
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-primary/10 border border-primary/20 rounded-full mb-6 text-primary text-xs font-semibold uppercase tracking-wider">
            <GitFork className="w-3.5 h-3.5" />
            Standalone Repository Evolution & Dependency Analyzer
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight mb-4 bg-clip-text text-transparent bg-gradient-to-r from-primary via-primary/80 to-foreground">
            Repository Analyzer
          </h1>

          <p className="text-base sm:text-lg text-muted-foreground mb-8 max-w-2xl mx-auto leading-relaxed">
            Paste any public GitHub repository to examine programming language evolution over time, package dependencies, snapshot deltas, and tech stack timelines.
          </p>

          {/* Search Form */}
          <form onSubmit={handleAnalyze} className="relative max-w-2xl mx-auto group mb-4">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
            </div>
            <input
              type="text"
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Paste GitHub repository URL (e.g. https://github.com/facebook/react)..."
              className="block w-full pl-12 pr-32 py-4 text-base sm:text-lg bg-card text-card-foreground border-2 border-border rounded-2xl focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all outline-none shadow-sm placeholder:text-muted-foreground"
              disabled={loading}
              autoFocus
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="absolute inset-y-2 right-2 px-6 bg-primary hover:bg-primary/90 disabled:bg-primary/50 text-primary-foreground font-medium rounded-xl transition-colors flex items-center gap-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
              ) : (
                <>
                  <span>Analyze</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3 bg-destructive/10 border border-destructive/20 text-destructive text-sm rounded-xl max-w-2xl mx-auto flex items-center justify-center gap-2 mb-6"
            >
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}

          {/* Quick Samples */}
          <div className="mt-4 flex flex-wrap justify-center items-center gap-2">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mr-1">
              Try sample:
            </span>
            {SAMPLE_REPOS.map((sample) => (
              <button
                key={sample.name}
                type="button"
                onClick={() => handleAnalyze(undefined, { owner: sample.owner, repo: sample.repo })}
                className="px-3 py-1 text-xs bg-card border border-border rounded-full hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all text-muted-foreground font-medium"
              >
                {sample.name}
              </button>
            ))}
          </div>

          {/* Recent Searches */}
          {recentRepos.length > 0 && (
            <div className="mt-6 flex flex-wrap justify-center items-center gap-2">
              <span className="text-xs text-muted-foreground flex items-center mr-1">
                <Clock className="w-3.5 h-3.5 mr-1" /> Recent scans:
              </span>
              {recentRepos.map((repo) => (
                <button
                  key={`${repo.owner}/${repo.repo}`}
                  type="button"
                  onClick={() => handleAnalyze(undefined, repo)}
                  className="px-3 py-1 text-xs bg-muted/40 border border-border/80 rounded-full hover:bg-accent hover:text-foreground transition-all text-muted-foreground font-mono"
                >
                  {repo.owner}/{repo.repo}
                </button>
              ))}
            </div>
          )}

          {/* Feature Highlight Cards */}
          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            <div className="p-6 rounded-2xl bg-card/80 backdrop-blur-sm border border-border">
              <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                <BarChart3 className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Language Evolution</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Explore Line, Stacked Area, Bar, and Donut charts tracking language composition, growth, and shifts across commit history.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-card/80 backdrop-blur-sm border border-border">
              <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                <PackageCheck className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Multi-Ecosystem Dependencies</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Deep manifest and lockfile parsing across npm, PyPI, Go modules, Cargo, Maven/Gradle, Composer, and RubyGems.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-card/80 backdrop-blur-sm border border-border">
              <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                <History className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Historical Snapshots</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Persistent snapshots comparing code changes, package additions, upgrades, removals, and technology milestones.
              </p>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
