'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Search, FolderGit2 as Github, Activity, Star, Users, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ThemeToggle } from '@/components/ThemeToggle';

export default function Home() {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const router = useRouter();

  useEffect(() => {
    const saved = localStorage.getItem('github-recent-searches');
    if (saved) {
      try {
        setRecentSearches(JSON.parse(saved));
      } catch (e) {}
    }
  }, []);

  const handleAnalyze = (e: React.FormEvent, searchUsername?: string) => {
    if (e) e.preventDefault();
    
    let username = searchUsername || input.trim();
    if (!username) return;
    
    setLoading(true);
    try {
      if (username.includes('github.com')) {
        const url = new URL(username.startsWith('http') ? username : `https://${username}`);
        username = url.pathname.split('/').filter(Boolean)[0];
      }
    } catch (e) {}

    // Save to history
    const newHistory = [username, ...recentSearches.filter(u => u !== username)].slice(0, 5);
    setRecentSearches(newHistory);
    localStorage.setItem('github-recent-searches', JSON.stringify(newHistory));

    router.push(`/profile/${username}`);
  };

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/30 transition-colors">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-500/10 via-background to-background -z-10" />
      
      <div className="absolute top-4 right-4 z-10">
        <ThemeToggle />
      </div>

      <main className="container mx-auto px-4 py-24 flex flex-col items-center justify-center min-h-[80vh]">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-3xl"
        >
          <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-full mb-8">
            <Github className="w-8 h-8 text-primary" />
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-r from-primary to-primary/60">
            GitHub Profile Analyzer
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Discover rich insights, activity trends, and repository health scores for any GitHub developer in seconds. No login required.
          </p>

          <div className="flex flex-wrap justify-center gap-3 mb-10">
            <Link href="/compare" className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary font-medium rounded-full hover:bg-primary/20 transition-colors">
              <Users className="w-4 h-4" />
              Compare Two Profiles
            </Link>
            <Link href="/repository" className="inline-flex items-center gap-2 px-4 py-2 bg-primary/15 text-primary font-semibold rounded-full hover:bg-primary/25 transition-colors border border-primary/20">
              <Github className="w-4 h-4" />
              Repository Analyzer
            </Link>
          </div>

          <form onSubmit={handleAnalyze} className="relative max-w-xl mx-auto group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
            </div>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Username or GitHub URL..."
              className="block w-full pl-12 pr-32 py-4 text-lg bg-card text-card-foreground border-2 border-border rounded-2xl focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all outline-none shadow-sm placeholder:text-muted-foreground"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="absolute inset-y-2 right-2 px-6 bg-primary hover:bg-primary/90 disabled:bg-primary/50 text-primary-foreground font-medium rounded-xl transition-colors flex items-center gap-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                'Analyze'
              )}
            </button>
          </form>

          {recentSearches.length > 0 && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }}
              className="mt-6 flex flex-wrap justify-center items-center gap-2"
            >
              <span className="text-sm text-muted-foreground flex items-center mr-2">
                <Clock className="w-4 h-4 mr-1" /> Recent:
              </span>
              {recentSearches.map(username => (
                <button
                  key={username}
                  onClick={(e) => handleAnalyze(e, username)}
                  className="px-3 py-1 text-sm bg-card border border-border rounded-full hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all text-muted-foreground"
                >
                  @{username}
                </button>
              ))}
            </motion.div>
          )}

          <div className="mt-20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
            <FeatureCard 
              icon={<Activity />}
              title="Activity Heatmap"
              desc="Visualize commit patterns and discover if they are an early bird or a night owl."
            />
            <FeatureCard 
              icon={<Star />}
              title="Repository Health"
              desc="Score projects based on best practices, activity, and community engagement."
            />
            <Link href="/compare" className="block group">
              <FeatureCard 
                icon={<Users />}
                title="Compare Profiles"
                desc="Put two developers side-by-side to compare stats and tech stacks."
                isHoverable
              />
            </Link>
            <Link href="/repository" className="block group">
              <FeatureCard 
                icon={<Github />}
                title="Repository Analyzer"
                desc="Track language evolution over time, dependency deltas, and tech history."
                isHoverable
              />
            </Link>
          </div>
        </motion.div>
      </main>
    </div>
  );
}

function FeatureCard({ icon, title, desc, isHoverable }: { icon: React.ReactNode, title: string, desc: string, isHoverable?: boolean }) {
  return (
    <div className={`p-6 rounded-2xl bg-card/80 backdrop-blur-sm border border-border h-full transition-colors ${isHoverable ? 'group-hover:border-primary/50 group-hover:bg-primary/5' : ''}`}>
      <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className={`text-lg font-semibold mb-2 transition-colors ${isHoverable ? 'group-hover:text-primary' : ''}`}>{title}</h3>
      <p className="text-muted-foreground text-sm leading-relaxed">{desc}</p>
    </div>
  );
}
