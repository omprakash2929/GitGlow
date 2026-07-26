import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip as RechartsTooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { SiJavascript, SiTypescript, SiPython, SiGo, SiRust, SiCplusplus, SiPhp, SiRuby, SiHtml5, SiCss, SiSwift, SiKotlin, SiDart, SiShell } from 'react-icons/si';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const COLORS = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#6366f1'];

const getLangIcon = (lang: string) => {
  const l = lang.toLowerCase();
  if (l === 'javascript') return <SiJavascript className="w-4 h-4 text-[#F7DF1E]" />;
  if (l === 'typescript') return <SiTypescript className="w-4 h-4 text-[#3178C6]" />;
  if (l === 'python') return <SiPython className="w-4 h-4 text-[#3776AB]" />;
  if (l === 'go') return <SiGo className="w-4 h-4 text-[#00ADD8]" />;
  if (l === 'rust') return <SiRust className="w-4 h-4 text-slate-800 dark:text-slate-200" />;
  if (l === 'c++') return <SiCplusplus className="w-4 h-4 text-[#00599C]" />;
  if (l === 'php') return <SiPhp className="w-4 h-4 text-[#777BB4]" />;
  if (l === 'ruby') return <SiRuby className="w-4 h-4 text-[#CC342D]" />;
  if (l === 'html') return <SiHtml5 className="w-4 h-4 text-[#E34F26]" />;
  if (l === 'css') return <SiCss className="w-4 h-4 text-[#1572B6]" />;
  if (l === 'swift') return <SiSwift className="w-4 h-4 text-[#F05138]" />;
  if (l === 'kotlin') return <SiKotlin className="w-4 h-4 text-[#7F52FF]" />;
  if (l === 'dart') return <SiDart className="w-4 h-4 text-[#0175C2]" />;
  if (l === 'shell' || l === 'bash') return <SiShell className="w-4 h-4 text-green-500" />;
  return <div className="w-4 h-4 rounded-full bg-slate-300 dark:bg-slate-700" />;
};

export default function LanguageCharts({ languages, trends }: { languages: any[], trends: any[] }) {
  const pieData = languages.slice(0, 6);
  
  // Get all keys from trends for the stacked bar except 'year'
  const trendKeys = new Set<string>();
  trends.forEach(t => {
    Object.keys(t).forEach(k => {
      if (k !== 'year') trendKeys.add(k);
    });
  });
  const trendLines = Array.from(trendKeys);

  return (
    <div className="space-y-6">
      <Card className="bg-card text-card-foreground border-border rounded-3xl">
        <CardHeader>
          <CardTitle className="text-xl font-bold">Language Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col xl:flex-row h-[300px] gap-8">
            <div className="flex-1 min-w-0 h-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="count"
                    nameKey="name"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip 
                    contentStyle={{ borderRadius: '12px', border: '1px solid var(--border)', backgroundColor: 'var(--card)', color: 'var(--foreground)', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    itemStyle={{ color: 'var(--foreground)' }}
                  />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 min-w-0 h-full flex flex-col justify-center">
              {pieData.map((lang, i) => (
                <div key={lang.name} className="flex items-center mb-4 last:mb-0">
                  <div className="w-3 h-3 rounded-full mr-3" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                  <div className="flex-1 truncate text-sm font-medium flex items-center gap-1.5">
                    {getLangIcon(lang.name)}
                    {lang.name}
                  </div>
                  <div className="font-semibold text-muted-foreground">{lang.count} repos</div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card text-card-foreground border-border rounded-3xl">
        <CardHeader>
          <CardTitle className="text-xl font-bold">Language Trend (Creation Year)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trends} margin={{ top: 20, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.2} />
                <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <RechartsTooltip 
                  contentStyle={{ borderRadius: '12px', border: '1px solid var(--border)', backgroundColor: 'var(--card)', color: 'var(--foreground)', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  labelStyle={{ color: 'var(--foreground)', fontWeight: 'bold', marginBottom: '8px' }}
                  cursor={{ fill: 'transparent' }}
                />
                <Legend iconType="circle" />
                {trendLines.map((lang, index) => (
                  <Bar 
                    key={lang} 
                    dataKey={lang} 
                    stackId="a" 
                    fill={COLORS[index % COLORS.length]} 
                    radius={index === trendLines.length - 1 ? [4, 4, 0, 0] : [0, 0, 0, 0]} 
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
