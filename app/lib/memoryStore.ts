export type MemoryStatus = "active" | "archived" | "deleted";

export type MemoryItem = {
  id: string;
  title: string;
  type: string;
  time: string;
  reason: string;
  summary: string;
  tag: string;
  rawContent: string;
  createdAt: string;
  status: MemoryStatus;
};

export type ReviewAction = {
  id: string;
  itemId: string;
  itemTitle: string;
  action: "project" | "card" | "later" | "useless";
  createdAt: string;
};

export type SmartSpace = {
  id: string;
  name: string;
  description: string;
  type: "manual" | "ai" | "pinned";
  icon: string;
  color: string;
  insightSummary: string;
  itemIds: string[];
  createdAt: string;
};

const STORAGE_KEY = "memorybox_items_v1";
const REVIEW_ACTIONS_KEY = "memorybox_review_actions_v1";
const SPACES_KEY = "memorybox_spaces_v1";

export const defaultMemories: MemoryItem[] = [
  {
    id: "1",
    title: "AI Agent 产品设计趋势",
    type: "Article",
    time: "3 天前保存",
    reason: "你可能关注 AI 如何在多步骤任务中记住上下文。",
    summary: "文章讨论 AI Agent 如何从单点工具变成多步骤工作流。",
    tag: "AI 产品",
    rawContent: "AI Agent 产品设计趋势相关资料",
    createdAt: new Date().toISOString(),
    status: "active",
  },
  {
    id: "2",
    title: "三端同步体验调研",
    type: "Research",
    time: "昨天保存",
    reason: "这可能和 MemoryBox 的 Web、Mobile、浏览器插件设计有关。",
    summary: "调研了多端保存、同步、复习提醒的体验路径。",
    tag: "产品调研",
    rawContent: "三端同步体验调研资料",
    createdAt: new Date().toISOString(),
    status: "active",
  },
  {
    id: "3",
    title: "每日复习机制案例",
    type: "Note",
    time: "7 天前保存",
    reason: "这条资料适合转成复习卡片，帮助你以后重新想起。",
    summary: "复习机制的关键不是提醒数量，而是提醒保存原因。",
    tag: "复习机制",
    rawContent: "每日复习机制案例",
    createdAt: new Date().toISOString(),
    status: "active",
  },
];

export const defaultSpaces: SmartSpace[] = [
  {
    id: "top-of-mind",
    name: "Top of Mind",
    description: "最近必须反复看到的灵感和重要资料。",
    type: "pinned",
    icon: "✦",
    color: "from-orange-100 via-pink-100 to-purple-100",
    insightSummary: "这里适合放近期最重要、最不想忘掉的资料。",
    itemIds: [],
    createdAt: new Date().toISOString(),
  },
  {
    id: "product-research",
    name: "产品调研",
    description: "竞品、用户痛点、PRD、AI 工作流相关资料。",
    type: "ai",
    icon: "◇",
    color: "from-blue-100 via-purple-100 to-orange-100",
    insightSummary: "这些资料可以帮助你沉淀产品机会、MVP 优先级和用户痛点。",
    itemIds: ["1", "2", "3"],
    createdAt: new Date().toISOString(),
  },
  {
    id: "interaction-inspiration",
    name: "交互灵感",
    description: "截图、卡片、动效、布局和视觉参考。",
    type: "manual",
    icon: "◐",
    color: "from-emerald-100 via-sky-100 to-purple-100",
    insightSummary: "这里适合放 UI、交互、卡片布局和动效参考。",
    itemIds: [],
    createdAt: new Date().toISOString(),
  },
  {
    id: "writing-materials",
    name: "写作素材",
    description: "观点、金句、案例和可用于文章的素材。",
    type: "manual",
    icon: "✎",
    color: "from-yellow-100 via-orange-100 to-pink-100",
    insightSummary: "这里适合放未来可以转成文章、脚本、观点表达的资料。",
    itemIds: [],
    createdAt: new Date().toISOString(),
  },
];

function isUrl(text: string) {
  return text.startsWith("http://") || text.startsWith("https://");
}

function createTitle(content: string) {
  if (isUrl(content)) {
    try {
      const url = new URL(content);
      return url.hostname.replace("www.", "");
    } catch {
      return "保存的网页";
    }
  }

  return content.length > 24 ? `${content.slice(0, 24)}...` : content;
}

function createSummary(content: string) {
  if (isUrl(content)) {
    return "这是你保存的网页链接。后续接入 AI 后，会自动抓取网页并生成摘要。";
  }

  return content.length > 60 ? `${content.slice(0, 60)}...` : content;
}

function normalizeMemory(memory: Partial<MemoryItem>): MemoryItem {
  return {
    id: memory.id ?? crypto.randomUUID(),
    title: memory.title ?? "未命名资料",
    type: memory.type ?? "Text",
    time: memory.time ?? "未知时间",
    reason: memory.reason ?? "暂无保存原因。",
    summary: memory.summary ?? "暂无摘要。",
    tag: memory.tag ?? "未分类",
    rawContent: memory.rawContent ?? "",
    createdAt: memory.createdAt ?? new Date().toISOString(),
    status: memory.status ?? "active",
  };
}

function normalizeSpace(space: Partial<SmartSpace>): SmartSpace {
  return {
    id: space.id ?? crypto.randomUUID(),
    name: space.name ?? "未命名空间",
    description: space.description ?? "暂无描述。",
    type: space.type ?? "manual",
    icon: space.icon ?? "□",
    color: space.color ?? "from-neutral-100 via-purple-100 to-sky-100",
    insightSummary: space.insightSummary ?? "暂无洞察。",
    itemIds: Array.isArray(space.itemIds) ? space.itemIds : [],
    createdAt: space.createdAt ?? new Date().toISOString(),
  };
}

function getAllStoredMemories(): MemoryItem[] {
  if (typeof window === "undefined") {
    return defaultMemories;
  }

  const saved = window.localStorage.getItem(STORAGE_KEY);

  if (!saved) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultMemories));
    return defaultMemories;
  }

  try {
    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) {
      return defaultMemories;
    }

    const normalized = parsed.map(normalizeMemory);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));

    return normalized;
  } catch {
    return defaultMemories;
  }
}

function saveAllMemories(memories: MemoryItem[]) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(memories));
}

function getAllStoredSpaces(): SmartSpace[] {
  if (typeof window === "undefined") {
    return defaultSpaces;
  }

  const saved = window.localStorage.getItem(SPACES_KEY);

  if (!saved) {
    window.localStorage.setItem(SPACES_KEY, JSON.stringify(defaultSpaces));
    return defaultSpaces;
  }

  try {
    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) {
      return defaultSpaces;
    }

    const normalized = parsed.map(normalizeSpace);
    window.localStorage.setItem(SPACES_KEY, JSON.stringify(normalized));

    return normalized;
  } catch {
    return defaultSpaces;
  }
}

function saveAllSpaces(spaces: SmartSpace[]) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(SPACES_KEY, JSON.stringify(spaces));
}

export function getMemories(): MemoryItem[] {
  return getAllStoredMemories().filter((memory) => memory.status === "active");
}

export function getArchivedMemories(): MemoryItem[] {
  return getAllStoredMemories().filter(
    (memory) => memory.status === "archived"
  );
}

export function addMemory(content: string): MemoryItem {
  const trimmedContent = content.trim();

  const newMemory: MemoryItem = {
    id: crypto.randomUUID(),
    title: createTitle(trimmedContent),
    type: isUrl(trimmedContent) ? "Article" : "Text",
    time: "刚刚保存",
    reason: isUrl(trimmedContent)
      ? "你可能想稍后重新查看这个网页。"
      : "你可能想保留这段想法，并在之后重新想起。",
    summary: createSummary(trimmedContent),
    tag: isUrl(trimmedContent) ? "网页" : "灵感",
    rawContent: trimmedContent,
    createdAt: new Date().toISOString(),
    status: "active",
  };

  const currentMemories = getAllStoredMemories();
  const nextMemories = [newMemory, ...currentMemories];

  saveAllMemories(nextMemories);

  return newMemory;
}

export function archiveMemory(id: string) {
  const memories = getAllStoredMemories();

  const nextMemories = memories.map((memory) =>
    memory.id === id ? { ...memory, status: "archived" as const } : memory
  );

  saveAllMemories(nextMemories);
}

export function restoreMemory(id: string) {
  const memories = getAllStoredMemories();

  const nextMemories = memories.map((memory) =>
    memory.id === id ? { ...memory, status: "active" as const } : memory
  );

  saveAllMemories(nextMemories);
}

export function deleteMemory(id: string) {
  const memories = getAllStoredMemories();

  const nextMemories = memories.map((memory) =>
    memory.id === id ? { ...memory, status: "deleted" as const } : memory
  );

  saveAllMemories(nextMemories);
}

export function getTodayReviewItems(): MemoryItem[] {
  const memories = getMemories();

  return memories.slice(0, 3);
}

export function saveReviewAction(
  item: MemoryItem,
  action: ReviewAction["action"]
) {
  if (typeof window === "undefined") {
    return;
  }

  const saved = window.localStorage.getItem(REVIEW_ACTIONS_KEY);
  const currentActions: ReviewAction[] = saved ? JSON.parse(saved) : [];

  const newAction: ReviewAction = {
    id: crypto.randomUUID(),
    itemId: item.id,
    itemTitle: item.title,
    action,
    createdAt: new Date().toISOString(),
  };

  const nextActions = [newAction, ...currentActions];

  window.localStorage.setItem(REVIEW_ACTIONS_KEY, JSON.stringify(nextActions));
}

export function getReviewActions(): ReviewAction[] {
  if (typeof window === "undefined") {
    return [];
  }

  const saved = window.localStorage.getItem(REVIEW_ACTIONS_KEY);

  if (!saved) {
    return [];
  }

  try {
    return JSON.parse(saved);
  } catch {
    return [];
  }
}

export function getMemoryById(id: string): MemoryItem | null {
  const memories = getAllStoredMemories();

  return (
    memories.find(
      (memory) => memory.id === id && memory.status !== "deleted"
    ) ?? null
  );
}

export function getRecommendedAction(memory: MemoryItem): string {
  if (memory.type === "Article") {
    return "建议加入产品调研，并在之后生成 3 张记忆卡片。";
  }

  if (memory.type === "Text") {
    return "建议把这段想法整理成写作素材或任务。";
  }

  if (memory.type === "Research") {
    return "建议加入 Smart Space，用于后续项目洞察。";
  }

  return "建议稍后复习，并判断是否值得长期保留。";
}

export function getSpaces(): SmartSpace[] {
  return getAllStoredSpaces();
}

export function getSpaceById(id: string): SmartSpace | null {
  const spaces = getAllStoredSpaces();

  return spaces.find((space) => space.id === id) ?? null;
}

export function addMemoryToSpace(spaceId: string, itemId: string) {
  const spaces = getAllStoredSpaces();

  const nextSpaces = spaces.map((space) => {
    if (space.id !== spaceId) {
      return space;
    }

    if (space.itemIds.includes(itemId)) {
      return space;
    }

    return {
      ...space,
      itemIds: [itemId, ...space.itemIds],
    };
  });

  saveAllSpaces(nextSpaces);
}

export function removeMemoryFromSpace(spaceId: string, itemId: string) {
  const spaces = getAllStoredSpaces();

  const nextSpaces = spaces.map((space) => {
    if (space.id !== spaceId) {
      return space;
    }

    return {
      ...space,
      itemIds: space.itemIds.filter((id) => id !== itemId),
    };
  });

  saveAllSpaces(nextSpaces);
}

export function getSpaceItems(spaceId: string): MemoryItem[] {
  const space = getSpaceById(spaceId);

  if (!space) {
    return [];
  }

  const memories = getMemories();

  return space.itemIds
    .map((id) => memories.find((memory) => memory.id === id))
    .filter(Boolean) as MemoryItem[];
}

export function getMemorySpaceNames(itemId: string): string[] {
  const spaces = getAllStoredSpaces();

  return spaces
    .filter((space) => space.itemIds.includes(itemId))
    .map((space) => space.name);
}

export function createCustomSpace(input: {
  name: string;
  description: string;
}): SmartSpace {
  const spaces = getAllStoredSpaces();

  const newSpace: SmartSpace = {
    id: crypto.randomUUID(),
    name: input.name.trim(),
    description: input.description.trim() || "用户自定义的项目空间。",
    type: "manual",
    icon: "□",
    color: "from-neutral-100 via-purple-100 to-sky-100",
    insightSummary: "这是你创建的自定义空间。后续可以让 AI 基于这里的资料生成项目洞察。",
    itemIds: [],
    createdAt: new Date().toISOString(),
  };

  const nextSpaces = [newSpace, ...spaces];

  saveAllSpaces(nextSpaces);

  return newSpace;
}

const DEFAULT_SPACE_IDS = [
  "top-of-mind",
  "product-research",
  "interaction-inspiration",
  "writing-materials",
];

export function updateSpace(
  spaceId: string,
  input: {
    name: string;
    description: string;
  }
): SmartSpace | null {
  const spaces = getAllStoredSpaces();

  const targetSpace = spaces.find((space) => space.id === spaceId);

  if (!targetSpace) {
    return null;
  }

  const updatedSpace: SmartSpace = {
    ...targetSpace,
    name: input.name.trim() || targetSpace.name,
    description: input.description.trim() || targetSpace.description,
  };

  const nextSpaces = spaces.map((space) =>
    space.id === spaceId ? updatedSpace : space
  );

  saveAllSpaces(nextSpaces);

  return updatedSpace;
}

export function deleteCustomSpace(spaceId: string): boolean {
  if (DEFAULT_SPACE_IDS.includes(spaceId)) {
    return false;
  }

  const spaces = getAllStoredSpaces();

  const targetSpace = spaces.find((space) => space.id === spaceId);

  if (!targetSpace) {
    return false;
  }

  const nextSpaces = spaces.filter((space) => space.id !== spaceId);

  saveAllSpaces(nextSpaces);

  return true;
}

export function isDefaultSpace(spaceId: string): boolean {
  return DEFAULT_SPACE_IDS.includes(spaceId);
}