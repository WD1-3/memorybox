import type { MemoryActionLog } from "./actionLog";
import type { MemoryCard } from "./card";
import type { MemoryItem } from "./memory";
import type { ReviewAction, ReviewSession } from "./review";
import type { SmartSpace } from "./space";
import type { MemoryTask } from "./task";

export const MEMORYBOX_SCHEMA_VERSION = 2;

export type AICuratorJob = {
  id: string;
  memoryId: string | null;
  kind: "capture" | "today" | "review" | "space";
  summary: string;
  status: "ready";
  createdAt: string;
};

export type AppSettings = {
  theme: "apple-light";
  reviewDailyLimit: number;
  backupReminderEnabled: boolean;
  lastExportedAt?: string;
};

export type MemoryBoxState = {
  memories: MemoryItem[];
  spaces: SmartSpace[];
  reviewActions: ReviewAction[];
  reviewSessions: ReviewSession[];
  memoryTasks: MemoryTask[];
  memoryCards: MemoryCard[];
  memoryActionLogs: MemoryActionLog[];
  aiCuratorJobs: AICuratorJob[];
  settings: AppSettings;
  schemaVersion: number;
  exportedAt?: string;
};

export type MemoryBoxAppData = MemoryBoxState;
