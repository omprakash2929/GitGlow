'use client';

import { useState } from 'react';
import { ArrowLeft, Users, CheckCircle2, XCircle } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Legend, Tooltip as RechartsTooltip } from 'recharts';
import { ThemeToggle } from '@/components/ThemeToggle';

export default function ComparePage() {
  const [user1, setUser1] = useState('');
  const [user2, setUser2] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');

  const handleCompare = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user1.trim() || !user2.trim()) return;
    
    setLoading(true);
    setError('');
    
    try {
      const res = await fetch('/api/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user1: user1.trim(), user2: user2.trim() })
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      setResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const renderComparisonRow = (label: string, val1: any, val2: any, isHigherBetter: boolean = true) => {
    let winner = 0; // 0 tie, 1 user1, 2 user2
    if (typeof val1 === 'number' && typeof val2 === 'number') {
      if (val1 > val2) winner = isHigherBetter ? 1 : 2;
      else if (val2 > val1) winner = isHigherBetter ? 2 : 1;
    }

    return (
      <div className="grid grid-cols-3 gap-4 py-4 border-b border-slate-100 dark:border-slate-800 items-center text-center">
        <div className={`font-semibold text-lg flex items-center justify-center gap-2 ${winner === 1 ? 'text-green-600 dark:text-green-400' : ''}`}>
          {val1} {winner === 1 && <CheckCircle2 className="w-4 h-4" />}
        </div>
        <div className="text-sm font-medium text-slate-500 uppercase tracking-wider">{label}</div>
        <div className={`font-semibold text-lg flex items-center justify-center gap-2 ${winner === 2 ? 'text-green-600 dark:text-green-400' : ''}`}>
          {val2} {winner === 2 && <CheckCircle2 className="w-4 h-4" />}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-20 transition-colors">
      <div className="absolute top-4 right-4 z-10">
        <ThemeToggle />
      </div>
      <div className="container mx-auto px-4 pt-8 max-w-4xl">
        <Link href="/" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground transition-colors mb-8">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Search
        </Link>
        
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-full mb-4">
            <Users className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight mb-4">Compare Profiles</h1>
          <p className="text-lg text-muted-foreground">Put two developers head-to-head.</p>
        </div>

        <form onSubmit={handleCompare} className="flex flex-col md:flex-row gap-4 mb-12">
          <input
            type="text"
            value={user1}
            onChange={(e) => setUser1(e.target.value)}
            placeholder="Username 1..."
            className="flex-1 px-4 py-3 text-lg bg-card text-card-foreground border-2 border-border rounded-xl focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all outline-none"
          />
          <div className="flex items-center justify-center font-bold text-muted-foreground px-2">VS</div>
          <input
            type="text"
            value={user2}
            onChange={(e) => setUser2(e.target.value)}
            placeholder="Username 2..."
            className="flex-1 px-4 py-3 text-lg bg-card text-card-foreground border-2 border-border rounded-xl focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all outline-none"
          />
          <button
            type="submit"
            disabled={loading || !user1 || !user2}
            className="px-8 py-3 bg-primary hover:bg-primary/90 disabled:bg-primary/50 text-primary-foreground font-medium rounded-xl transition-colors flex items-center justify-center min-w-[120px]"
          >
            {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Compare'}
          </button>
        </form>

        {error && (
          <div className="p-4 bg-red-100 text-red-700 rounded-xl mb-8 text-center">
            {error}
          </div>
        )}

        {result && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 p-8"
          >
            <div className="grid grid-cols-3 gap-4 mb-8 text-center items-end">
              <div className="flex flex-col items-center">
                <img src={result.user1.avatarUrl} alt={result.user1.login} className="w-24 h-24 rounded-full border-4 border-indigo-100 mb-4" />
                <h3 className="text-2xl font-bold">@{result.user1.login}</h3>
              </div>
              <div></div>
              <div className="flex flex-col items-center">
                <img src={result.user2.avatarUrl} alt={result.user2.login} className="w-24 h-24 rounded-full border-4 border-indigo-100 mb-4" />
                <h3 className="text-2xl font-bold">@{result.user2.login}</h3>
              </div>
            </div>

            <div className="flex flex-col">
              {(() => {
                const metrics = [
                  { label: 'Followers', key: 'followers' },
                  { label: 'Repos', key: 'repoCount' },
                  { label: 'Stars', key: 'stars' },
                  { label: 'Streak', key: 'currentStreak' },
                  { label: 'Commits', key: 'totalContribs' },
                ];

                const radarData = metrics.map(m => {
                  const val1 = result.user1[m.key] || 0;
                  const val2 = result.user2[m.key] || 0;
                  const max = Math.max(val1, val2) || 1;
                  return {
                    subject: m.label,
                    A: (val1 / max) * 100,
                    B: (val2 / max) * 100,
                    fullMark: 100,
                    rawA: val1,
                    rawB: val2
                  };
                });

                return (
                  <div className="w-full h-[400px] mb-8 relative">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                        <PolarGrid stroke="currentColor" className="text-border" />
                        <PolarAngleAxis dataKey="subject" tick={{ fill: 'currentColor', fontSize: 12 }} className="text-muted-foreground font-semibold" />
                        <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                        <Radar name={`@${result.user1.login}`} dataKey="A" stroke="var(--primary)" fill="var(--primary)" fillOpacity={0.4} />
                        <Radar name={`@${result.user2.login}`} dataKey="B" stroke="#10b981" fill="#10b981" fillOpacity={0.4} />
                        <Legend wrapperStyle={{ paddingTop: '20px' }} />
                        <RechartsTooltip 
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              return (
                                <div className="bg-popover text-popover-foreground p-3 rounded-xl border border-border shadow-lg">
                                  <p className="font-bold mb-2">{payload[0].payload.subject}</p>
                                  <p className="text-primary font-semibold">@{result.user1.login}: {payload[0].payload.rawA}</p>
                                  <p className="text-emerald-500 font-semibold">@{result.user2.login}: {payload[0].payload.rawB}</p>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                );
              })()}

              {renderComparisonRow('Followers', result.user1.followers, result.user2.followers)}
              {renderComparisonRow('Repositories', result.user1.repoCount, result.user2.repoCount)}
              {renderComparisonRow('Total Stars', result.user1.stars, result.user2.stars)}
              {renderComparisonRow('Current Streak', result.user1.currentStreak, result.user2.currentStreak)}
              {renderComparisonRow('Contributions', result.user1.totalContribs, result.user2.totalContribs)}
              {renderComparisonRow('Top Language', result.user1.topLang, result.user2.topLang, false)}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
