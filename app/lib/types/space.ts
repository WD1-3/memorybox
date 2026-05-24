export type SmartSpaceType = "manual" | "ai" | "pinned";

export type SmartSpace = {
  id: string;
  name: string;
  description: string;
  type: SmartSpaceType;
  icon: string;
  color: string;
  insightSummary: string;
  signal: string;
  nextStep: string;
  itemIds: string[];
  createdAt: string;
};

export type SpaceCuratorSnapshot = {
  headline: string;
  summary: string;
  chips: string[];
  nextPrompt: string;
};

export type SpaceStats = {
  itemCount: number;
  activeItemCount: number;
  dueItemCount: number;
  recentAddedAt: string | null;
  recentAddedLabel: string;
};
