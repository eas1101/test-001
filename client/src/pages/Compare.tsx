import { useState, useMemo } from "react";
import { useRecords, useConfigs } from "@/hooks/use-scout-data";
import { CyberCard } from "@/components/ui/cyber-card";
import { CyberButton } from "@/components/ui/cyber-button";
import { Input } from "@/components/ui/input";
import { Plus, X, GitCompare } from "lucide-react";
import { 
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, 
  ResponsiveContainer, Legend, Tooltip as RechartsTooltip 
} from 'recharts';

export default function Compare() {
  const { data: records } = useRecords();
  const { data: configs } = useConfigs();
  const [selectedTeams, setSelectedTeams] = useState<string[]>([]);
  const [inputValue, setInputValue] = useState("");

  const addTeam = () => {
    if (inputValue && !selectedTeams.includes(inputValue) && selectedTeams.length < 5) {
      setSelectedTeams([...selectedTeams, inputValue]);
      setInputValue("");
    }
  };

  const removeTeam = (team: string) => {
    setSelectedTeams(selectedTeams.filter(t => t !== team));
  };

  const radarData = useMemo(() => {
    if (!selectedTeams.length || !records || !configs) return [];

    const numberConfigs = configs.filter(c => c.type === 'number');
    
    // Create data structure: [{ metric: "Goals", team1: 5, team2: 3 }, ...]
    return numberConfigs.map(conf => {
      const item: any = { metric: conf.label };
      selectedTeams.forEach(team => {
        const teamRecords = records.filter(r => r.teamNumber === team);
        if (teamRecords.length) {
          const sum = teamRecords.reduce((acc, r) => acc + (Number((r.data as any)[conf.id]) || 0), 0);
          item[`Team ${team}`] = parseFloat((sum / teamRecords.length).toFixed(1));
        } else {
          item[`Team ${team}`] = 0;
        }
      });
      return item;
    });
  }, [selectedTeams, records, configs]);

  const colors = [
    "hsl(var(--color-1))", 
    "hsl(var(--color-2))", 
    "hsl(var(--color-3))", 
    "hsl(var(--color-4))", 
    "hsl(var(--color-5))"
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold uppercase">Team Comparison</h1>
          <p className="text-muted-foreground font-mono text-sm">MULTI-VECTOR PERFORMANCE ANALYSIS</p>
        </div>
      </div>

      <CyberCard className="border-accent/20">
        <div className="flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1 w-full">
            <label className="text-xs font-mono uppercase text-muted-foreground mb-1 block">Add Team to Compare (Max 5)</label>
            <div className="flex gap-2">
              <Input 
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Team Number..."
                className="font-mono"
                onKeyDown={(e) => e.key === 'Enter' && addTeam()}
              />
              <CyberButton onClick={addTeam} icon={<Plus />} size="sm">ADD</CyberButton>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 mt-6">
          {selectedTeams.map((team, idx) => (
            <div 
              key={team}
              className="flex items-center gap-2 pl-3 pr-2 py-1 bg-background border rounded-none font-mono font-bold"
              style={{ borderColor: colors[idx] }}
            >
              <span style={{ color: colors[idx] }}>#{team}</span>
              <button onClick={() => removeTeam(team)} className="hover:text-destructive">
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
          {selectedTeams.length === 0 && (
            <span className="text-sm font-mono text-muted-foreground italic">No teams selected...</span>
          )}
        </div>
      </CyberCard>

      {selectedTeams.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-8 duration-500">
          <CyberCard title="Radar Comparison">
            <div className="h-[400px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                  <PolarGrid stroke="hsl(var(--border))" />
                  <PolarAngleAxis dataKey="metric" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 'auto']} stroke="hsl(var(--border))" />
                  {selectedTeams.map((team, idx) => (
                    <Radar
                      key={team}
                      name={`Team ${team}`}
                      dataKey={`Team ${team}`}
                      stroke={colors[idx]}
                      fill={colors[idx]}
                      fillOpacity={0.3}
                    />
                  ))}
                  <Legend />
                  <RechartsTooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </CyberCard>

          <CyberCard title="Comparison Table">
            <div className="overflow-x-auto">
               <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border/50 text-xs font-mono uppercase text-muted-foreground">
                    <th className="p-3">Metric</th>
                    {selectedTeams.map((team, idx) => (
                      <th key={team} className="p-3" style={{ color: colors[idx] }}>#{team}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="font-mono text-sm">
                  {radarData.map((row: any) => (
                    <tr key={row.metric} className="border-b border-border/10">
                      <td className="p-3 text-muted-foreground font-bold">{row.metric}</td>
                      {selectedTeams.map((team) => (
                        <td key={team} className="p-3">{row[`Team ${team}`]}</td>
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
