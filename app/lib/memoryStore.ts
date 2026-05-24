"use client";

import { useSyncExternalStore } from "react";
import type {
  AICuratorJob,
  AppSettings,
  MemoryActionLog,
  MemoryBoxState,
  MemoryCard,
  MemoryCardDifficulty,
  MemoryItem,
  MemoryStatus,
  MemoryTask,
  MemoryTaskStatus,
  ReviewAction,
  ReviewActionType,
  ReviewNextAction,
  ReviewProgress,
  ReviewScheduleOption,
  ReviewSession,
  ReviewSummary,
  SearchMatchedField,
  SearchResult,
  SmartSpace,
  SourceType,
  SpaceCuratorSnapshot,
  SpaceMemoryReason,
  SpaceStats,
  VisualTone,
  MemorySearchCue,
  MemorySearchMatch,
  MemorySearchSnapshot,
} from "./types";
import { MEMORYBOX_SCHEMA_VERSION } from "./types";
import {
  LEGACY_MEMORY_KEY,
  LEGACY_REVIEW_ACTIONS_KEY,
  LEGACY_SPACES_KEY,
  loadLegacyCollection,
  loadRawAppData,
  saveAppData,
} from "./store/storageClient";

export type {
  AICuratorJob,
  AppSettings,
  MemoryActionLog,
  MemoryBoxState,
  MemoryCard,
  MemoryCardDifficulty,
  MemoryItem,
  MemoryStatus,
  MemoryTask,
  MemoryTaskStatus,
  ReviewAction,
  ReviewActionType,
  ReviewNextAction,
  ReviewProgress,
  ReviewScheduleOption,
  ReviewSession,
  ReviewSummary,
  SearchMatchedField,
  SearchResult,
  SmartSpace,
  SourceType,
  SpaceCuratorSnapshot,
  SpaceMemoryReason,
  SpaceStats,
  VisualTone,
  MemorySearchCue,
  MemorySearchMatch,
  MemorySearchSnapshot,
};

const REVIEW_LATER_DAYS = 3;
const DEFAULT_SEED_NOW = Date.UTC(2026, 4, 24, 8, 0, 0);
const MEMORY_TASK_STATUSES: MemoryTaskStatus[] = ["todo", "doing", "done"];
const MEMORY_CARD_DIFFICULTIES: MemoryCardDifficulty[] = ["new", "easy", "again"];
const DEFAULT_SETTINGS: AppSettings = {
  theme: "apple-light",
  reviewDailyLimit: 3,
  backupReminderEnabled: true,
};

const DEFAULT_SPACE_IDS = [
  "top-of-mind",
  "product-research",
  "interaction-inspiration",
  "writing-materials",
];

const listeners = new Set<() => void>();
const SERVER_SNAPSHOT = createDefaultState();
let clientStateCache: MemoryBoxState | null = null;

function isInActiveFlow(memory: MemoryItem) {
  return memory.status === "active" && memory.active;
}

function createIsoOffset(hoursAgo: number) {
  return new Date(Date.now() - hoursAgo * 60 * 60 * 1000).toISOString();
}

function createIsoFromNow(hoursFromNow: number) {
  return new Date(Date.now() + hoursFromNow * 60 * 60 * 1000).toISOString();
}

function createSeedIsoOffset(hoursAgo: number) {
  return new Date(DEFAULT_SEED_NOW - hoursAgo * 60 * 60 * 1000).toISOString();
}

function createIsoDaysFromNow(daysFromNow: number) {
  return createIsoFromNow(daysFromNow * 24);
}

function isUrl(text: string) {
  return text.startsWith("http://") || text.startsWith("https://");
}

function trimText(text: string, maxLength: number) {
  return text.length > maxLength ? `${text.slice(0, maxLength)}...` : text;
}

function formatRelativeTime(isoString: string) {
  const diffHours = Math.max(
    1,
    Math.round((Date.now() - new Date(isoString).getTime()) / (60 * 60 * 1000))
  );

  if (diffHours < 24) {
    return `${diffHours} 小时前保存`;
  }

  const diffDays = Math.round(diffHours / 24);

  if (diffDays <= 2) {
    return diffDays === 1 ? "昨天保存" : "前天保存";
  }

  return `${diffDays} 天前保存`;
}

function formatReviewWindow(isoString: string) {
  const diffHours = Math.round(
    (new Date(isoString).getTime() - Date.now()) / (60 * 60 * 1000)
  );

  if (diffHours <= 0) {
    return "现在适合重新看一眼";
  }

  if (diffHours < 24) {
    return `${diffHours} 小时后再带回来`;
  }

  return `${Math.round(diffHours / 24)} 天后再带回来`;
}

function inferVisualTone(rawContent: string, reason: string): VisualTone {
  const joined = `${rawContent} ${reason}`.toLowerCase();

  if (joined.includes("ai") || joined.includes("agent")) {
    return "ocean";
  }

  if (joined.includes("写") || joined.includes("灵感") || joined.includes("创作")) {
    return "dawn";
  }

  if (joined.includes("交互") || joined.includes("界面") || joined.includes("设计")) {
    return "sage";
  }

  return "ink";
}

function inferSpaceId(rawContent: string, reason: string) {
  const joined = `${rawContent} ${reason}`.toLowerCase();

  if (
    joined.includes("产品") ||
    joined.includes("research") ||
    joined.includes("agent") ||
    joined.includes("ai")
  ) {
    return "product-research";
  }

  if (
    joined.includes("交互") ||
    joined.includes("设计") ||
    joined.includes("ui") ||
    joined.includes("动效")
  ) {
    return "interaction-inspiration";
  }

  if (
    joined.includes("写") ||
    joined.includes("观点") ||
    joined.includes("金句") ||
    joined.includes("表达")
  ) {
    return "writing-materials";
  }

  return "top-of-mind";
}

function inferTag(rawContent: string, reason: string) {
  const spaceId = inferSpaceId(rawContent, reason);

  if (spaceId === "product-research") {
    return "产品研究";
  }

  if (spaceId === "interaction-inspiration") {
    return "交互灵感";
  }

  if (spaceId === "writing-materials") {
    return "写作素材";
  }

  return "重要记忆";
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

  return trimText(content, 24);
}

function createSummary(content: string) {
  if (isUrl(content)) {
    return "已保存网页链接，后续会由 AI 补充关键摘要和适合回看的理由。";
  }

  return trimText(content, 72);
}

function createWhyNow(reason: string, recommendedSpaceId: string | null) {
  if (recommendedSpaceId === "product-research") {
    return "这条内容和你最近持续关注的产品研究主题靠得很近，现在适合决定是否沉淀进主题空间。";
  }

  if (recommendedSpaceId === "interaction-inspiration") {
    return "它和你最近收集的界面与交互灵感形成了连续信号，现在回看更容易产生下一步动作。";
  }

  if (recommendedSpaceId === "writing-materials") {
    return "它可能是未来表达或写作时会用到的一块材料，现在回看更容易判断要不要留下。";
  }

  return `你保存它的原因是“${reason}”，现在适合确认它是否值得继续留在你的记忆流里。`;
}

function getSpaceNameById(spaceId: string | null) {
  if (spaceId === "product-research") {
    return "产品研究";
  }

  if (spaceId === "interaction-inspiration") {
    return "交互灵感";
  }

  if (spaceId === "writing-materials") {
    return "写作素材";
  }

  return "Top of Mind";
}

function resolveSpaceDisplayName(
  spaceId: string | null,
  spaces?: SmartSpace[]
) {
  if (!spaceId) {
    return "Top of Mind";
  }

  return spaces?.find((space) => space.id === spaceId)?.name ?? getSpaceNameById(spaceId);
}

function createCaptureInsight(memory: MemoryItem, spaces?: SmartSpace[]) {
  return `AI 已先把它理解为「${memory.tag}」，推荐先进入「${resolveSpaceDisplayName(
    memory.recommendedSpaceId,
    spaces
  )}」相关主题，再在合适的时候带你回来复习。`;
}

export function getSpaceDisplayName(spaceId: string | null) {
  return resolveSpaceDisplayName(spaceId, readState().spaces);
}

function createMemory(input: {
  id?: string;
  content: string;
  reason?: string;
  title?: string;
  summary?: string;
  type?: string;
  createdAt?: string;
  status?: MemoryStatus;
  recommendedSpaceId?: string | null;
  whyNow?: string;
  sourceType?: SourceType;
  visualTone?: VisualTone;
  reviewCount?: number;
  lastReviewedAt?: string | null;
  lastAction?: ReviewActionType | null;
  nextReviewAt?: string;
  tag?: string;
}) {
  const content = input.content.trim();
  const reason =
    input.reason?.trim() ||
    (isUrl(content)
      ? "我想稍后重新理解这条内容和它的价值。"
      : "我不想让这个想法从手边滑走。");
  const recommendedSpaceId =
    input.recommendedSpaceId ?? inferSpaceId(content, reason);
  const createdAt = input.createdAt ?? new Date().toISOString();

  return normalizeMemory({
    id: input.id,
    title: input.title ?? createTitle(content),
    type: input.type ?? (isUrl(content) ? "Article" : "Note"),
    reason,
    summary: input.summary ?? createSummary(content),
    tag: input.tag ?? inferTag(content, reason),
    rawContent: content,
    createdAt,
    updatedAt: input.createdAt ?? createdAt,
    nextReviewAt: input.nextReviewAt ?? createIsoFromNow(18),
    recommendedSpaceId,
    whyNow: input.whyNow ?? createWhyNow(reason, recommendedSpaceId),
    sourceType: input.sourceType ?? (isUrl(content) ? "link" : "note"),
    status: input.status ?? "active",
    reviewCount: input.reviewCount ?? 0,
    lastReviewedAt: input.lastReviewedAt ?? null,
    lastAction: input.lastAction ?? null,
    visualTone: input.visualTone ?? inferVisualTone(content, reason),
  });
}

function createDefaultState(): MemoryBoxState {
  const memories: MemoryItem[] = [
    createMemory({
      id: "m-agent-trends",
      content: "AI Agent 产品设计趋势与上下文记忆机制",
      reason: "这和 MemoryBox 后续的产品路径很接近，我不想只收藏不消化。",
      summary:
        "一组关于 AI Agent 如何记住上下文、如何把工具升级成工作流的产品观察。",
      type: "Article",
      createdAt: createSeedIsoOffset(72),
      nextReviewAt: createSeedIsoOffset(6),
      recommendedSpaceId: "product-research",
      visualTone: "ocean",
    }),
    createMemory({
      id: "m-cross-device",
      content: "多端同步与轻量捕获体验调研",
      reason: "这会直接影响浏览器插件、Web 和移动端之间怎么形成闭环。",
      summary:
        "围绕浏览器保存、移动分享和后续提醒的体验链路做了一组跨端调研。",
      type: "Research",
      createdAt: createSeedIsoOffset(30),
      nextReviewAt: createSeedIsoOffset(2),
      recommendedSpaceId: "product-research",
      visualTone: "ink",
    }),
    createMemory({
      id: "m-review-ritual",
      content: "每日复习的关键不是提醒次数，而是提醒时刻和决策质量。",
      reason: "这是 MemoryBox 最想成立的价值点，我想反复确认它是否真的能打动人。",
      summary:
        "关于复习体验如何从“看见过”升级到“做出决定”的一条核心产品判断。",
      type: "Note",
      createdAt: createSeedIsoOffset(12),
      nextReviewAt: createSeedIsoOffset(1),
      recommendedSpaceId: "top-of-mind",
      visualTone: "dawn",
    }),
    createMemory({
      id: "m-ui-atmosphere",
      content: "私人、安静、温暖、有记忆感，不像后台。",
      reason: "这是新版 UI 气质的锚点，后面每个页面都应该能回到这句话。",
      summary:
        "一条关于 MemoryBox 视觉方向的界面原则，强调低压力和私人记忆空间感。",
      type: "Idea",
      createdAt: createSeedIsoOffset(8),
      nextReviewAt: createSeedIsoOffset(10),
      recommendedSpaceId: "interaction-inspiration",
      visualTone: "sage",
    }),
  ];

  const spaces: SmartSpace[] = [
    normalizeSpace({
      id: "top-of-mind",
      name: "Top of Mind",
      description: "被你一次次重新带回眼前的内容，属于最不想失去的记忆流。",
      type: "pinned",
      icon: "✦",
      color: "from-amber-200 via-rose-100 to-orange-100",
      insightSummary: "这些内容代表你现在最想守住的主题，适合继续打磨成长期方向。",
      signal: "最近最需要被反复看见",
      nextStep: "从这里挑一条，推进成更明确的项目或观点。",
      itemIds: ["m-review-ritual"],
    }),
    normalizeSpace({
      id: "product-research",
      name: "产品研究",
      description: "产品判断、用户问题、AI 工作流和跨端闭环都在这里汇集。",
      type: "ai",
      icon: "◌",
      color: "from-sky-200 via-cyan-100 to-stone-100",
      insightSummary: "你最近持续在追问：怎样让保存不只是积累，而是变成会回来的价值。",
      signal: "关于产品方向和工作流的长期主题",
      nextStep: "继续把关键记忆推进成可验证的产品假设。",
      itemIds: ["m-agent-trends", "m-cross-device"],
    }),
    normalizeSpace({
      id: "interaction-inspiration",
      name: "交互灵感",
      description: "界面气质、布局手感和动作反馈相关的内容被汇聚在这里。",
      type: "ai",
      icon: "△",
      color: "from-emerald-200 via-lime-100 to-stone-100",
      insightSummary: "你并不想做一个后台，而是想让产品有一种被静静保存的氛围。",
      signal: "界面和交互气质正在形成一致语言",
      nextStep: "把这些灵感收束成更稳定的页面框架和视觉决定。",
      itemIds: ["m-ui-atmosphere"],
    }),
    normalizeSpace({
      id: "writing-materials",
      name: "写作素材",
      description: "适合以后转成表达、写作或对外阐述的记忆材料。",
      type: "manual",
      icon: "✎",
      color: "from-amber-100 via-yellow-100 to-stone-100",
      insightSummary: "这里更适合承接将来会转成文案、观点或对外表达的内容。",
      signal: "适合沉淀为语言和表达",
      nextStep: "继续积累那些值得以后说清楚的话。",
      itemIds: [],
    }),
  ];

  return {
    memories,
    spaces,
    reviewActions: [],
    reviewSessions: [],
    memoryTasks: [],
    memoryCards: [],
    memoryActionLogs: [],
    aiCuratorJobs: memories.map((memory) => ({
      id: `job-${memory.id}`,
      memoryId: memory.id,
      kind: "capture",
      summary: createCaptureInsight(memory, spaces),
      status: "ready",
      createdAt: memory.createdAt,
    })),
    settings: { ...DEFAULT_SETTINGS },
    schemaVersion: MEMORYBOX_SCHEMA_VERSION,
  };
}

export function createSeedAppData() {
  return createDefaultState();
}

function normalizeMemory(memory: Partial<MemoryItem>): MemoryItem {
  const createdAt = memory.createdAt ?? new Date().toISOString();
  const updatedAt = memory.updatedAt ?? createdAt;
  const rawContent = memory.rawContent ?? "";
  const reason = memory.reason ?? "我不想让它从手边溜走。";
  const recommendedSpaceId =
    memory.recommendedSpaceId ?? inferSpaceId(rawContent, reason);

  return {
    id: memory.id ?? crypto.randomUUID(),
    title: memory.title ?? "未命名记忆",
    type: memory.type ?? "Note",
    time: formatRelativeTime(createdAt),
    reason,
    whyNow: memory.whyNow ?? createWhyNow(reason, recommendedSpaceId),
    summary: memory.summary ?? "还没有摘要。",
    tag: memory.tag ?? inferTag(rawContent, reason),
    rawContent,
    createdAt,
    updatedAt,
    nextReviewAt: memory.nextReviewAt ?? createIsoFromNow(18),
    recommendedSpaceId,
    sourceType: memory.sourceType ?? "note",
    active: memory.active ?? memory.status !== "archived",
    status: memory.status ?? "active",
    reviewCount: memory.reviewCount ?? 0,
    lastReviewedAt: memory.lastReviewedAt ?? null,
    lastAction: memory.lastAction ?? null,
    visualTone: memory.visualTone ?? inferVisualTone(rawContent, reason),
  };
}

function normalizeSpace(space: Partial<SmartSpace>): SmartSpace {
  return {
    id: space.id ?? crypto.randomUUID(),
    name: space.name ?? "未命名空间",
    description: space.description ?? "等待被定义的主题空间。",
    type: space.type ?? "manual",
    icon: space.icon ?? "◌",
    color: space.color ?? "from-stone-200 via-stone-100 to-neutral-100",
    insightSummary: space.insightSummary ?? "这里还没有形成新的洞察。",
    signal: space.signal ?? "等待更多记忆进入",
    nextStep: space.nextStep ?? "继续往这个主题里沉淀真正重要的内容。",
    itemIds: Array.isArray(space.itemIds) ? space.itemIds : [],
    createdAt: space.createdAt ?? new Date().toISOString(),
  };
}

function normalizeAction(action: Partial<ReviewAction>): ReviewAction {
  return {
    id: action.id ?? crypto.randomUUID(),
    sessionId: action.sessionId ?? null,
    itemId: action.itemId ?? "",
    itemTitle: action.itemTitle ?? "未命名记忆",
    action: action.action ?? "later",
    spaceId: action.spaceId ?? null,
    createdAt: action.createdAt ?? new Date().toISOString(),
  };
}

function normalizeSession(session: Partial<ReviewSession>): ReviewSession {
  return {
    id: session.id ?? crypto.randomUUID(),
    startedAt: session.startedAt ?? new Date().toISOString(),
    completedAt: session.completedAt ?? null,
    itemIds: Array.isArray(session.itemIds) ? session.itemIds : [],
    completedCount: session.completedCount ?? 0,
  };
}

function normalizeTask(task: Partial<MemoryTask>): MemoryTask {
  const createdAt = task.createdAt ?? new Date().toISOString();
  const rawStatus = task.status ?? "todo";
  const status = MEMORY_TASK_STATUSES.includes(rawStatus) ? rawStatus : "todo";

  return {
    id: task.id ?? crypto.randomUUID(),
    sourceMemoryId: task.sourceMemoryId ?? "",
    spaceId: task.spaceId ?? null,
    title: task.title?.trim() || "处理这条资料",
    description: task.description ?? "",
    status,
    createdAt,
    updatedAt: task.updatedAt ?? createdAt,
  };
}

function normalizeCard(card: Partial<MemoryCard>): MemoryCard {
  const createdAt = card.createdAt ?? new Date().toISOString();
  const rawDifficulty = card.difficulty ?? "new";
  const difficulty = MEMORY_CARD_DIFFICULTIES.includes(rawDifficulty)
    ? rawDifficulty
    : "new";

  return {
    id: card.id ?? crypto.randomUUID(),
    sourceMemoryId: card.sourceMemoryId ?? "",
    question: card.question?.trim() || "这条资料最值得记住的观点是什么？",
    answer: card.answer?.trim() || "还没有答案。",
    difficulty,
    nextReviewAt: card.nextReviewAt ?? createIsoDaysFromNow(1),
    createdAt,
    updatedAt: card.updatedAt ?? createdAt,
  };
}

function normalizeMemoryActionLog(log: Partial<MemoryActionLog>): MemoryActionLog {
  return {
    id: log.id ?? crypto.randomUUID(),
    itemId: log.itemId ?? "",
    action: log.action ?? "review_rescheduled",
    label: log.label ?? "记忆已更新",
    metadata: log.metadata,
    createdAt: log.createdAt ?? new Date().toISOString(),
  };
}

function normalizeState(state: Partial<MemoryBoxState>): MemoryBoxState {
  const settings = {
    ...DEFAULT_SETTINGS,
    ...(state.settings ?? {}),
    theme: "apple-light" as const,
  };

  return {
    memories: Array.isArray(state.memories)
      ? state.memories.map(normalizeMemory)
      : createDefaultState().memories,
    spaces: Array.isArray(state.spaces)
      ? state.spaces.map(normalizeSpace)
      : createDefaultState().spaces,
    reviewActions: Array.isArray(state.reviewActions)
      ? state.reviewActions.map(normalizeAction)
      : [],
    reviewSessions: Array.isArray(state.reviewSessions)
      ? state.reviewSessions.map(normalizeSession)
      : [],
    memoryTasks: Array.isArray(state.memoryTasks)
      ? state.memoryTasks.map(normalizeTask)
      : [],
    memoryCards: Array.isArray(state.memoryCards)
      ? state.memoryCards.map(normalizeCard)
      : [],
    memoryActionLogs: Array.isArray(state.memoryActionLogs)
      ? state.memoryActionLogs.map(normalizeMemoryActionLog)
      : [],
    aiCuratorJobs: Array.isArray(state.aiCuratorJobs)
      ? state.aiCuratorJobs.map((job) => ({
          id: job.id ?? crypto.randomUUID(),
          memoryId: job.memoryId ?? null,
          kind: job.kind ?? "capture",
          summary: job.summary ?? "AI 正在整理这条记忆。",
          status: "ready",
          createdAt: job.createdAt ?? new Date().toISOString(),
        }))
      : [],
    settings,
    schemaVersion:
      typeof state.schemaVersion === "number"
        ? Math.max(state.schemaVersion, MEMORYBOX_SCHEMA_VERSION)
        : MEMORYBOX_SCHEMA_VERSION,
    exportedAt: state.exportedAt,
  };
}

function migrateLegacyState(): MemoryBoxState | null {
  if (typeof window === "undefined") {
    return null;
  }

  const parsedMemories = loadLegacyCollection(LEGACY_MEMORY_KEY);
  const parsedSpaces = loadLegacyCollection(LEGACY_SPACES_KEY);
  const parsedActions = loadLegacyCollection(LEGACY_REVIEW_ACTIONS_KEY);

  if (!parsedMemories && !parsedSpaces && !parsedActions) {
    return null;
  }

  try {
    const memories = Array.isArray(parsedMemories)
      ? (parsedMemories as Partial<MemoryItem>[]).map((memory) =>
          createMemory({
            id: memory.id,
            content: memory.rawContent ?? memory.title ?? "",
            reason: memory.reason,
            title: memory.title,
            summary: memory.summary,
            type: memory.type,
            createdAt: memory.createdAt,
            status: memory.status,
            recommendedSpaceId: inferSpaceId(
              memory.rawContent ?? memory.title ?? "",
              memory.reason ?? ""
            ),
            nextReviewAt: memory.createdAt ?? createIsoOffset(24),
          })
        )
      : createDefaultState().memories;

    const spaces = Array.isArray(parsedSpaces)
      ? (parsedSpaces as Partial<SmartSpace>[]).map((space) => normalizeSpace(space))
      : createDefaultState().spaces;

    const reviewActions = Array.isArray(parsedActions)
      ? (parsedActions as Array<{ action?: string; [key: string]: unknown }>).map((action) =>
          normalizeAction({
            id: typeof action.id === "string" ? action.id : undefined,
            itemId: typeof action.itemId === "string" ? action.itemId : "",
            itemTitle:
              typeof action.itemTitle === "string" ? action.itemTitle : "未命名记忆",
            action:
              action.action === "project" || action.action === "card"
                ? "space"
                : action.action === "useless"
                  ? "archive"
                  : "later",
            createdAt:
              typeof action.createdAt === "string"
                ? action.createdAt
                : new Date().toISOString(),
          })
        )
      : [];

    return normalizeState({
      memories,
      spaces,
      reviewActions,
      reviewSessions: [],
      memoryTasks: [],
      memoryCards: [],
      memoryActionLogs: [],
      aiCuratorJobs: memories.map((memory) => ({
        id: `job-${memory.id}`,
        memoryId: memory.id,
        kind: "capture",
        summary: createCaptureInsight(memory, spaces),
        status: "ready",
        createdAt: memory.createdAt,
      })),
    });
  } catch {
    return createDefaultState();
  }
}

function getServerSnapshot() {
  return SERVER_SNAPSHOT;
}

function loadClientState(): MemoryBoxState {
  const saved = loadRawAppData();

  if (!saved) {
    const migratedState = migrateLegacyState() ?? createDefaultState();
    writeState(migratedState, false);
    return migratedState;
  }

  try {
    const normalized = normalizeState(saved as Partial<MemoryBoxState>);
    writeState(normalized, false);
    return normalized;
  } catch {
    const fallbackState = createDefaultState();
    writeState(fallbackState, false);
    return fallbackState;
  }
}

function readState(): MemoryBoxState {
  if (typeof window === "undefined") {
    return getServerSnapshot();
  }

  if (clientStateCache) {
    return clientStateCache;
  }

  clientStateCache = loadClientState();
  return clientStateCache;
}

function writeState(state: MemoryBoxState, shouldNotify = true) {
  clientStateCache = state;

  if (typeof window === "undefined") {
    return;
  }

  saveAppData(state);

  if (shouldNotify) {
    listeners.forEach((listener) => listener());
  }
}

function updateState(updater: (state: MemoryBoxState) => MemoryBoxState) {
  const nextState = normalizeState(updater(readState()));
  writeState(nextState);
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

function getActionCountForToday(actions: ReviewAction[]) {
  const today = new Date().toDateString();

  return actions.filter(
    (action) => new Date(action.createdAt).toDateString() === today
  ).length;
}

function getActionsForSessionFromState(state: MemoryBoxState, sessionId: string) {
  return state.reviewActions.filter((action) => action.sessionId === sessionId);
}

function getReviewSessionForDisplay(
  state: MemoryBoxState,
  dueItems = getDueReviewItems(state)
) {
  const today = new Date().toDateString();
  const sessionsToday = state.reviewSessions
    .filter((session) => new Date(session.startedAt).toDateString() === today)
    .sort(
      (left, right) =>
        new Date(right.startedAt).getTime() - new Date(left.startedAt).getTime()
    );
  const activeSession = sessionsToday.find((session) => session.completedAt === null);

  if (activeSession) {
    return activeSession;
  }

  if (dueItems.length === 0) {
    return sessionsToday[0] ?? null;
  }

  return null;
}

function getDueReviewItems(state: MemoryBoxState) {
  const activeMemories = state.memories.filter(isInActiveFlow);
  const now = Date.now();

  const sorted = [...activeMemories].sort((left, right) => {
    const dueDelta =
      new Date(left.nextReviewAt).getTime() - new Date(right.nextReviewAt).getTime();

    if (dueDelta !== 0) {
      return dueDelta;
    }

    return new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime();
  });

  const due = sorted.filter(
    (memory) => new Date(memory.nextReviewAt).getTime() <= now
  );

  return due.slice(0, 3);
}

function getSpaceTypePriority(space: SmartSpace) {
  if (space.type === "pinned") {
    return 2;
  }

  if (space.type === "ai") {
    return 1;
  }

  return 0;
}

function getFocusSpacesFromState(state: MemoryBoxState, limit = 3) {
  const activeMemoryIds = new Set(
    state.memories
      .filter(isInActiveFlow)
      .map((memory) => memory.id)
  );

  return [...state.spaces]
    .map((space) => ({
      ...space,
      activeCount: space.itemIds.filter((itemId) => activeMemoryIds.has(itemId)).length,
    }))
    .filter((space) => space.activeCount > 0)
    .sort((left, right) => {
      if (right.activeCount !== left.activeCount) {
        return right.activeCount - left.activeCount;
      }

      return getSpaceTypePriority(right) - getSpaceTypePriority(left);
    })
    .slice(0, limit)
    .map(({ activeCount, ...space }) => {
      void activeCount;
      return space;
    });
}

type ScoredMemorySearchCue = MemorySearchCue & {
  score: number;
};

type ScoredSearchResult = SearchResult & {
  score: number;
};

function hasSearchKeyword(query: string, keywords: string[]) {
  return keywords.some((keyword) => query.includes(keyword));
}

function getSearchTokens(query: string, state: MemoryBoxState) {
  const collected = new Set(
    query
      .split(/[\s,，。！？、/]+/)
      .map((part) => part.trim())
      .filter((part) => part.length >= 2)
  );

  const knownTerms = [
    ...state.spaces.map((space) => space.name.toLowerCase()),
    ...state.memories.map((memory) => memory.tag.toLowerCase()),
    ...state.memories.map((memory) => memory.type.toLowerCase()),
    "ai",
    "agent",
    "review",
    "today",
    "space",
    "产品研究",
    "产品",
    "调研",
    "交互灵感",
    "写作素材",
    "工作流",
    "机制",
    "三端",
    "跨端",
    "移动端",
    "记忆",
    "复习",
    "回看",
  ];

  knownTerms.forEach((term) => {
    if (term.length >= 2 && query.includes(term)) {
      collected.add(term);
    }
  });

  if (query.length >= 2 && collected.size === 0) {
    collected.add(query);
  }

  return [...collected];
}

function addSearchCue(
  cues: ScoredMemorySearchCue[],
  label: string,
  detail: string,
  score: number
) {
  const existing = cues.find((cue) => cue.label === label);

  if (!existing) {
    cues.push({ label, detail, score });
    return;
  }

  if (score > existing.score) {
    existing.detail = detail;
    existing.score = score;
  }
}

function compareMemoryRecency(left: MemoryItem, right: MemoryItem) {
  const leftTime = new Date(left.lastReviewedAt ?? left.updatedAt).getTime();
  const rightTime = new Date(right.lastReviewedAt ?? right.updatedAt).getTime();

  return rightTime - leftTime;
}

function getDefaultBrowseCues(
  memory: MemoryItem,
  spaces: SmartSpace[]
): MemorySearchCue[] {
  const spaceName = resolveSpaceDisplayName(memory.recommendedSpaceId, spaces);

  if (memory.lastAction === "space") {
    return [
      {
        label: "已经进入主题",
        detail: `最近一次 Review 已把它推进到「${spaceName}」，它现在更像长期主题的一部分，而不只是孤立收藏。`,
      },
      {
        label: "推荐去向",
        detail: `如果它再次回来，更适合看它和「${spaceName}」之间的关系。`,
      },
    ];
  }

  if (memory.lastAction === "later") {
    return [
      {
        label: "等待下次回归",
        detail: `它不是被跳过，而是被重新安排了时机。${formatReviewWindow(memory.nextReviewAt)}。`,
      },
      {
        label: "保存原因",
        detail: `你当时把它留下来，是因为「${trimText(memory.reason, 44)}」`,
      },
    ];
  }

  if (memory.lastReviewedAt) {
    return [
      {
        label: "最近被重新想起",
        detail: "它刚刚重新进入过你的眼前，适合继续判断它是不是该往一个更长期的主题里沉淀。",
      },
      {
        label: "推荐去向",
        detail: `AI 当前仍然更建议把它看作「${spaceName}」的一部分。`,
      },
    ];
  }

  return [
    {
      label: "AI 推荐去向",
      detail: `它从进入系统开始，就更靠近「${spaceName}」这条主题线。`,
    },
    {
      label: "保存原因",
      detail: `你先把它留了下来，因为「${trimText(memory.reason, 44)}」`,
    },
  ];
}

function getMemorySearchPrompts(state: MemoryBoxState) {
  void state;

  return ["AI 工作流", "复习机制", "三端统一", "产品调研", "写作素材"];
}

function createMemorySearchMatch(
  memory: MemoryItem,
  normalizedQuery: string,
  spaces: SmartSpace[]
): { match: MemorySearchMatch; score: number } | null {
  const cues: ScoredMemorySearchCue[] = [];

  if (!normalizedQuery) {
    return {
      match: {
        memory,
        cues: getDefaultBrowseCues(memory, spaces),
      },
      score: 1,
    };
  }

  const state: MemoryBoxState = {
    memories: [],
    spaces,
    reviewActions: [],
    reviewSessions: [],
    memoryTasks: [],
    memoryCards: [],
    memoryActionLogs: [],
    aiCuratorJobs: [],
    settings: { ...DEFAULT_SETTINGS },
    schemaVersion: MEMORYBOX_SCHEMA_VERSION,
  };
  const tokens = getSearchTokens(normalizedQuery, state);
  const spaceName = resolveSpaceDisplayName(memory.recommendedSpaceId, spaces).toLowerCase();
  const asksReason = hasSearchKeyword(normalizedQuery, [
    "为什么",
    "原因",
    "保存",
    "存下",
    "当时",
  ]);
  const asksReview = hasSearchKeyword(normalizedQuery, [
    "review",
    "复习",
    "回看",
    "重新想起",
    "今天",
    "现在",
  ]);
  const asksRecent = hasSearchKeyword(normalizedQuery, [
    "最近",
    "刚",
    "最新",
    "新",
  ]);
  const asksSpace = hasSearchKeyword(normalizedQuery, [
    "space",
    "主题",
    "去向",
    "放进",
    "加入",
    "归到",
  ]);
  const asksUnresolved = hasSearchKeyword(normalizedQuery, [
    "没决定",
    "未决定",
    "待判断",
    "还没放",
    "不确定",
  ]);
  const dueNow = new Date(memory.nextReviewAt).getTime() <= Date.now();
  const lastTouchedAt = new Date(memory.lastReviewedAt ?? memory.updatedAt).getTime();
  const touchedRecently = Date.now() - lastTouchedAt <= 72 * 60 * 60 * 1000;
  const tokensMatch = (value: string) => {
    const normalizedValue = value.toLowerCase();
    return tokens.some((token) => normalizedValue.includes(token));
  };

  if (tokensMatch(memory.title)) {
    addSearchCue(
      cues,
      "标题命中",
      `标题本身就在回应你的问题，最直接地提到了「${trimText(memory.title, 18)}」。`,
      9
    );
  }

  if (tokensMatch(memory.reason)) {
    addSearchCue(
      cues,
      "保存原因",
      `你当时留下它的理由里就有这条线索: 「${trimText(memory.reason, 48)}」`,
      8
    );
  }

  if (tokensMatch(memory.whyNow)) {
    addSearchCue(
      cues,
      "回看理由",
      `它今天会出现，不只是随机轮到，而是回看理由和你的搜索非常接近。`,
      7
    );
  }

  if (tokensMatch(`${memory.summary} ${memory.rawContent}`)) {
    addSearchCue(
      cues,
      "内容语境",
      `它的摘要和原始内容都在指向你现在想找的这条语义线。`,
      6
    );
  }

  if (tokensMatch(`${memory.tag} ${spaceName}`)) {
    addSearchCue(
      cues,
      "主题贴近",
      `它和「${resolveSpaceDisplayName(memory.recommendedSpaceId, spaces)}」这条主题线靠得很近。`,
      8
    );
  }

  if (tokensMatch(`${memory.type} ${memory.sourceType}`)) {
    addSearchCue(
      cues,
      "内容类型",
      `这条结果属于 ${memory.type}，和你当前的检索对象类型相符。`,
      5
    );
  }

  if (asksReason) {
    addSearchCue(
      cues,
      "保存动机",
      `如果你是在追问“我为什么存下它”，这条记忆保留了清楚的动机: 「${trimText(
        memory.reason,
        44
      )}」`,
      4
    );
  }

  if (asksReview && dueNow) {
    addSearchCue(
      cues,
      "现在适合回看",
      `它本来就处在该回来的窗口里。${formatReviewWindow(memory.nextReviewAt)}。`,
      6
    );
  } else if (asksReview && memory.lastReviewedAt) {
    addSearchCue(
      cues,
      "已经进过 Review",
      "它已经经过至少一次 Review 判断，适合和当前问题一起重新对照。",
      5
    );
  }

  if (asksRecent && touchedRecently) {
    addSearchCue(
      cues,
      "最近靠前",
      "这条记忆在最近几天刚被保存、判断，或者重新带回眼前，更容易跟上你当前的思路。",
      5
    );
  }

  if (asksSpace && memory.recommendedSpaceId) {
    addSearchCue(
      cues,
      "推荐去向",
      `AI 当前更建议把它推进到「${resolveSpaceDisplayName(
        memory.recommendedSpaceId,
        spaces
      )}」。`,
      6
    );
  }

  if (asksUnresolved && memory.lastAction !== "space") {
    addSearchCue(
      cues,
      "仍待判断",
      memory.lastAction === "later"
        ? "它上一次只是被重新安排了时机，还没有真正决定最终去向。"
        : "它还没有被正式推进进某个长期主题，现在正适合做判断。",
      6
    );
  }

  if (cues.length === 0) {
    return null;
  }

  const sortedCues = [...cues].sort((left, right) => right.score - left.score);

  return {
    match: {
      memory,
      cues: sortedCues.map(({ label, detail }) => ({ label, detail })),
    },
    score: sortedCues.reduce((total, cue) => total + cue.score, 0),
  };
}

function createSearchResult(
  memory: MemoryItem,
  normalizedQuery: string,
  spaces: SmartSpace[]
): ScoredSearchResult | null {
  const searchState: MemoryBoxState = {
    memories: [memory],
    spaces,
    reviewActions: [],
    reviewSessions: [],
    memoryTasks: [],
    memoryCards: [],
    memoryActionLogs: [],
    aiCuratorJobs: [],
    settings: { ...DEFAULT_SETTINGS },
    schemaVersion: MEMORYBOX_SCHEMA_VERSION,
  };
  const tokens = getSearchTokens(normalizedQuery, searchState);
  const recommendedSpaceName = resolveSpaceDisplayName(
    memory.recommendedSpaceId,
    spaces
  );
  const joinedSpaceNames = spaces
    .filter((space) => space.itemIds.includes(memory.id))
    .map((space) => space.name);
  const spaceNames = [recommendedSpaceName, ...joinedSpaceNames];
  const sourceText = `${memory.sourceType} ${memory.type} ${memory.rawContent}`;
  const candidates: Array<{
    field: SearchMatchedField;
    value: string;
    reason: (term: string) => string;
    score: number;
  }> = [
    {
      field: "title",
      value: memory.title,
      reason: (term) => `标题中包含「${term}」`,
      score: 6,
    },
    {
      field: "why",
      value: `${memory.reason} ${memory.whyNow}`,
      reason: (term) => `保存原因中提到了「${term}」`,
      score: 5,
    },
    {
      field: "summary",
      value: `${memory.summary} ${memory.rawContent}`,
      reason: (term) => `摘要中提到了「${term}」`,
      score: 4,
    },
    {
      field: "tags",
      value: memory.tag,
      reason: (term) => `标签匹配「${term}」`,
      score: 4,
    },
    {
      field: "space",
      value: spaceNames.join(" "),
      reason: (term) =>
        `属于「${spaceNames.find((name) => name.toLowerCase().includes(term)) ?? recommendedSpaceName}」空间`,
      score: 5,
    },
    {
      field: "source",
      value: sourceText,
      reason: (term) => `来源或原始内容中包含「${term}」`,
      score: 3,
    },
  ];

  let matchedTerm = normalizedQuery;
  const match = candidates.find((candidate) => {
    const normalizedValue = candidate.value.toLowerCase();
    const token = tokens.find((entry) => normalizedValue.includes(entry));

    if (!token) {
      return false;
    }

    matchedTerm = token;
    return true;
  });

  if (!match) {
    return null;
  }

  return {
    item: memory,
    matchReason: match.reason(matchedTerm),
    matchedField: match.field,
    score: match.score + new Date(memory.updatedAt).getTime() / 10_000_000_000_000,
  };
}

function getSpaceItemsFromState(state: MemoryBoxState, spaceId: string) {
  const space = state.spaces.find((entry) => entry.id === spaceId);

  if (!space) {
    return [];
  }

  const itemIds = new Set(space.itemIds);
  const items = state.memories.filter(
    (memory) =>
      memory.status !== "deleted" &&
      (itemIds.has(memory.id) || memory.recommendedSpaceId === spaceId)
  );

  return items.sort((left, right) => {
    const leftAction = state.reviewActions.find(
      (action) => action.itemId === left.id && action.spaceId === spaceId
    );
    const rightAction = state.reviewActions.find(
      (action) => action.itemId === right.id && action.spaceId === spaceId
    );
    const leftTime = new Date(leftAction?.createdAt ?? left.updatedAt).getTime();
    const rightTime = new Date(rightAction?.createdAt ?? right.updatedAt).getTime();

    return rightTime - leftTime;
  });
}

function resolveMemorySpaceId(
  spaces: SmartSpace[],
  memory: MemoryItem,
  excludedSpaceId?: string
) {
  const joinedSpace = spaces.find(
    (space) => space.id !== excludedSpaceId && space.itemIds.includes(memory.id)
  );

  if (joinedSpace) {
    return joinedSpace.id;
  }

  const inferredSpaceId = inferSpaceId(memory.rawContent, memory.reason);

  if (spaces.some((space) => space.id === inferredSpaceId)) {
    return inferredSpaceId;
  }

  return spaces[0]?.id ?? null;
}

function ensureSession(state: MemoryBoxState, itemIds: string[]) {
  const today = new Date().toDateString();
  const activeSession = state.reviewSessions.find(
    (session) =>
      new Date(session.startedAt).toDateString() === today &&
      session.completedAt === null
  );

  if (activeSession) {
    return activeSession;
  }

  const session: ReviewSession = normalizeSession({
    startedAt: new Date().toISOString(),
    completedAt: null,
    itemIds,
    completedCount: 0,
  });

  state.reviewSessions = [session, ...state.reviewSessions];

  return session;
}

export function useMemoryBoxState() {
  return useSyncExternalStore(subscribe, readState, getServerSnapshot);
}

export function getMemories() {
  return readState().memories.filter(isInActiveFlow);
}

export function getArchivedMemories() {
  return readState().memories.filter((memory) => memory.status === "archived");
}

export function getTodayReviewItems() {
  return getDueReviewItems(readState());
}

export function getReviewActions() {
  return readState().reviewActions;
}

export function getRecentReviewActions(limit = 3) {
  return readState().reviewActions.slice(0, limit);
}

export function getCurrentReviewSessionActions(limit = 3) {
  const state = readState();
  const session = getReviewSessionForDisplay(state);

  if (!session) {
    const today = new Date().toDateString();

    return state.reviewActions
      .filter(
        (action) =>
          action.sessionId === null &&
          new Date(action.createdAt).toDateString() === today
      )
      .slice(0, limit);
  }

  return getActionsForSessionFromState(state, session.id).slice(0, limit);
}

export function getReviewSummary(actions: ReviewAction[]): ReviewSummary {
  return {
    total: actions.length,
    addedToSpace: actions.filter((action) => action.action === "space").length,
    reviewLater: actions.filter((action) => action.action === "later").length,
    removedFromFlow: actions.filter((action) => action.action === "archive").length,
    actions,
  };
}

function isHighValueMemory(memory: MemoryItem) {
  const joined = `${memory.title} ${memory.summary} ${memory.reason} ${memory.tag}`;

  return (
    memory.recommendedSpaceId === "product-research" ||
    memory.reviewCount > 0 ||
    /高价值|核心|重要|PRD|AI|产品|设计/i.test(joined)
  );
}

function isKnowledgeMemory(memory: MemoryItem) {
  const joined = `${memory.title} ${memory.summary} ${memory.reason} ${memory.tag}`;

  return /知识管理|AI|PRD/i.test(joined);
}

export function getReviewNextActions(actions: ReviewAction[]): ReviewNextAction[] {
  const state = readState();
  const nextActions: ReviewNextAction[] = [];
  const seen = new Set<string>();

  for (const action of actions) {
    if (action.action !== "space") {
      continue;
    }

    const memory = state.memories.find((item) => item.id === action.itemId);

    if (!memory) {
      continue;
    }

    if (isHighValueMemory(memory)) {
      const id = `${memory.id}-task`;
      seen.add(id);
      nextActions.push({
        id,
        itemId: memory.id,
        type: "create_task",
        title: `把《${memory.title}》转为任务`,
        reason: "这条资料已经被加入 Space，说明它不只是值得保存，还可能值得推进成下一步行动。",
      });
    }

    if (isKnowledgeMemory(memory)) {
      const id = `${memory.id}-card`;

      if (!seen.has(id)) {
        seen.add(id);
        nextActions.push({
          id,
          itemId: memory.id,
          type: "create_card",
          title: `把《${memory.title}》生成记忆卡片`,
          reason: "它包含知识管理、AI 或 PRD 相关信号，更适合长期复习，而不是只放在 Memory 里。",
        });
      }
    }
  }

  return nextActions.slice(0, 3);
}

export function getMemoryReviewActions(itemId: string) {
  return readState().reviewActions.filter((action) => action.itemId === itemId);
}

export function getReviewSessions() {
  return readState().reviewSessions;
}

export function getReviewProgress(): ReviewProgress {
  const state = readState();
  const dueItems = getDueReviewItems(state);
  const session = getReviewSessionForDisplay(state, dueItems);
  const completed = session
    ? getActionsForSessionFromState(state, session.id).length
    : 0;
  const total = session?.itemIds.length ?? dueItems.length;

  return {
    completed,
    total,
    remaining: dueItems.length,
  };
}

export function getSpaces() {
  return readState().spaces;
}

export function getSpaceById(id: string) {
  return readState().spaces.find((space) => space.id === id) ?? null;
}

export function getMemoryById(id: string) {
  return readState().memories.find((memory) => memory.id === id) ?? null;
}

export function getSpaceItems(spaceId: string) {
  return getSpaceItemsFromState(readState(), spaceId);
}

export function getItemsBySpace(spaceId: string) {
  return getSpaceItems(spaceId);
}

export function getSpaceStats(spaceId: string): SpaceStats {
  const state = readState();
  const items = getSpaceItemsFromState(state, spaceId);
  const activeItems = items.filter(isInActiveFlow);
  const now = Date.now();
  const dueItemCount = activeItems.filter(
    (memory) => new Date(memory.nextReviewAt).getTime() <= now
  ).length;
  const relatedActions = state.reviewActions.filter(
    (action) => action.spaceId === spaceId
  );
  const recentAddedAt =
    relatedActions[0]?.createdAt ??
    activeItems
      .map((memory) => memory.updatedAt)
      .sort((left, right) => new Date(right).getTime() - new Date(left).getTime())[0] ??
    null;

  return {
    itemCount: items.length,
    activeItemCount: activeItems.length,
    dueItemCount,
    recentAddedAt,
    recentAddedLabel: recentAddedAt
      ? new Date(recentAddedAt).toLocaleString("zh-CN", {
          month: "numeric",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
      : "还没有资料进入",
  };
}

export function getMemorySpaceNames(itemId: string) {
  return readState().spaces
    .filter((space) => space.itemIds.includes(itemId))
    .map((space) => space.name);
}

export function getRecommendedSpace(memory: MemoryItem) {
  const spaces = readState().spaces;

  return (
    spaces.find((space) => space.id === memory.recommendedSpaceId) ?? spaces[0] ?? null
  );
}

export function addMemory(content: string, reason = "") {
  const nextMemory = createMemory({
    content,
    reason,
    nextReviewAt: createIsoFromNow(REVIEW_LATER_DAYS * 24),
  });

  updateState((state) => ({
    ...state,
    memories: [nextMemory, ...state.memories],
    aiCuratorJobs: [
      {
        id: `job-${nextMemory.id}`,
        memoryId: nextMemory.id,
        kind: "capture",
        summary: createCaptureInsight(nextMemory, state.spaces),
        status: "ready",
        createdAt: new Date().toISOString(),
      },
      ...state.aiCuratorJobs,
    ],
  }));

  return nextMemory;
}

export function archiveMemory(id: string) {
  updateState((state) => {
    const item = state.memories.find((memory) => memory.id === id);

    if (!item) {
      return state;
    }

    return {
      ...state,
      memories: state.memories.map((memory) =>
        memory.id === id
          ? normalizeMemory({
              ...memory,
              active: false,
              status: "archived",
              updatedAt: new Date().toISOString(),
            })
          : memory
      ),
      memoryActionLogs: appendMemoryActionLog(state.memoryActionLogs, {
        itemId: id,
        action: "archived",
        label: "归档记忆",
      }),
    };
  });
}

export function restoreMemory(id: string) {
  restoreMemoryToFlow(id);
}

export function deleteMemory(id: string) {
  updateState((state) => ({
    ...state,
    memories: state.memories.map((memory) =>
      memory.id === id
        ? normalizeMemory({
            ...memory,
            status: "deleted",
            updatedAt: new Date().toISOString(),
          })
        : memory
    ),
  }));
}

export function addMemoryToSpace(spaceId: string, itemId: string) {
  setMemorySpace(itemId, spaceId);
}

export function getMemoryItems() {
  return getMemories();
}

export function createMemoryItem(input: { rawInput: string; reason?: string }) {
  return addMemory(input.rawInput, input.reason ?? "");
}

export function updateMemoryItem(itemId: string, patch: Partial<MemoryItem>) {
  updateState((state) => ({
    ...state,
    memories: state.memories.map((memory) =>
      memory.id === itemId
        ? normalizeMemory({
            ...memory,
            ...patch,
            updatedAt: new Date().toISOString(),
          })
        : memory
    ),
  }));

  return readState().memories;
}

export function getMemoryItemById(itemId: string) {
  return getMemoryById(itemId);
}

export function getMemoryTasks() {
  return readState().memoryTasks;
}

export function getTasksByMemoryId(memoryId: string) {
  return readState().memoryTasks.filter((task) => task.sourceMemoryId === memoryId);
}

export function createMemoryTask(input: {
  sourceMemoryId: string;
  title: string;
  description: string;
  spaceId?: string | null;
}) {
  const sourceMemory = getMemoryItemById(input.sourceMemoryId);
  const nextTask = normalizeTask({
    sourceMemoryId: input.sourceMemoryId,
    title: input.title,
    description: input.description,
    spaceId: input.spaceId ?? sourceMemory?.recommendedSpaceId ?? null,
    status: "todo",
  });

  updateState((state) => ({
    ...state,
    memoryTasks: [nextTask, ...state.memoryTasks],
    memoryActionLogs: appendMemoryActionLog(state.memoryActionLogs, {
      itemId: nextTask.sourceMemoryId,
      action: "task_created",
      label: `转为任务：${nextTask.title}`,
      metadata: { taskId: nextTask.id },
    }),
  }));

  return nextTask;
}

export function updateMemoryTask(taskId: string, patch: Partial<MemoryTask>) {
  updateState((state) => ({
    ...state,
    memoryTasks: state.memoryTasks.map((task) =>
      task.id === taskId
        ? normalizeTask({
            ...task,
            ...patch,
            updatedAt: new Date().toISOString(),
          })
        : task
    ),
  }));

  return readState().memoryTasks;
}

export function getMemoryCards() {
  return readState().memoryCards;
}

export function getCardsByMemoryId(memoryId: string) {
  return readState().memoryCards.filter((card) => card.sourceMemoryId === memoryId);
}

export function createMemoryCard(input: {
  sourceMemoryId: string;
  question: string;
  answer: string;
}) {
  const nextCard = normalizeCard({
    sourceMemoryId: input.sourceMemoryId,
    question: input.question,
    answer: input.answer,
    difficulty: "new",
    nextReviewAt: createIsoDaysFromNow(1),
  });

  updateState((state) => ({
    ...state,
    memoryCards: [nextCard, ...state.memoryCards],
    memoryActionLogs: appendMemoryActionLog(state.memoryActionLogs, {
      itemId: nextCard.sourceMemoryId,
      action: "card_created",
      label: `生成记忆卡片：${nextCard.question}`,
      metadata: { cardId: nextCard.id },
    }),
  }));

  return nextCard;
}

export function updateMemoryCard(cardId: string, patch: Partial<MemoryCard>) {
  updateState((state) => ({
    ...state,
    memoryCards: state.memoryCards.map((card) =>
      card.id === cardId
        ? normalizeCard({
            ...card,
            ...patch,
            updatedAt: new Date().toISOString(),
          })
        : card
    ),
  }));

  return readState().memoryCards;
}

export function recordMemoryActionLog(log: Partial<MemoryActionLog>) {
  updateState((state) => ({
    ...state,
    memoryActionLogs: [normalizeMemoryActionLog(log), ...state.memoryActionLogs],
  }));
}

export function getMemoryActionLogs(itemId: string) {
  return readState().memoryActionLogs.filter((log) => log.itemId === itemId);
}

function appendMemoryActionLog(
  logs: MemoryActionLog[],
  log: Omit<MemoryActionLog, "id" | "createdAt">
) {
  return [
    normalizeMemoryActionLog({
      ...log,
      createdAt: new Date().toISOString(),
    }),
    ...logs,
  ];
}

export function setMemorySpace(itemId: string, spaceId: string) {
  updateState((state) => {
    const item = state.memories.find((memory) => memory.id === itemId);
    const space = state.spaces.find((entry) => entry.id === spaceId);

    if (!item || !space) {
      return state;
    }

    return {
      ...state,
      memories: state.memories.map((memory) =>
        memory.id === itemId
          ? normalizeMemory({
              ...memory,
              recommendedSpaceId: spaceId,
              active: true,
              status: memory.status === "archived" ? "active" : memory.status,
              updatedAt: new Date().toISOString(),
            })
          : memory
      ),
      spaces: state.spaces.map((entry) =>
        entry.id === spaceId
          ? normalizeSpace({
              ...entry,
              itemIds: entry.itemIds.includes(itemId)
                ? entry.itemIds
                : [itemId, ...entry.itemIds],
            })
          : normalizeSpace({
              ...entry,
              itemIds: entry.itemIds.filter((currentId) => currentId !== itemId),
            })
      ),
      memoryActionLogs: appendMemoryActionLog(state.memoryActionLogs, {
        itemId,
        action: "space_changed",
        label: `加入 Space：${space.name}`,
        metadata: { spaceId, spaceName: space.name },
      }),
    };
  });
}

function getReviewSchedulePatch(option: ReviewScheduleOption) {
  if (option === "today") {
    return {
      nextReviewAt: createIsoOffset(1),
      active: true,
      label: "重新安排复习：今天",
    };
  }

  if (option === "off") {
    return {
      nextReviewAt: createIsoFromNow(365 * 24),
      active: false,
      label: "不再主动提醒",
    };
  }

  const days = option === "3d" ? 3 : option === "7d" ? 7 : 30;

  return {
    nextReviewAt: createIsoFromNow(days * 24),
    active: true,
    label: `重新安排复习：${days} 天后`,
  };
}

export function rescheduleMemory(itemId: string, option: ReviewScheduleOption) {
  updateState((state) => {
    const item = state.memories.find((memory) => memory.id === itemId);

    if (!item) {
      return state;
    }

    const patch = getReviewSchedulePatch(option);

    return {
      ...state,
      memories: state.memories.map((memory) =>
        memory.id === itemId
          ? normalizeMemory({
              ...memory,
              active: patch.active,
              status: memory.status === "archived" ? "active" : memory.status,
              nextReviewAt: patch.nextReviewAt,
              lastAction: option === "off" ? memory.lastAction : "later",
              whyNow:
                option === "off"
                  ? "你选择了不再主动提醒。它仍然保存在记忆里，但不会进入每日复习流。"
                  : `你手动把它安排到${option === "today" ? "今天" : patch.label.replace("重新安排复习：", "")}重新出现。`,
              updatedAt: new Date().toISOString(),
            })
          : memory
      ),
      memoryActionLogs: appendMemoryActionLog(state.memoryActionLogs, {
        itemId,
        action: "review_rescheduled",
        label: patch.label,
        metadata: { option },
      }),
    };
  });
}

export function reviewLater(itemId: string, days = REVIEW_LATER_DAYS) {
  updateMemoryItem(itemId, {
    nextReviewAt: createIsoFromNow(days * 24),
    lastAction: "later",
    lastReviewedAt: new Date().toISOString(),
  });
}

export function removeFromActiveFlow(itemId: string) {
  updateState((state) => {
    const item = state.memories.find((memory) => memory.id === itemId);

    if (!item) {
      return state;
    }

    return {
      ...state,
      memories: state.memories.map((memory) =>
        memory.id === itemId
          ? normalizeMemory({
              ...memory,
              active: false,
              updatedAt: new Date().toISOString(),
            })
          : memory
      ),
      memoryActionLogs: appendMemoryActionLog(state.memoryActionLogs, {
        itemId,
        action: "removed_from_flow",
        label: "移出主动记忆流",
      }),
    };
  });
}

export function removeMemoryFromFlow(itemId: string) {
  removeFromActiveFlow(itemId);
}

export function restoreMemoryToFlow(itemId: string) {
  updateState((state) => {
    const item = state.memories.find((memory) => memory.id === itemId);

    if (!item) {
      return state;
    }

    return {
      ...state,
      memories: state.memories.map((memory) =>
        memory.id === itemId
          ? normalizeMemory({
              ...memory,
              active: true,
              status: memory.status === "archived" ? "active" : memory.status,
              nextReviewAt: createIsoOffset(1),
              updatedAt: new Date().toISOString(),
            })
          : memory
      ),
      memoryActionLogs: appendMemoryActionLog(state.memoryActionLogs, {
        itemId,
        action: "restored_to_flow",
        label: "恢复主动记忆流",
      }),
    };
  });
}

export function recordReviewAction(action: ReviewAction) {
  updateState((state) => ({
    ...state,
    reviewActions: [normalizeAction(action), ...state.reviewActions],
  }));
}

export function getAppData() {
  return readState();
}

export function setAppData(data: Partial<MemoryBoxState>) {
  const nextState = normalizeState(data);
  writeState(nextState);
  return nextState;
}

export function resetDemoData() {
  const nextState = createDefaultState();
  writeState(nextState);
  return nextState;
}

export function exportAppData() {
  const exportedState = normalizeState({
    ...readState(),
    settings: {
      ...readState().settings,
      lastExportedAt: new Date().toISOString(),
    },
    schemaVersion: MEMORYBOX_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
  });

  writeState(exportedState);

  return JSON.stringify(exportedState, null, 2);
}

export function importAppData(json: string) {
  try {
    const parsed = JSON.parse(json);
    const nextState = normalizeState(parsed);
    writeState(nextState);
    return nextState;
  } catch {
    throw new Error("文件格式不正确，请选择 MemoryBox 导出的 JSON 文件。");
  }
}

export function getDataStats() {
  const state = readState();

  return {
    memories: state.memories.length,
    activeMemories: state.memories.filter(isInActiveFlow).length,
    spaces: state.spaces.length,
    tasks: state.memoryTasks.length,
    cards: state.memoryCards.length,
    archived: state.memories.filter((memory) => memory.status === "archived")
      .length,
    reviewActions: state.reviewActions.length,
    schemaVersion: state.schemaVersion,
    lastExportedAt: state.settings.lastExportedAt ?? null,
  };
}

export function getSmartSpaces() {
  return getSpaces();
}

export function searchMemories(query: string): SearchResult[] {
  const state = readState();
  const normalizedQuery = query.trim().toLowerCase();

  if (!normalizedQuery) {
    return [];
  }

  return state.memories
    .filter(isInActiveFlow)
    .map((memory) => createSearchResult(memory, normalizedQuery, state.spaces))
    .filter(Boolean)
    .sort((left, right) => right!.score - left!.score)
    .map((result) => {
      const { score, ...searchResult } = result!;
      void score;
      return searchResult;
    });
}

export function removeMemoryFromSpace(spaceId: string, itemId: string) {
  updateState((state) => {
    const nextSpaces = state.spaces.map((space) =>
      space.id === spaceId
        ? normalizeSpace({
            ...space,
            itemIds: space.itemIds.filter((currentId) => currentId !== itemId),
          })
        : space
    );

    return {
      ...state,
      memories: state.memories.map((memory) =>
        memory.id === itemId && memory.recommendedSpaceId === spaceId
          ? normalizeMemory({
              ...memory,
              recommendedSpaceId: resolveMemorySpaceId(nextSpaces, memory, spaceId),
              updatedAt: new Date().toISOString(),
            })
          : memory
      ),
      spaces: nextSpaces,
    };
  });
}

export function createCustomSpace(input: { name: string; description: string }) {
  const nextSpace = normalizeSpace({
    name: input.name.trim(),
    description: input.description.trim() || "用户手动创建的私人主题空间。",
    type: "manual",
    icon: "✎",
    color: "from-stone-200 via-stone-100 to-neutral-100",
    insightSummary: "这个空间会随着更多记忆进入，慢慢形成你自己的主题视角。",
    signal: "由你主动命名的主题容器",
    nextStep: "继续加入真正值得长期保留的内容。",
    itemIds: [],
  });

  updateState((state) => ({
    ...state,
    spaces: [nextSpace, ...state.spaces],
  }));

  return nextSpace;
}

export function updateSpace(
  spaceId: string,
  input: { name: string; description: string }
) {
  let updatedSpace: SmartSpace | null = null;

  updateState((state) => ({
    ...state,
    spaces: state.spaces.map((space) => {
      if (space.id !== spaceId) {
        return space;
      }

      updatedSpace = normalizeSpace({
        ...space,
        name: input.name.trim() || space.name,
        description: input.description.trim() || space.description,
      });

      return updatedSpace;
    }),
  }));

  return updatedSpace;
}

export function deleteCustomSpace(spaceId: string) {
  if (DEFAULT_SPACE_IDS.includes(spaceId)) {
    return false;
  }

  const space = getSpaceById(spaceId);

  if (!space) {
    return false;
  }

  updateState((state) => {
    const nextSpaces = state.spaces.filter((entry) => entry.id !== spaceId);

    return {
      ...state,
      memories: state.memories.map((memory) =>
        memory.recommendedSpaceId === spaceId
          ? normalizeMemory({
              ...memory,
              recommendedSpaceId: resolveMemorySpaceId(nextSpaces, memory, spaceId),
              updatedAt: new Date().toISOString(),
            })
          : memory
      ),
      spaces: nextSpaces,
    };
  });

  return true;
}

export function isDefaultSpace(spaceId: string) {
  return DEFAULT_SPACE_IDS.includes(spaceId);
}

export function reviewMemory(
  itemId: string,
  action: ReviewActionType,
  input?: { spaceId?: string | null }
) {
  updateState((state) => {
    const item = state.memories.find((memory) => memory.id === itemId);

    if (!item) {
      return state;
    }

    const queue = getDueReviewItems(state).map((memory) => memory.id);
    const session = ensureSession(state, queue);
    const actionAt = new Date().toISOString();
    const spaceId =
      input?.spaceId ?? item.recommendedSpaceId ?? inferSpaceId(item.rawContent, item.reason);

    const nextSpaces =
      action === "space" && spaceId
        ? state.spaces.map((space) =>
            space.id === spaceId && !space.itemIds.includes(itemId)
              ? normalizeSpace({
                  ...space,
                  itemIds: [itemId, ...space.itemIds],
                })
              : space
          )
        : state.spaces;

    const nextMemories = state.memories.map((memory) => {
      if (memory.id !== itemId) {
        return memory;
      }

      if (action === "space") {
        return normalizeMemory({
            ...memory,
            recommendedSpaceId: spaceId,
            active: true,
            reviewCount: memory.reviewCount + 1,
            lastReviewedAt: actionAt,
          lastAction: "space",
          nextReviewAt: createIsoFromNow(72),
          whyNow: `它已经被你确认为「${getSpaceNameById(
            spaceId
          )}」的一部分，下一次回来时更适合看它和整个主题之间的关系。`,
          updatedAt: actionAt,
        });
      }

      if (action === "later") {
        return normalizeMemory({
          ...memory,
          reviewCount: memory.reviewCount + 1,
          lastReviewedAt: actionAt,
          lastAction: "later",
          nextReviewAt: createIsoFromNow(REVIEW_LATER_DAYS * 24),
          whyNow: "你选择了稍后再看，它会在未来更合适的时机重新回到你的眼前。",
          updatedAt: actionAt,
        });
      }

      return normalizeMemory({
        ...memory,
        active: false,
        status: "archived",
        reviewCount: memory.reviewCount + 1,
        lastReviewedAt: actionAt,
        lastAction: "archive",
        updatedAt: actionAt,
      });
    });

    const nextReviewActions = [
      normalizeAction({
        sessionId: session.id,
        itemId: item.id,
        itemTitle: item.title,
        action,
        spaceId: action === "space" ? spaceId : null,
        createdAt: actionAt,
      }),
      ...state.reviewActions,
    ];

    const completedCount = nextReviewActions.filter(
      (reviewAction) => reviewAction.sessionId === session.id
    ).length;
    const sessionItemIds = session.itemIds.length > 0 ? session.itemIds : queue;
    const queueCount = sessionItemIds.length;

    const nextSessions = state.reviewSessions.map((currentSession) =>
      currentSession.id === session.id
        ? normalizeSession({
            ...currentSession,
            itemIds: sessionItemIds,
            completedCount,
            completedAt:
              queueCount > 0 && completedCount >= queueCount ? actionAt : currentSession.completedAt,
          })
        : currentSession
    );

    const nextJobs = [
      {
        id: crypto.randomUUID(),
        memoryId: item.id,
        kind: "review" as const,
        summary:
          action === "space"
            ? `这条记忆被推进进了「${getSpaceNameById(spaceId)}」，从孤立条目变成了长期主题的一部分。`
            : action === "later"
              ? "这条记忆被重新排进了未来的复习时机，等待更合适的时候再次出现。"
              : "这条记忆被移出了主动记忆流，让系统把注意力留给更重要的内容。",
        status: "ready" as const,
        createdAt: actionAt,
      },
      ...state.aiCuratorJobs,
    ];

    return {
      ...state,
      memories: nextMemories,
      spaces: nextSpaces,
      reviewActions: nextReviewActions,
      reviewSessions: nextSessions,
      memoryActionLogs: appendMemoryActionLog(state.memoryActionLogs, {
        itemId: item.id,
        action:
          action === "space"
            ? "space_changed"
            : action === "later"
              ? "review_rescheduled"
              : "archived",
        label:
          action === "space"
            ? `加入 Space：${getSpaceNameById(spaceId)}`
            : action === "later"
              ? "重新安排复习：3 天后"
              : "归档记忆",
        metadata:
          action === "space" && spaceId
            ? { spaceId, spaceName: getSpaceNameById(spaceId) }
            : undefined,
      }),
      aiCuratorJobs: nextJobs,
    };
  });
}

export function saveReviewAction(
  item: MemoryItem,
  action: ReviewActionType,
  input?: { spaceId?: string | null }
) {
  reviewMemory(item.id, action, input);
}

export function getRecommendedAction(memory: MemoryItem) {
  const space = getRecommendedSpace(memory);

  if (!space) {
    return "先确认它是否值得保留，再决定它应该流向哪里。";
  }

  return `最自然的下一步是把它推进到「${space.name}」，让它从一条孤立记忆变成长期主题的一部分。`;
}

export function getSpaceMemoryReason(
  spaceId: string,
  memory: MemoryItem
): SpaceMemoryReason {
  const state = readState();
  const spaceName = resolveSpaceDisplayName(spaceId, state.spaces);
  const latestSpaceAction = state.reviewActions.find(
    (action) =>
      action.itemId === memory.id &&
      action.action === "space" &&
      action.spaceId === spaceId
  );

  if (latestSpaceAction) {
    return {
      label: "Review 决定",
      title: `它已经被正式推进进「${spaceName}」`,
      detail:
        "最近一次 Review 不是简单地路过它，而是明确把它送进了这个主题，说明它已经从一条线索变成了长期判断的一部分。",
    };
  }

  if (memory.recommendedSpaceId === spaceId) {
    return {
      label: "AI 推荐",
      title: `它从保存开始就靠近「${spaceName}」`,
      detail:
        "AI 在理解这条记忆时，第一判断就是把它放进这个主题。它的摘要、保存原因和回看理由都在指向同一个方向。",
    };
  }

  if (inferSpaceId(memory.rawContent, memory.reason) === spaceId) {
    return {
      label: "语义贴近",
      title: `它和「${spaceName}」在语义上自然相连`,
      detail:
        "即使不是显式推荐，这条记忆的标签、原始内容和保存原因也都在把它往这个主题拉近，适合留在这里继续沉淀。",
    };
  }

  return {
    label: "人工补充",
    title: `它被你保留成「${spaceName}」的补充材料`,
    detail:
      "这条记忆更像一块边缘但有用的材料。把它放在这里，不是因为它已经是结论，而是因为它能让这个主题拥有更完整的上下文。",
  };
}

export function getReviewActionLabel(action: ReviewActionType | null) {
  if (action === "space") {
    return "加入了主题空间";
  }

  if (action === "later") {
    return "被重新安排";
  }

  if (action === "archive") {
    return "退出主动记忆流";
  }

  return "还没有做过判断";
}

export function getMemoryGradient(memory: MemoryItem) {
  if (memory.visualTone === "ocean") {
    return "from-sky-300 via-cyan-100 to-stone-100";
  }

  if (memory.visualTone === "sage") {
    return "from-emerald-200 via-lime-100 to-stone-100";
  }

  if (memory.visualTone === "ink") {
    return "from-stone-300 via-stone-100 to-slate-100";
  }

  return "from-amber-200 via-rose-100 to-orange-100";
}

export function getCaptureInsight(memoryId: string) {
  const state = readState();

  return (
    state.aiCuratorJobs.find(
      (job) => job.memoryId === memoryId && job.kind === "capture"
    )?.summary ?? "AI 已接住这条内容，并准备在合适的时候重新带它回来。"
  );
}

export function getTodayCompletedCount() {
  return getActionCountForToday(readState().reviewActions);
}

export function getTodayQueueCount() {
  return getTodayReviewItems().length;
}

export function getReviewLaterLabel(memory: MemoryItem) {
  return formatReviewWindow(memory.nextReviewAt);
}

export function getCuratorFocusSpaces(limit = 3) {
  const state = readState();
  return getFocusSpacesFromState(state, limit);
}

export function getMemorySearchSnapshot(query: string): MemorySearchSnapshot {
  const state = readState();
  const normalizedQuery = query.trim().toLowerCase();
  const activeMemories = state.memories.filter(isInActiveFlow);
  const matches = activeMemories
    .map((memory) => createMemorySearchMatch(memory, normalizedQuery, state.spaces))
    .filter(Boolean)
    .sort((left, right) => {
      if (right!.score !== left!.score) {
        return right!.score - left!.score;
      }

      return compareMemoryRecency(left!.match.memory, right!.match.memory);
    })
    .map((entry) => entry!.match);
  const suggestedQueries = getMemorySearchPrompts(state);

  if (!normalizedQuery) {
    return {
      headline: "不知道搜什么时，先问一个记忆问题",
      summary:
        "直接搜“为什么我保存它”“最近哪条内容又被带回来”“哪些记忆还没决定去向”，通常比搜文件名更容易把真正重要的内容找出来。",
      chips: [
        `${activeMemories.length} 条活跃记忆`,
        "搜索会看保存原因 / 回看理由 / 主题语境",
        `${getDueReviewItems(state).length} 条今天适合判断`,
      ],
      suggestedQueries,
      matches,
    };
  }

  if (matches.length === 0) {
    return {
      headline: `还没有记忆直接回应「${query.trim()}」`,
      summary:
        "换成保存原因、主题名、回看时机来问，通常比继续补关键词更有效。MemoryBox 更像帮你回想，而不是在文件夹里筛选。",
      chips: ["0 条直接结果", "试试从“为什么保存”或“适合去哪”重新提问", "支持自然语言提问"],
      suggestedQueries,
      matches,
    };
  }

  const leadMatch = matches[0];
  const leadCueLabels = leadMatch.cues.slice(0, 2).map((cue) => cue.label);
  const lensLabels = [];

  if (hasSearchKeyword(normalizedQuery, ["为什么", "原因", "保存", "存下", "当时"])) {
    lensLabels.push("保存原因");
  }
  if (hasSearchKeyword(normalizedQuery, ["review", "复习", "回看", "今天", "现在"])) {
    lensLabels.push("回看时机");
  }
  if (hasSearchKeyword(normalizedQuery, ["space", "主题", "去向", "加入", "归到"])) {
    lensLabels.push("主题去向");
  }
  if (lensLabels.length === 0) {
    lensLabels.push("语义线索");
  }

  return {
    headline: `正在从 ${lensLabels.join(" / ")} 里回想「${query.trim()}」`,
    summary: `找到 ${matches.length} 条相关记忆。最靠前的是「${leadMatch.memory.title}」，因为它的${leadCueLabels.join("、")}都在正面回应你的问题。`,
    chips: [`${matches.length} 条结果`, `优先检索 ${lensLabels.join(" / ")}`, "支持自然语言提问"],
    suggestedQueries,
    matches,
  };
}

export function getSpaceCuratorSnapshot(
  spaceId: string
): SpaceCuratorSnapshot | null {
  const state = readState();
  const space = state.spaces.find((entry) => entry.id === spaceId);

  if (!space) {
    return null;
  }

  const activeItems = getSpaceItemsFromState(state, spaceId).filter(isInActiveFlow);

  if (activeItems.length === 0) {
    return {
      headline: `「${space.name}」还在等待第一条核心记忆`,
      summary:
        "这个主题场已经有了名字和方向，但还没有真正进入可判断的材料。下一步更适合从 Review 或 Capture 带来第一批线索。",
      chips: ["0 条活跃记忆", "等待第一批判断", "主题尚未成形"],
      nextPrompt: "先把一条你真正不想失去的内容推进进来，让这个主题开始拥有自己的重心。",
    };
  }

  const reviewedItems = activeItems.filter((memory) => Boolean(memory.lastReviewedAt));
  const freshItems = activeItems.filter((memory) => memory.reviewCount === 0);
  const aiRecommendedCount = activeItems.filter(
    (memory) => memory.recommendedSpaceId === spaceId
  ).length;
  const leadMemory = [...activeItems].sort((left, right) => {
    const leftScore = new Date(left.lastReviewedAt ?? left.createdAt).getTime();
    const rightScore = new Date(right.lastReviewedAt ?? right.createdAt).getTime();

    return rightScore - leftScore;
  })[0];

  const typeCounts = activeItems.reduce<Record<string, number>>((result, memory) => {
    result[memory.type] = (result[memory.type] ?? 0) + 1;
    return result;
  }, {});
  const dominantType =
    Object.entries(typeCounts).sort((left, right) => right[1] - left[1])[0]?.[0] ?? null;

  return {
    headline: `这里现在最强的线索是「${leadMemory.title}」`,
    summary:
      reviewedItems.length > 0
        ? `这不是一个静态文件夹。已有 ${reviewedItems.length} 条记忆经过 Review 判断后继续留在这里，说明这个主题正在被你反复确认，而不只是暂时收纳。`
        : `这个主题已经聚拢了 ${activeItems.length} 条线索，但它们大多还停留在初步阶段。下一步更适合通过 Review 把核心材料筛出来。`,
    chips: [
      `${activeItems.length} 条活跃记忆`,
      `${aiRecommendedCount} 条被 AI 直接推荐到这里`,
      dominantType ? `当前主要由 ${dominantType} 支撑` : "等待形成稳定载体",
    ],
    nextPrompt:
      freshItems.length > 0
        ? `还有 ${freshItems.length} 条刚进入系统的线索，优先决定它们是否真的属于这里，会让这个主题更快成形。`
        : "下一步更适合比较这些记忆之间是否已经开始指向同一个长期判断，而不只是停留在相似感受上。",
  };
}
