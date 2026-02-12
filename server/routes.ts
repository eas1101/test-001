import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Configs
  app.get(api.configs.list.path, async (req, res) => {
    const configs = await storage.getConfigs();
    res.json(configs);
  });

  app.post(api.configs.create.path, async (req, res) => {
    const input = api.configs.create.input.parse(req.body);
    const config = await storage.createConfig(input);
    res.status(201).json(config);
  });

  app.put(api.configs.update.path, async (req, res) => {
    const input = api.configs.update.input.parse(req.body);
    const config = await storage.updateConfig(Number(req.params.id), input);
    res.json(config);
  });

  app.delete(api.configs.delete.path, async (req, res) => {
    await storage.deleteConfig(Number(req.params.id));
    res.status(204).send();
  });

  // Records
  app.get(api.records.list.path, async (req, res) => {
    const records = await storage.getRecords();
    res.json(records);
  });

  app.post(api.records.create.path, async (req, res) => {
    const input = api.records.create.input.parse(req.body);
    const record = await storage.createRecord(input);
    res.status(201).json(record);
  });

  app.delete(api.records.delete.path, async (req, res) => {
    await storage.deleteRecord(Number(req.params.id));
    res.status(204).send();
  });

  // Settings
  app.get(api.settings.get.path, async (req, res) => {
    const settings = await storage.getSettings();
    res.json(settings || {});
  });

  app.post(api.settings.update.path, async (req, res) => {
    const input = api.settings.update.input.parse(req.body);
    const settings = await storage.updateSettings(input);
    res.json(settings);
  });

  return httpServer;
}

// Seed initial data if empty
async function seed() {
  const configs = await storage.getConfigs();
  if (configs.length === 0) {
    await storage.createConfig({ label: "Auto Amp", type: "number", order: 1 });
    await storage.createConfig({ label: "Auto Speaker", type: "number", order: 2 });
    await storage.createConfig({ label: "Teleop Amp", type: "number", order: 3 });
    await storage.createConfig({ label: "Teleop Speaker", type: "number", order: 4 });
    await storage.createConfig({ label: "Endgame", type: "grade", order: 5 }); // S-F
    await storage.createConfig({ label: "Defense", type: "grade", order: 6 });
    await storage.createConfig({ label: "Notes", type: "text", order: 7 });
  }
}

seed().catch(console.error);
