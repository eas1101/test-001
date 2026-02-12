import { 
  ScoreConfig, 
  InsertScoreConfig, 
  Record as GameRecord, 
  InsertRecord, 
  AppSettings, 
  InsertAppSettings 
} from "@shared/schema";

// Helper to simulate async delay for "network" feel
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const KEYS = {
  CONFIGS: 'frc_scout_configs',
  RECORDS: 'frc_scout_records',
  SETTINGS: 'frc_scout_settings',
};

// Initial Seed Data
const INITIAL_CONFIGS: ScoreConfig[] = [
  { id: 1, label: 'Auto High Goal', type: 'number', order: 1, isActive: true },
  { id: 2, label: 'Auto Low Goal', type: 'number', order: 2, isActive: true },
  { id: 3, label: 'Auto Mobility', type: 'grade', order: 3, isActive: true },
  { id: 4, label: 'Teleop High Goal', type: 'number', order: 4, isActive: true },
  { id: 5, label: 'Teleop Low Goal', type: 'number', order: 5, isActive: true },
  { id: 6, label: 'Endgame Climb', type: 'grade', order: 6, isActive: true },
  { id: 7, label: 'Defense', type: 'grade', order: 7, isActive: true },
  { id: 8, label: 'Match Notes', type: 'text', order: 8, isActive: true },
];

const INITIAL_SETTINGS: AppSettings = {
  id: 1,
  googleSheetUrl: '',
  googleScriptUrl: '',
  dataSource: 'local',
};

class StorageService {
  private get<T>(key: string, defaultVal: T): T {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultVal;
    } catch (e) {
      console.error(`Error reading ${key}`, e);
      return defaultVal;
    }
  }

  private set<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error(`Error saving ${key}`, e);
    }
  }

  // === Settings ===
  async getSettings(): Promise<AppSettings> {
    await delay(100);
    return this.get<AppSettings>(KEYS.SETTINGS, INITIAL_SETTINGS);
  }

  async updateSettings(settings: InsertAppSettings): Promise<AppSettings> {
    await delay(300);
    const current = await this.getSettings();
    const updated = { ...current, ...settings };
    this.set(KEYS.SETTINGS, updated);
    return updated;
  }

  // === Configs ===
  async getConfigs(): Promise<ScoreConfig[]> {
    await delay(100);
    return this.get<ScoreConfig[]>(KEYS.CONFIGS, INITIAL_CONFIGS);
  }

  async createConfig(config: InsertScoreConfig): Promise<ScoreConfig> {
    await delay(300);
    const configs = await this.getConfigs();
    const newConfig: ScoreConfig = {
      ...config,
      id: Date.now(), // Simple ID generation
      isActive: config.isActive ?? true,
      order: config.order ?? configs.length + 1,
    };
    this.set(KEYS.CONFIGS, [...configs, newConfig]);
    return newConfig;
  }

  async updateConfig(id: number, updates: Partial<InsertScoreConfig>): Promise<ScoreConfig> {
    await delay(200);
    const configs = await this.getConfigs();
    const index = configs.findIndex(c => c.id === id);
    if (index === -1) throw new Error('Config not found');
    
    const updated = { ...configs[index], ...updates };
    configs[index] = updated;
    this.set(KEYS.CONFIGS, configs);
    return updated;
  }

  async deleteConfig(id: number): Promise<void> {
    await delay(200);
    const configs = await this.getConfigs();
    this.set(KEYS.CONFIGS, configs.filter(c => c.id !== id));
  }

  // === Records ===
  async getRecords(): Promise<GameRecord[]> {
    await delay(200);
    return this.get<GameRecord[]>(KEYS.RECORDS, []);
  }

  async createRecord(record: InsertRecord): Promise<GameRecord> {
    await delay(400);
    const records = await this.getRecords();
    const newRecord: GameRecord = {
      ...record,
      id: Date.now(),
      matchType: record.matchType ?? "Qual",
      note: record.note ?? null,
      createdAt: new Date().toISOString(),
    };
    this.set(KEYS.RECORDS, [...records, newRecord]);
    return newRecord;
  }

  async deleteRecord(id: number): Promise<void> {
    await delay(200);
    const records = await this.getRecords();
    this.set(KEYS.RECORDS, records.filter(r => r.id !== id));
  }
}

export const storageService = new StorageService();
