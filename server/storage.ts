import { db } from "./db";
import {
  scoreConfigs,
  records,
  appSettings,
  type InsertScoreConfig,
  type InsertRecord,
  type InsertAppSettings,
  type ScoreConfig,
  type Record,
  type AppSettings
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Configs
  getConfigs(): Promise<ScoreConfig[]>;
  createConfig(config: InsertScoreConfig): Promise<ScoreConfig>;
  updateConfig(id: number, config: Partial<InsertScoreConfig>): Promise<ScoreConfig>;
  deleteConfig(id: number): Promise<void>;

  // Records
  getRecords(): Promise<Record[]>;
  createRecord(record: InsertRecord): Promise<Record>;
  deleteRecord(id: number): Promise<void>;

  // Settings
  getSettings(): Promise<AppSettings | undefined>;
  updateSettings(settings: InsertAppSettings): Promise<AppSettings>;
}

export class DatabaseStorage implements IStorage {
  async getConfigs(): Promise<ScoreConfig[]> {
    return await db.select().from(scoreConfigs).orderBy(scoreConfigs.order);
  }

  async createConfig(insertConfig: InsertScoreConfig): Promise<ScoreConfig> {
    const [config] = await db.insert(scoreConfigs).values(insertConfig).returning();
    return config;
  }

  async updateConfig(id: number, update: Partial<InsertScoreConfig>): Promise<ScoreConfig> {
    const [config] = await db.update(scoreConfigs)
      .set(update)
      .where(eq(scoreConfigs.id, id))
      .returning();
    return config;
  }

  async deleteConfig(id: number): Promise<void> {
    await db.delete(scoreConfigs).where(eq(scoreConfigs.id, id));
  }

  async getRecords(): Promise<Record[]> {
    return await db.select().from(records).orderBy(desc(records.createdAt));
  }

  async createRecord(insertRecord: InsertRecord): Promise<Record> {
    const [record] = await db.insert(records).values(insertRecord).returning();
    return record;
  }

  async deleteRecord(id: number): Promise<void> {
    await db.delete(records).where(eq(records.id, id));
  }

  async getSettings(): Promise<AppSettings | undefined> {
    const [settings] = await db.select().from(appSettings).limit(1);
    return settings;
  }

  async updateSettings(insertSettings: InsertAppSettings): Promise<AppSettings> {
    // Check if exists, if not create
    const existing = await this.getSettings();
    if (existing) {
      const [settings] = await db.update(appSettings)
        .set(insertSettings)
        .where(eq(appSettings.id, existing.id))
        .returning();
      return settings;
    } else {
      const [settings] = await db.insert(appSettings).values(insertSettings).returning();
      return settings;
    }
  }
}

export const storage = new DatabaseStorage();
