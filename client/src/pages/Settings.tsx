import { useSettings, useUpdateSettings, useConfigs, useCreateConfig, useDeleteConfig } from "@/hooks/use-scout-data";
import { CyberCard } from "@/components/ui/cyber-card";
import { CyberButton } from "@/components/ui/cyber-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Save, Trash2, Plus, Database, CloudLightning, FileSpreadsheet } from "lucide-react";
import { useState } from "react";
import { InsertScoreConfig } from "@shared/schema";

export default function Settings() {
  const { data: settings } = useSettings();
  const { mutate: updateSettings } = useUpdateSettings();
  const { data: configs } = useConfigs();
  const { mutate: createConfig } = useCreateConfig();
  const { mutate: deleteConfig } = useDeleteConfig();
  const { toast } = useToast();

  const [newConfig, setNewConfig] = useState<Partial<InsertScoreConfig>>({
    label: "",
    type: "number",
    order: 0,
    isActive: true
  });

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    
    updateSettings({
      googleSheetUrl: formData.get('googleSheetUrl') as string,
      googleScriptUrl: formData.get('googleScriptUrl') as string,
      dataSource: formData.get('dataSource') as string || 'local',
    });

    toast({ title: "Settings Saved", description: "System configuration updated." });
  };

  const handleAddConfig = () => {
    if (!newConfig.label) return;
    createConfig(newConfig as InsertScoreConfig);
    setNewConfig({ ...newConfig, label: "", order: (configs?.length || 0) + 1 });
    toast({ title: "Metric Added", description: `Added ${newConfig.label} to scoring metrics.` });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold uppercase">System Configuration</h1>
        <p className="text-muted-foreground font-mono text-sm">DATA SOURCES & SCORING PARAMETERS</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Data Sync Settings */}
        <CyberCard title="Data Connections" className="h-full">
          <form onSubmit={handleSaveSettings} className="space-y-6">
            <div className="space-y-2">
              <Label className="font-mono text-xs uppercase">Storage Mode</Label>
              <Select name="dataSource" defaultValue={settings?.dataSource || "local"}>
                <SelectTrigger className="font-mono">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="local">
                    <div className="flex items-center gap-2">
                      <Database className="w-4 h-4" /> Local Storage (Offline)
                    </div>
                  </SelectItem>
                  <SelectItem value="google">
                    <div className="flex items-center gap-2">
                      <CloudLightning className="w-4 h-4" /> Google Sheets Sync
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="font-mono text-xs uppercase">Google Apps Script URL</Label>
              <Input 
                name="googleScriptUrl" 
                defaultValue={settings?.googleScriptUrl || ""} 
                placeholder="https://script.google.com/..."
                className="font-mono text-xs"
              />
              <p className="text-[10px] text-muted-foreground">Required for cloud sync. Deploy a script as Web App.</p>
            </div>

            <div className="space-y-2">
              <Label className="font-mono text-xs uppercase">Sheet Public URL (Optional)</Label>
              <Input 
                name="googleSheetUrl" 
                defaultValue={settings?.googleSheetUrl || ""} 
                placeholder="https://docs.google.com/spreadsheets/..."
                className="font-mono text-xs"
              />
            </div>

            <div className="pt-4">
              <CyberButton type="submit" className="w-full" icon={<Save className="w-4 h-4" />}>
                Save System Config
              </CyberButton>
            </div>
            
            <div className="p-4 bg-muted/20 border border-primary/20 rounded text-xs font-mono text-muted-foreground">
              <div className="flex items-center gap-2 mb-2 text-primary">
                <FileSpreadsheet className="w-4 h-4" />
                <span>SYNC STATUS: STANDBY</span>
              </div>
              Data is currently stored in browser LocalStorage. Switching to Google Sync requires a valid Script URL.
            </div>
          </form>
        </CyberCard>

        {/* Scoring Configs */}
        <CyberCard title="Scoring Metrics" className="h-full">
          <div className="space-y-6">
            <div className="flex gap-2 items-end">
              <div className="flex-1 space-y-2">
                <Label className="text-xs font-mono">Label</Label>
                <Input 
                  value={newConfig.label} 
                  onChange={e => setNewConfig({...newConfig, label: e.target.value})}
                  placeholder="e.g. High Goals"
                />
              </div>
              <div className="w-32 space-y-2">
                <Label className="text-xs font-mono">Type</Label>
                <Select 
                  value={newConfig.type} 
                  onValueChange={v => setNewConfig({...newConfig, type: v})}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="number">Number</SelectItem>
                    <SelectItem value="grade">Grade (S-F)</SelectItem>
                    <SelectItem value="text">Text Note</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <CyberButton onClick={handleAddConfig} icon={<Plus />} className="mb-[2px]" />
            </div>

            <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
              {configs?.sort((a,b) => a.order - b.order).map((config) => (
                <div key={config.id} className="flex items-center justify-between p-3 bg-muted/10 border border-border rounded group hover:border-primary/50 transition-colors">
                  <div>
                    <div className="font-bold font-display text-sm uppercase">{config.label}</div>
                    <div className="text-[10px] font-mono text-muted-foreground uppercase">{config.type}</div>
                  </div>
                  <button 
                    onClick={() => deleteConfig(config.id)}
                    className="opacity-0 group-hover:opacity-100 p-2 text-destructive hover:bg-destructive/10 rounded transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </CyberCard>
      </div>
    </div>
  );
}
