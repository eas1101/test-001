import { useState, useMemo } from "react";
import { useRecords, useConfigs } from "@/hooks/use-scout-data";
import { CyberCard } from "@/components/ui/cyber-card";
import { Input } from "@/components/ui/input";
import { Search, BarChart3, TrendingUp, AlertTriangle } from "lucide-react";
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  BarChart, Bar, Legend
} from 'recharts';

export default function Analysis() {
  const { data: records, isLoading: loadingRecords } = useRecords();
  const { data: configs } = useConfigs();
  const [searchTerm, setSearchTerm] = useState("");

  // Get query param for initial search if any
  const queryParams = new URLSearchParams(window.location.search);
  const initialTeam = queryParams.get('team');
  if (!searchTerm && initialTeam) setSearchTerm(initialTeam);

  const filteredRecords = useMemo(() => {
    if (!records || !searchTerm) return [];
    return records.filter(r => r.teamNumber.includes(searchTerm));
  }, [records, searchTerm]);

  // Calculate stats
  const stats = useMemo(() => {
    if (!filteredRecords.length || !configs) return null;

    const numberConfigs = configs.filter(c => c.type === 'number');
    const averages: Record<string, number> = {};
    const maxes: Record<string, number> = {};

    numberConfigs.forEach(conf => {
      const values = filteredRecords.map(r => Number((r.data as any)[conf.id] || 0));
      const sum = values.reduce((a, b) => a + b, 0);
      averages[conf.label] = parseFloat((sum / values.length).toFixed(1));
      maxes[conf.label] = Math.max(...values);
    });

    return { averages, maxes, count: filteredRecords.length };
  }, [filteredRecords, configs]);

  // Prepare chart data
  const trendData = useMemo(() => {
    return filteredRecords.map(r => {
      const point: any = { match: `M${r.matchNumber}` };
      configs?.filter(c => c.type === 'number').forEach(c => {
        point[c.label] = (r.data as any)[c.id] || 0;
      });
      return point;
    });
  }, [filteredRecords, configs]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row gap-6 items-end">
        <div className="w-full md:w-1/3">
          <h1 className="text-3xl font-display font-bold uppercase mb-2">Team Analysis</h1>
          <div className="relative">
            <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
            <Input 
              className="pl-10 h-12 text-lg font-mono border-primary/30 focus:border-primary"
              placeholder="Search Team Number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      {searchTerm && filteredRecords.length === 0 && (
        <div className="flex flex-col items-center justify-center p-12 text-muted-foreground">
          <AlertTriangle className="w-12 h-12 mb-4 opacity-50" />
          <p className="font-mono">NO RECORDS FOUND FOR TEAM {searchTerm}</p>
        </div>
      )}

      {stats && (
        <div className="animate-in fade-in slide-in-from-bottom-8 duration-500 space-y-8">
          {/* Stats Overview */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <CyberCard className="bg-primary/5 border-primary/20" decorative={false}>
              <div className="text-sm font-mono text-muted-foreground">MATCHES PLAYED</div>
              <div className="text-4xl font-display font-bold text-primary">{stats.count}</div>
            </CyberCard>
            {Object.entries(stats.averages).slice(0, 3).map(([label, value]) => (
              <CyberCard key={label} decorative={false}>
                <div className="text-sm font-mono text-muted-foreground truncate">{label} (AVG)</div>
                <div className="text-3xl font-display font-bold">{value}</div>
                <div className="text-xs text-muted-foreground">Max: {stats.maxes[label]}</div>
              </CyberCard>
            ))}
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <CyberCard title="Performance Trend">
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                    <XAxis dataKey="match" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} />
                    <RechartsTooltip 
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}
                      itemStyle={{ color: 'hsl(var(--foreground))' }}
                    />
                    <Legend />
                    {Object.keys(stats.averages).slice(0, 3).map((key, i) => (
                      <Line 
                        key={key}
                        type="monotone" 
                        dataKey={key} 
                        stroke={`hsl(var(--color-${i+1}))`} 
                        strokeWidth={2}
                        dot={{ r: 4, fill: `hsl(var(--color-${i+1}))` }}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CyberCard>

            <CyberCard title="Average Contribution">
               <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={[stats.averages]} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                    <XAxis type="number" stroke="hsl(var(--muted-foreground))" />
                    <YAxis type="category" dataKey="name" hide />
                    <RechartsTooltip 
                      cursor={{ fill: 'transparent' }}
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}
                    />
                    <Legend />
                    {Object.keys(stats.averages).map((key, i) => (
                      <Bar 
                        key={key} 
                        dataKey={key} 
                        fill={`hsl(var(--color-${i+1}))`} 
                        radius={[0, 4, 4, 0]} 
                      />
                    ))}
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CyberCard>
          </div>

          {/* Match History */}
          <CyberCard title="Match History Log">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border/50 text-xs font-mono uppercase text-muted-foreground">
                    <th className="p-3">Match</th>
                    <th className="p-3">Type</th>
                    {configs?.filter(c => c.type !== 'text').map(c => (
                      <th key={c.id} className="p-3">{c.label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="font-mono text-sm">
                  {filteredRecords.map((r) => (
                    <tr key={r.id} className="border-b border-border/10 hover:bg-muted/30">
                      <td className="p-3 font-bold text-primary">{r.matchNumber}</td>
                      <td className="p-3">{r.matchType}</td>
                      {configs?.filter(c => c.type !== 'text').map(c => (
                        <td key={c.id} className="p-3">{(r.data as any)[c.id]}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CyberCard>
        </div>
      )}
    </div>
  );
}
