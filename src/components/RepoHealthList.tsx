import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip';

export default function RepoHealthList({ repos }: { repos: any[] }) {
  if (!repos || repos.length === 0) return null;

  // Sort by health desc, then stars desc
  const sorted = [...repos].sort((a, b) => {
    if (b.health !== a.health) return b.health - a.health;
    return b.stars - a.stars;
  }).slice(0, 5);

  return (
    <div className="space-y-6">
      <h3 className="text-2xl font-bold px-1">Repo Health Score</h3>
      <Card className="bg-card text-card-foreground border-border rounded-3xl h-full">
        <CardHeader>
          <CardTitle className="text-lg text-muted-foreground font-medium">Top 5 Healthiest Repos</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {sorted.map(repo => {
            const getColor = (score: number) => {
              if (score >= 80) return "bg-green-500";
              if (score >= 60) return "bg-yellow-500";
              return "bg-red-500";
            };

            return (
              <div key={repo.id} className="space-y-2">
                <div className="flex justify-between items-center text-sm">
                  <a 
                    href={repo.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="font-semibold text-foreground/80 hover:text-primary truncate max-w-[200px]"
                  >
                    {repo.name}
                  </a>
                  <span className="font-bold text-foreground">{repo.health}/100</span>
                </div>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger className="block w-full cursor-help">
                      <Progress 
                        value={repo.health} 
                        className="h-2 w-full" 
                        indicatorClassName={getColor(repo.health)}
                      />
                    </TooltipTrigger>
                    <TooltipContent className="flex flex-col gap-1 p-3">
                      <p className="font-bold text-sm mb-1">Health Breakdown</p>
                      <p className="text-xs flex justify-between gap-4"><span>Has License:</span> <span>{repo.healthBreakdown?.license ? '✓' : '✗'}</span></p>
                      <p className="text-xs flex justify-between gap-4"><span>Has Description:</span> <span>{repo.healthBreakdown?.description ? '✓' : '✗'}</span></p>
                      <p className="text-xs flex justify-between gap-4"><span>Active (6mo):</span> <span>{repo.healthBreakdown?.active ? '✓' : '✗'}</span></p>
                      <p className="text-xs flex justify-between gap-4"><span>Not Archived:</span> <span>{repo.healthBreakdown?.notArchived ? '✓' : '✗'}</span></p>
                      <p className="text-xs flex justify-between gap-4"><span>Has Issues:</span> <span>{repo.healthBreakdown?.issues ? '✓' : '✗'}</span></p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
