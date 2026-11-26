'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  ResponsiveContainer, Legend, Tooltip as RechartsTooltip,
} from 'recharts';
import type { RepoSnapshot } from '@/lib/repo-pulse/types';

export default function LanguageTrends({ snapshots }: { snapshots: RepoSnapshot[] }) {
  const [hiddenLangs, setHiddenLangs] = useState<Set<string>>(new Set());

  if (snapshots.length < 2) {
    return (
      <Card className="bg-card text-card-foreground border-border rounded-3xl">
        <CardHeader><CardTitle className="text-xl font-bold">Language Trends</CardTitle></CardHeader>
        <CardContent>
          <div className="text-center py-12 space-y-3">
            <div className="text-4xl">📈</div>
            <p className="text-muted-foreground">
              Language trend data requires multiple snapshots over time.
            </p>
            <p className="text-sm text-muted-foreground/70">
              Scan this repository again later to see how its language distribution changes.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const allLanguages = new Set<string>();
  snapshots.forEach(s => s.languages.forEach(l => allLanguages.add(l.name)));

  const chartData = snapshots.map(snapshot => {
    const point: Record<string, any> = {
      date: new Date(snapshot.scannedAt).toLocaleDateString(),
    };
    for (const lang of allLanguages) {
      const found = snapshot.languages.find(l => l.name === lang);
      point[lang] = found?.percentage || 0;
    }
    return point;
  });

  const COLORS = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#06b6d4', '#84cc16'];
  const sortedLangs = Array.from(allLanguages);

  const toggleLang = (lang: string) => {
    setHiddenLangs(prev => {
      const next = new Set(prev);
      if (next.has(lang)) next.delete(lang);
      else next.add(lang);
      return next;
    });
  };

  return (
    <Card className="bg-card text-card-foreground border-border rounded-3xl">
      <CardHeader><CardTitle className="text-xl font-bold">Language Trends</CardTitle></CardHeader>
      <CardContent>
        <div className="h-[350px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" opacity={0.5} />
              <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} unit="%" />
              <RechartsTooltip
                contentStyle={{
                  borderRadius: '12px', border: '1px solid var(--border)',
                  backgroundColor: 'var(--card)', color: 'var(--foreground)',
                }}
              />
              <Legend onClick={(e: any) => toggleLang(e.value)} wrapperStyle={{ cursor: 'pointer', paddingTop: '12px' }} />
              {sortedLangs.map((lang, i) => (
                !hiddenLangs.has(lang) && (
                  <Line key={lang} type="monotone" dataKey={lang}
                    stroke={COLORS[i % COLORS.length]} strokeWidth={2}
                    dot={{ r: 4 }} activeDot={{ r: 6 }}
                  />
                )
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
