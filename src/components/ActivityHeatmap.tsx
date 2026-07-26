import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip';

export default function ActivityHeatmap({ activity }: { activity: any }) {
  if (!activity || !activity.heatmap || activity.heatmap.length === 0) {
    return (
      <Card className="bg-card text-card-foreground border-border rounded-3xl h-full flex flex-col">
        <CardHeader>
          <CardTitle className="text-xl font-bold flex items-center justify-between">
            Best Time to Code
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex items-center justify-center">
          <p className="text-muted-foreground">Not enough recent commit data available.</p>
        </CardContent>
      </Card>
    );
  }

  const maxCount = Math.max(...activity.heatmap.map((h: any) => h.count));
  
  const getIntensity = (count: number) => {
    if (count === 0) return 'bg-muted/50';
    const ratio = count / maxCount;
    if (ratio < 0.25) return 'bg-primary/30';
    if (ratio < 0.5) return 'bg-primary/50';
    if (ratio < 0.75) return 'bg-primary/70';
    return 'bg-primary';
  };

  const formatHour = (hour: number) => {
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const h = hour % 12 || 12;
    return `${h}${ampm}`;
  };

  return (
    <Card className="bg-card text-card-foreground border-border rounded-3xl h-full flex flex-col">
      <CardHeader>
        <CardTitle className="text-xl font-bold flex flex-wrap items-center justify-between gap-4">
          Best Time to Code
          <Badge variant="secondary" className="text-sm bg-primary/10 text-primary hover:bg-primary/20 px-3 py-1">
            {activity.label}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col justify-center">
        <div className="mb-4 text-sm text-muted-foreground text-center">
          Commit activity by UTC hour (last ~100 commits)
        </div>
        <TooltipProvider>
          <div className="w-full max-w-full overflow-x-auto pb-4 flex flex-col gap-2">
            <div className="flex w-max min-w-full justify-between px-1 gap-1">
              {activity.heatmap.map((h: any) => (
                <Tooltip key={h.hour}>
                  <TooltipTrigger
                    className={`w-4 sm:w-6 h-20 sm:h-24 rounded-sm mx-[1px] ${getIntensity(h.count)} transition-all hover:scale-110 hover:-translate-y-1 p-0 border-none m-0 block`}
                  />
                  <TooltipContent className="bg-card text-card-foreground border-border shadow-md">
                    <p className="font-semibold text-foreground">{formatHour(h.hour)} (UTC)</p>
                    <p className="text-xs text-muted-foreground">{h.count} commits</p>
                  </TooltipContent>
                </Tooltip>
              ))}
            </div>
            
            <div className="flex w-max min-w-full justify-between px-1 text-xs text-muted-foreground">
              <span className="w-4 sm:w-6 text-center">12a</span>
              <span className="w-4 sm:w-6 text-center">6a</span>
              <span className="w-4 sm:w-6 text-center">12p</span>
              <span className="w-4 sm:w-6 text-center">6p</span>
              <span className="w-4 sm:w-6 text-center">11p</span>
            </div>
          </div>
        </TooltipProvider>
      </CardContent>
    </Card>
  );
}
