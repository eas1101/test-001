import { pgTable, text, serial, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// 設定：儲存評分項目的定義
export const scoreConfigs = pgTable("score_configs", {
  id: serial("id").primaryKey(),
  label: text("label").notNull(), // 顯示名稱
  type: text("type").notNull(), // 'grade' (S-F), 'number' (分數), 'text' (筆記)
  order: integer("order").notNull().default(0),
  isActive: boolean("is_active").default(true),
});

// 紀錄：儲存每場比賽的資料
export const records = pgTable("records", {
  id: serial("id").primaryKey(),
  teamNumber: text("team_number").notNull(), // 隊伍編號
  matchNumber: text("match_number").notNull(), // 比賽場次
  matchType: text("match_type").default("Qual"), // 預賽/決賽等
  data: jsonb("data").notNull(), // 儲存動態評分資料 { [configId]: value }
  note: text("note"), // 額外總結筆記
  createdAt: text("created_at").notNull(), // ISO String
});

// 設定：應用程式設定 (Google Sheet URL 等)
export const appSettings = pgTable("app_settings", {
  id: serial("id").primaryKey(),
  googleSheetUrl: text("google_sheet_url"),
  googleScriptUrl: text("google_script_url"), // 若使用 Apps Script
  dataSource: text("data_source").default("local"), // 'local' or 'google'
});

// 驗證 Schema
export const insertScoreConfigSchema = createInsertSchema(scoreConfigs).omit({ id: true });
export const insertRecordSchema = createInsertSchema(records).omit({ id: true });
export const insertAppSettingsSchema = createInsertSchema(appSettings).omit({ id: true });

// 型別定義
export type ScoreConfig = typeof scoreConfigs.$inferSelect;
export type InsertScoreConfig = z.infer<typeof insertScoreConfigSchema>;

export type Record = typeof records.$inferSelect;
export type InsertRecord = z.infer<typeof insertRecordSchema>;

export type AppSettings = typeof appSettings.$inferSelect;
export type InsertAppSettings = z.infer<typeof insertAppSettingsSchema>;

// 前端使用的擴充型別
export type RecordData = { [key: string]: string | number };
