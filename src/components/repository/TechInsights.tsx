'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Lightbulb, CheckCircle2 } from 'lucide-react';

interface TechInsightsProps {
  insights: string[];
}

export default function TechInsights({ insights }: TechInsightsProps) {
  if (insights.length === 0) return null;

  return (
    <Card className="bg-card text-card-foreground border-border rounded-3xl shadow-xs">
      <CardHeader className="pb-3">
        <CardTitle className="text-xl font-bold flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-amber-500" /> Repository Insights
        </CardTitle>
        <p className="text-xs text-muted-foreground mt-1">
          Data-backed observations computed directly from verified snapshots and GitHub APIs
        </p>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {insights.map((insight, idx) => (
            <div
              key={idx}
              className="p-4 rounded-2xl bg-muted/30 border border-border/60 flex items-start gap-3 hover:bg-muted/40 transition-colors"
            >
              <div className="w-6 h-6 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
              </div>
              <p className="text-xs sm:text-sm text-foreground/90 leading-relaxed">
                {insight}
              </p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
