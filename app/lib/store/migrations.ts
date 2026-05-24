import {
  MEMORYBOX_SCHEMA_VERSION,
  type AppSettings,
  type MemoryBoxAppData,
} from "../types";
import { createSeedAppData } from "./seed";

const defaultSettings: AppSettings = {
  theme: "apple-light",
  reviewDailyLimit: 3,
  backupReminderEnabled: true,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function asArray<T>(value: unknown, fallback: T[]): T[] {
  return Array.isArray(value) ? (value as T[]) : fallback;
}

export function migrateAppData(raw: unknown): MemoryBoxAppData {
  const seed = createSeedAppData();

  if (!isRecord(raw)) {
    return seed;
  }

  const settings = isRecord(raw.settings)
    ? {
        ...defaultSettings,
        ...raw.settings,
        theme: "apple-light" as const,
      }
    : defaultSettings;

  return {
    ...seed,
    memories: asArray(raw.memories, seed.memories),
    spaces: asArray(raw.spaces, seed.spaces),
    reviewActions: asArray(raw.reviewActions, []),
    reviewSessions: asArray(raw.reviewSessions, []),
    memoryTasks: asArray(raw.memoryTasks ?? raw.tasks, []),
    memoryCards: asArray(raw.memoryCards ?? raw.cards, []),
    memoryActionLogs: asArray(raw.memoryActionLogs ?? raw.actionLogs, []),
    aiCuratorJobs: asArray(raw.aiCuratorJobs, seed.aiCuratorJobs),
    settings,
    schemaVersion:
      typeof raw.schemaVersion === "number"
        ? Math.max(raw.schemaVersion, MEMORYBOX_SCHEMA_VERSION)
        : MEMORYBOX_SCHEMA_VERSION,
    exportedAt: typeof raw.exportedAt === "string" ? raw.exportedAt : undefined,
  };
}
