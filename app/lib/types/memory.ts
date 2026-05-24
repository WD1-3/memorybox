export type MemoryStatus = "active" | "archived" | "deleted";
export type ReviewActionType = "space" | "later" | "archive";
export type ReviewScheduleOption = "today" | "3d" | "7d" | "30d" | "off";
export type SourceType = "link" | "note" | "idea";
export type VisualTone = "dawn" | "ocean" | "sage" | "ink";

export type MemoryItem = {
  id: string;
  title: string;
  type: string;
  time: string;
  reason: string;
  whyNow: string;
  summary: string;
  tag: string;
  rawContent: string;
  createdAt: string;
  updatedAt: string;
  nextReviewAt: string;
  recommendedSpaceId: string | null;
  sourceType: SourceType;
  active: boolean;
  status: MemoryStatus;
  reviewCount: number;
  lastReviewedAt: string | null;
  lastAction: ReviewActionType | null;
  visualTone: VisualTone;
};

export type SpaceMemoryReason = {
  label: string;
  title: string;
  detail: string;
};

export type MemorySearchCue = {
  label: string;
  detail: string;
};

export type MemorySearchMatch = {
  memory: MemoryItem;
  cues: MemorySearchCue[];
};

export type MemorySearchSnapshot = {
  headline: string;
  summary: string;
  chips: string[];
  suggestedQueries: string[];
  matches: MemorySearchMatch[];
};

export type SearchMatchedField =
  | "title"
  | "why"
  | "summary"
  | "tags"
  | "space"
  | "source";

export type SearchResult = {
  item: MemoryItem;
  matchReason: string;
  matchedField: SearchMatchedField;
};
