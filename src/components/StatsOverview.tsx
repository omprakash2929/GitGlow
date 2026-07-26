import { useEffect, useState } from 'react';
import { motion, useAnimation, useInView } from 'framer-motion';
import { useRef } from 'react';
import { Flame, Star, GitFork, Users, FolderDot } from 'lucide-react';

function Counter({ from = 0, to, duration = 1.5 }: { from?: number, to: number, duration?: number }) {
  const [count, setCount] = useState(from);
  const nodeRef = useRef(null);
  const inView = useInView(nodeRef, { once: true });

  useEffect(() => {
    if (!inView) return;
    let start = performance.now();
    let rAF: number;
    
    const update = (time: number) => {
      const progress = Math.min((time - start) / (duration * 1000), 1);
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      setCount(Math.floor(easeOutQuart * (to - from) + from));
      
      if (progress < 1) {
        rAF = requestAnimationFrame(update);
      }
    };
    rAF = requestAnimationFrame(update);
    
    return () => cancelAnimationFrame(rAF);
  }, [inView, to, from, duration]);

  return <span ref={nodeRef}>{count.toLocaleString()}</span>;
}

function StatCard({ title, value, icon: Icon, subtitle, highlight = false }: any) {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      className={`p-6 rounded-3xl border ${highlight ? 'bg-primary border-primary text-primary-foreground shadow-xl shadow-primary/20' : 'bg-card text-card-foreground border-border'}`}
    >
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-2xl ${highlight ? 'bg-white/20 text-white' : 'bg-primary/10 text-primary'}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
      <div className="space-y-1">
        <h4 className={`text-sm font-medium ${highlight ? 'text-primary-foreground/80' : 'text-muted-foreground'}`}>{title}</h4>
        <div className="text-4xl font-bold tracking-tight">
          <Counter to={value} />
        </div>
        {subtitle && (
          <p className={`text-sm ${highlight ? 'text-primary-foreground/70' : 'text-muted-foreground/80'}`}>{subtitle}</p>
        )}
      </div>
    </motion.div>
  );
}

export default function StatsOverview({ stats, contributions, profile }: { stats: any, contributions: any, profile: any }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {contributions.total > 0 ? (
        <StatCard 
          title="Current Streak" 
          value={contributions.currentStreak} 
          icon={Flame} 
          highlight={true}
          subtitle={`Longest: ${contributions.longestStreak} days`}
        />
      ) : (
        <StatCard 
          title="Total Contributions" 
          value={contributions.total} 
          icon={Flame} 
          highlight={true}
          subtitle="Token not set or 0"
        />
      )}
      
      <StatCard 
        title="Total Stars" 
        value={stats.totalStars} 
        icon={Star} 
      />
      
      <StatCard 
        title="Repositories" 
        value={profile.publicRepos} 
        icon={FolderDot} 
      />
      
      <StatCard 
        title="Followers" 
        value={profile.followers} 
        icon={Users} 
      />
    </div>
  );
}
