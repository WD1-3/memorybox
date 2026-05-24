import type { ReviewActionType } from "./memory";

export type ReviewAction = {
  id: string;
  sessionId: string | null;
  itemId: string;
  itemTitle: string;
  action: ReviewActionType;
  spaceId: string | null;
  createdAt: string;
};

export type ReviewSession = {
  id: string;
  startedAt: string;
  completedAt: string | null;
  itemIds: string[];
  completedCount: number;
};

export type ReviewSummary = {
  total: number;
  addedToSpace: number;
  reviewLater: number;
  removedFromFlow: number;
  actions: ReviewAction[];
};

export type ReviewNextAction = {
  id: string;
  itemId: string;
  type: "create_task" | "create_card";
  title: string;
  reason: string;
};

export type ReviewProgress = {
  completed: number;
  total: number;
  remaining: number;
};
