import { useState } from "react";
import { useConfigs, useCreateRecord } from "@/hooks/use-scout-data";
import { useToast } from "@/hooks/use-toast";
import { CyberCard } from "@/components/ui/cyber-card";
import { CyberButton } from "@/components/ui/cyber-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Save, Loader2, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { ScoreConfig, InsertRecord } from "@shared/schema";

export default function Scout() {
  const { data: configs, isLoading: loadingConfigs } = useConfigs();
  const { mutateAsync: createRecord, isPending } = useCreateRecord();
  const { toast } = useToast();

  const [matchInfo, setMatchInfo] = useState({
    teamNumber: "",
    matchNumber: "",
    matchType: "Qual",
  });

  const [data, setData] = useState<Record<string, any>>({});

  const handleDataChange = (configId: number, value: any) => {
    setData(prev => ({ ...prev, [configId]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!matchInfo.teamNumber || !matchInfo.matchNumber) {
      toast({ title: "Error", description: "Team and Match numbers are required", variant: "destructive" });
      return;
    }

    try {
      // Find the 'note' type config if exists to extract it separately, or just store all in data
      // Based on schema, 'note' is a separate column, but we might have a config for it too.
      // Let's check if there's a specific note config, otherwise join text fields.
      const noteConfig = configs?.find(c => c.type === 'text' && c.label.toLowerCase().includes('note'));
      const noteValue = noteConfig ? data[noteConfig.id] : "";
      
      const payload: InsertRecord = {
        teamNumber: matchInfo.teamNumber,
        matchNumber: matchInfo.matchNumber,
        matchType: matchInfo.matchType,
        data: data,
        note: noteValue,
        createdAt: new Date().toISOString(), // Will be overwritten by service
      };

      await createRecord(payload);
      
      toast({
        title: "Transmission Success",
        description: "Scout data uploaded to local storage.",
      });

      // Reset form partially
      setMatchInfo(prev => ({ ...prev, teamNumber: "", matchNumber: String(Number(prev.matchNumber) + 1) }));
      setData({});
      window.scrollTo(0, 0);
    } catch (error) {
      toast({ title: "Transmission Failed", description: "Could not save record.", variant: "destructive" });
    }
  };

  if (loadingConfigs) return <div className="flex items-center justify-center h-96"><Loader2 className="animate-spin w-12 h-12 text-primary" /></div>;

  const sortedConfigs = configs?.filter(c => c.isActive).sort((a, b) => a.order - b.order) || [];

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold uppercase">Scout Interface</h1>
          <p className="text-muted-foreground font-mono text-sm">INPUT MATCH TELEMETRY</p>
        </div>
        <div className="px-3 py-1 bg-accent/10 border border-accent/30 text-accent text-xs font-mono animate-pulse">
          LIVE FEED
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Match Info Section */}
        <CyberCard title="Match Configuration" className="border-primary/50">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <Label className="font-mono uppercase text-xs">Match Type</Label>
              <Select 
                value={matchInfo.matchType} 
                onValueChange={(val) => setMatchInfo(prev => ({ ...prev, matchType: val }))}
              >
                <SelectTrigger className="font-mono">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Qual">Quals</SelectItem>
                  <SelectItem value="Playoff">Playoff</SelectItem>
                  <SelectItem value="Practice">Practice</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="font-mono uppercase text-xs">Match Number</Label>
              <Input 
                type="number" 
                className="font-mono text-lg" 
                placeholder="001"
                value={matchInfo.matchNumber}
                onChange={(e) => setMatchInfo(prev => ({ ...prev, matchNumber: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label className="font-mono uppercase text-xs text-primary">Team Number</Label>
              <Input 
                type="number" 
                className="font-mono text-lg border-primary/50 focus:border-primary bg-primary/5" 
                placeholder="XXXX"
                value={matchInfo.teamNumber}
                onChange={(e) => setMatchInfo(prev => ({ ...prev, teamNumber: e.target.value }))}
              />
            </div>
          </div>
        </CyberCard>

        {/* Dynamic Scoring Section */}
        <div className="space-y-4">
          {sortedConfigs.map((config) => (
            <CyberCard key={config.id} className="p-4" decorative={false}>
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <Label className="text-lg font-bold font-display uppercase">{config.label}</Label>
                  <span className="text-xs font-mono text-muted-foreground bg-muted px-2 py-0.5 rounded">
                    {config.type.toUpperCase()}
                  </span>
                </div>
                
                <div className="pt-2">
                  <ConfigInput 
                    config={config} 
                    value={data[config.id]} 
                    onChange={(val) => handleDataChange(config.id, val)} 
                  />
                </div>
              </div>
            </CyberCard>
          ))}
        </div>

        {/* Submit Actions */}
        <div className="sticky bottom-6 z-20 flex justify-end">
          <CyberButton 
            type="submit" 
            size="lg" 
            disabled={isPending}
            className="w-full md:w-auto shadow-xl shadow-primary/20"
            icon={isPending ? <Loader2 className="animate-spin" /> : <Save />}
          >
            {isPending ? "TRANSMITTING..." : "SUBMIT DATA RECORD"}
          </CyberButton>
        </div>
      </form>
    </div>
  );
}

function ConfigInput({ config, value, onChange }: { config: ScoreConfig, value: any, onChange: (val: any) => void }) {
  if (config.type === 'grade') {
    const grades = ['S', 'A', 'B', 'C', 'D', 'F'];
    return (
      <div className="flex gap-2 flex-wrap">
        {grades.map(grade => (
          <button
            key={grade}
            type="button"
            onClick={() => onChange(grade)}
            className={cn(
              "w-12 h-12 flex items-center justify-center text-xl font-bold font-display border transition-all duration-200",
              value === grade 
                ? "bg-primary text-primary-foreground border-primary shadow-[0_0_10px_rgba(var(--primary),0.5)] scale-110" 
                : "bg-muted/30 border-border text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
            style={{ clipPath: "polygon(20% 0%, 100% 0, 100% 100%, 0 100%, 0 20%)" }}
          >
            {grade}
          </button>
        ))}
      </div>
    );
  }

  if (config.type === 'number') {
    return (
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => onChange(Math.max(0, (Number(value) || 0) - 1))}
          className="w-12 h-12 bg-destructive/10 text-destructive border border-destructive/30 hover:bg-destructive/20 text-2xl font-bold rounded-sm"
        >
          -
        </button>
        <Input 
          type="number" 
          className="text-center font-mono text-2xl h-12" 
          value={value ?? 0} 
          onChange={(e) => onChange(Number(e.target.value))}
        />
        <button
          type="button"
          onClick={() => onChange((Number(value) || 0) + 1)}
          className="w-12 h-12 bg-primary/10 text-primary border border-primary/30 hover:bg-primary/20 text-2xl font-bold rounded-sm"
        >
          +
        </button>
      </div>
    );
  }

  return (
    <textarea 
      className="w-full min-h-[100px] p-4 bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary font-mono text-sm resize-y"
      placeholder="Enter observation notes..."
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}
