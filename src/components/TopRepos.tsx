import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Star, GitFork, BookOpen, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';

export default function TopRepos({ repos }: { repos: any[] }) {
  if (!repos || repos.length === 0) return null;

  return (
    <div className="space-y-6">
      <h3 className="text-2xl font-bold px-1">Top Repositories</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {repos.map((repo, idx) => (
          <motion.div
            key={repo.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
          >
            <a 
              href={repo.url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="block h-full transition-transform hover:-translate-y-1"
            >
              <Card className="h-full flex flex-col bg-card text-card-foreground border-border hover:border-primary transition-colors rounded-2xl">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg font-bold flex items-start justify-between gap-2">
                    <span className="truncate text-primary">
                      {repo.name}
                    </span>
                    {repo.hasLicense && (
                      <span title="Has License" className="flex shrink-0">
                        <ShieldCheck className="w-4 h-4 text-green-500" />
                      </span>
                    )}
                  </CardTitle>
                  <CardDescription className="line-clamp-2 min-h-[2.5rem] text-muted-foreground">
                    {repo.description || "No description provided."}
                  </CardDescription>
                </CardHeader>
                <CardContent className="mt-auto pt-4 border-t border-border flex items-center justify-between text-sm text-muted-foreground">
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-yellow-500" /> {repo.stars}
                    </span>
                    <span className="flex items-center gap-1">
                      <GitFork className="w-4 h-4 text-slate-400" /> {repo.forks}
                    </span>
                  </div>
                  {repo.language && (
                    <span className="flex items-center gap-1.5 font-medium">
                      <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                      {repo.language}
                    </span>
                  )}
                </CardContent>
              </Card>
            </a>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
