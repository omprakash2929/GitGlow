'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Lightbulb } from 'lucide-react';

export default function TechInsights({ insights }: { insights: string[] }) {
  if (insights.length === 0) return null;

  return (
    <Card className="bg-card text-card-foreground border-border rounded-3xl">
      <CardHeader>
        <CardTitle className="text-xl font-bold flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-primary" />
          Technology Insights
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {insights.map((insight, i) => (
            <div key={i} className="flex items-start gap-3 p-4 rounded-xl bg-muted/30 border border-border/50">
              <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0 text-xs font-bold mt-0.5">
                {i + 1}
              </div>
              <p className="text-sm text-foreground/80 leading-relaxed">{insight}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
