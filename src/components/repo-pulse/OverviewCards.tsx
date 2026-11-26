'use client';

import { motion } from 'framer-motion';
import { Code2, Package, PlusCircle, MinusCircle } from 'lucide-react';

interface OverviewCardsProps {
  totalLanguages: number;
  totalDependencies: number;
  depsAdded: number;
  depsRemoved: number;
}

function StatCard({ title, value, icon: Icon }: {
  title: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="p-6 rounded-3xl bg-card text-card-foreground border border-border"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="p-3 rounded-2xl bg-primary/10 text-primary">
          <Icon className="w-6 h-6" />
        </div>
      </div>
      <div className="space-y-1">
        <h4 className="text-sm font-medium text-muted-foreground">{title}</h4>
        <div className="text-4xl font-bold tracking-tight">{value}</div>
      </div>
    </motion.div>
  );
}

export default function OverviewCards({ totalLanguages, totalDependencies, depsAdded, depsRemoved }: OverviewCardsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard title="Languages" value={totalLanguages} icon={Code2} />
      <StatCard title="Dependencies" value={totalDependencies} icon={Package} />
      <StatCard title="Deps Added" value={depsAdded} icon={PlusCircle} />
      <StatCard title="Deps Removed" value={depsRemoved} icon={MinusCircle} />
    </div>
  );
}
