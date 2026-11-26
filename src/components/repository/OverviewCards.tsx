'use client';

import { motion } from 'framer-motion';
import { Code2, Package, Star, GitFork, Activity } from 'lucide-react';

interface OverviewCardsProps {
  totalLanguages: number;
  totalDependencies: number;
  stars: number;
  forks: number;
  scanStatus: string;
}

export default function OverviewCards({
  totalLanguages,
  totalDependencies,
  stars,
  forks,
  scanStatus,
}: OverviewCardsProps) {
  const cards = [
    {
      title: 'Total Languages',
      value: totalLanguages,
      icon: Code2,
      color: 'text-indigo-500',
      bg: 'bg-indigo-500/10',
    },
    {
      title: 'Total Dependencies',
      value: totalDependencies,
      icon: Package,
      color: 'text-blue-500',
      bg: 'bg-blue-500/10',
    },
    {
      title: 'Total Stars',
      value: stars.toLocaleString(),
      icon: Star,
      color: 'text-amber-500',
      bg: 'bg-amber-500/10',
    },
    {
      title: 'Total Forks',
      value: forks.toLocaleString(),
      icon: GitFork,
      color: 'text-emerald-500',
      bg: 'bg-emerald-500/10',
    },
    {
      title: 'Scan Status',
      value: scanStatus,
      icon: Activity,
      color: 'text-teal-500',
      bg: 'bg-teal-500/10',
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
      {cards.map((card, i) => {
        const Icon = card.icon;
        return (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="p-5 rounded-3xl bg-card text-card-foreground border border-border shadow-xs"
          >
            <div className="flex items-center justify-between mb-3">
              <div className={`p-2.5 rounded-2xl ${card.bg} ${card.color}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
            <div className="text-xs font-medium text-muted-foreground mb-1">{card.title}</div>
            <div className="text-2xl font-extrabold tracking-tight text-foreground truncate">
              {card.value}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
