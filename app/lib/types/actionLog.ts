export type MemoryActionLogType =
  | "space_changed"
  | "review_rescheduled"
  | "removed_from_flow"
  | "restored_to_flow"
  | "archived"
  | "task_created"
  | "card_created";

export type MemoryActionLog = {
  id: string;
  itemId: string;
  action: MemoryActionLogType;
  label: string;
  metadata?: Record<string, string>;
  createdAt: string;
};
