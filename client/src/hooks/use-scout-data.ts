import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { storageService } from "@/lib/storage-service";
import { InsertScoreConfig, InsertRecord, InsertAppSettings } from "@shared/schema";

// Keys
const KEYS = {
  CONFIGS: ['configs'],
  RECORDS: ['records'],
  SETTINGS: ['settings'],
};

// === SETTINGS HOOKS ===
export function useSettings() {
  return useQuery({
    queryKey: KEYS.SETTINGS,
    queryFn: () => storageService.getSettings(),
  });
}

export function useUpdateSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: InsertAppSettings) => storageService.updateSettings(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEYS.SETTINGS }),
  });
}

// === CONFIG HOOKS ===
export function useConfigs() {
  return useQuery({
    queryKey: KEYS.CONFIGS,
    queryFn: () => storageService.getConfigs(),
  });
}

export function useCreateConfig() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: InsertScoreConfig) => storageService.createConfig(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEYS.CONFIGS }),
  });
}

export function useUpdateConfig() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: number } & Partial<InsertScoreConfig>) => 
      storageService.updateConfig(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEYS.CONFIGS }),
  });
}

export function useDeleteConfig() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => storageService.deleteConfig(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEYS.CONFIGS }),
  });
}

// === RECORD HOOKS ===
export function useRecords() {
  return useQuery({
    queryKey: KEYS.RECORDS,
    queryFn: () => storageService.getRecords(),
  });
}

export function useCreateRecord() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: InsertRecord) => storageService.createRecord(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEYS.RECORDS }),
  });
}

export function useDeleteRecord() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => storageService.deleteRecord(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEYS.RECORDS }),
  });
}
