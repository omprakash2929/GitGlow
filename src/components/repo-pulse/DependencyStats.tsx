'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';
import type { DependencyStats as DependencyStatsType } from '@/lib/repo-pulse/types';

const COLORS = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899'];

export default function DependencyStatsCard({ stats }: { stats: DependencyStatsType }) {
  if (stats.total === 0) return null;

  const typeData = [
    { name: 'Direct', value: stats.direct },
    { name: 'Dev', value: stats.dev },
    { name: 'Peer', value: stats.peer },
    { name: 'Optional', value: stats.optional },
  ].filter(d => d.value > 0);

  return (
    <Card className="bg-card text-card-foreground border-border rounded-3xl">
      <CardHeader><CardTitle className="text-xl font-bold">Dependency Overview</CardTitle></CardHeader>
      <CardContent>
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex-1 h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={typeData} cx="50%" cy="50%" innerRadius={50} outerRadius={75}
                  paddingAngle={4} dataKey="value" nameKey="name">
                  {typeData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip contentStyle={{
                  borderRadius: '12px', border: '1px solid var(--border)',
                  backgroundColor: 'var(--card)', color: 'var(--foreground)',
                }} />
                <Legend iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex-1 space-y-3">
            <h4 className="text-sm font-medium text-muted-foreground mb-3">By Ecosystem</h4>
            {stats.ecosystems.map((eco, i) => {
              const percentage = Math.round((eco.count / stats.total) * 100);
              return (
                <div key={eco.name} className="space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">{eco.name}</span>
                    <span className="text-muted-foreground">{eco.count} ({percentage}%)</span>
                  </div>
                  <div className="h-2 bg-muted/50 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all"
                      style={{ width: `${percentage}%`, backgroundColor: COLORS[i % COLORS.length] }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
