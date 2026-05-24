"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AppShell } from "../../components/AppShell";
import { InlineNotice } from "../../components/InlineNotice";
import {
  archiveMemory,
  createMemoryCard,
  createMemoryTask,
  getReviewActionLabel,
  removeMemoryFromFlow,
  rescheduleMemory,
  restoreMemoryToFlow,
  setMemorySpace,
  useMemoryBoxState,
  type MemoryCard,
  type MemoryActionLog,
  type MemoryItem,
  type MemoryTask,
  type ReviewScheduleOption,
  type SmartSpace,
} from "../../lib/memoryStore";

type ActiveSheet = "space" | "schedule" | "task" | "card" | null;

const scheduleOptions: Array<{
  option: ReviewScheduleOption;
  title: string;
  detail: string;
}> = [
  {
    option: "today",
    title: "今天重新出现",
    detail: "立刻回到 Review 队列，适合马上再判断一次。",
  },
  {
    option: "3d",
    title: "3 天后",
    detail: "先放回后台，短期内再带回来确认价值。",
  },
  {
    option: "7d",
    title: "7 天后",
    detail: "给它一周时间沉淀，适合不急但仍重要的材料。",
  },
  {
    option: "30d",
    title: "30 天后",
    detail: "进入更长周期，只在未来某个窗口重新提醒。",
  },
  {
    option: "off",
    title: "不再主动提醒",
    detail: "保留在 Memory 中，但不再进入每日复习流。",
  },
];

function getSourceLabel(sourceType: MemoryItem["sourceType"]) {
  if (sourceType === "link") {
    return "网页 / Safari";
  }

  if (sourceType === "idea") {
    return "想法 / Capture";
  }

  return "手记 / Capture";
}

function formatDateTime(isoString: string) {
  return new Date(isoString).toLocaleString("zh-CN", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatLogTime(isoString: string) {
  const diffMs = Date.now() - new Date(isoString).getTime();
  const diffMinutes = Math.max(0, Math.round(diffMs / 60_000));

  if (diffMinutes < 1) {
    return "刚刚";
  }

  if (diffMinutes < 60) {
    return `${diffMinutes} 分钟前`;
  }

  const diffHours = Math.round(diffMinutes / 60);

  if (diffHours < 24) {
    return `${diffHours} 小时前`;
  }

  return formatDateTime(isoString);
}

function getReviewStatus(memory: MemoryItem) {
  if (memory.status === "archived") {
    return {
      title: "已归档",
      detail: "它仍然保存在本地，但不会作为普通活跃记忆或 Review 卡片出现。",
      tone: "warning" as const,
    };
  }

  if (!memory.active) {
    return {
      title: "已移出主动记忆流",
      detail: "它不会主动进入每日复习，但仍可从详情页恢复。",
      tone: "warning" as const,
    };
  }

  const nextReviewTime = new Date(memory.nextReviewAt).getTime();
  const diffDays = Math.ceil((nextReviewTime - Date.now()) / 86_400_000);

  if (diffDays <= 0) {
    return {
      title: "今天需要复习",
      detail: "它已经到达回看窗口，适合在 Review 中做一次明确判断。",
      tone: "success" as const,
    };
  }

  return {
    title: `将在 ${diffDays} 天后重新出现`,
    detail: `下一次回看时间：${formatDateTime(memory.nextReviewAt)}。`,
    tone: "neutral" as const,
  };
}

function getScheduleFeedback(option: ReviewScheduleOption) {
  if (option === "today") {
    return "已安排到今天，它会重新进入 Review 队列。";
  }

  if (option === "off") {
    return "已关闭主动提醒，它会留在 Memory 中，但不再打扰你。";
  }

  const days = option === "3d" ? 3 : option === "7d" ? 7 : 30;
  return `已安排到 ${days} 天后重新出现。`;
}

function createSuggestedTaskTitle(memory: MemoryItem) {
  const signal = `${memory.title} ${memory.summary} ${memory.rawContent}`;

  if (/PRD/i.test(signal)) {
    return "把这条资料写进 PRD";
  }

  if (/UI|截图/i.test(signal)) {
    return "参考这条资料优化界面";
  }

  if (/AI/i.test(signal)) {
    return "提炼这条资料里的 AI 产品启发";
  }

  return "处理这条资料";
}

function createSuggestedCardAnswer(memory: MemoryItem) {
  const answer = [memory.summary.trim()];

  if (memory.reason.trim()) {
    answer.push(`你当时保存它是因为：${memory.reason}`);
  }

  return answer.filter(Boolean).join("\n\n");
}

function getSpaceCount(space: SmartSpace, memories: MemoryItem[]) {
  return memories.filter(
    (memory) =>
      memory.status !== "deleted" &&
      (memory.recommendedSpaceId === space.id || space.itemIds.includes(memory.id))
  ).length;
}

function getRecommendedSpaceFromSnapshot(
  memory: MemoryItem,
  spaces: SmartSpace[]
) {
  return (
    spaces.find((space) => space.id === memory.recommendedSpaceId) ?? spaces[0] ?? null
  );
}

function getSpaceReasonFromSnapshot(
  memory: MemoryItem,
  space: SmartSpace | undefined,
  reviewActions: Array<{ itemId: string; action: string; spaceId: string | null }>
) {
  if (!space) {
    return null;
  }

  const latestSpaceAction = reviewActions.find(
    (action) =>
      action.itemId === memory.id &&
      action.action === "space" &&
      action.spaceId === space.id
  );

  if (latestSpaceAction) {
    return {
      label: "Review 决定",
      title: `它已经被正式推进进「${space.name}」`,
      detail:
        "最近一次 Review 不是简单地路过它，而是明确把它送进了这个主题，说明它已经从一条线索变成了长期判断的一部分。",
    };
  }

  if (memory.recommendedSpaceId === space.id) {
    return {
      label: "AI 推荐",
      title: `它从保存开始就靠近「${space.name}」`,
      detail:
        "AI 在理解这条记忆时，第一判断就是把它放进这个主题。它的摘要、保存原因和回看理由都在指向同一个方向。",
    };
  }

  return {
    label: "人工补充",
    title: `它被你保留成「${space.name}」的补充材料`,
    detail:
      "这条记忆更像一块边缘但有用的材料。把它放在这里，是为了让这个主题拥有更完整的上下文。",
  };
}

function getRecommendedActionFromSnapshot(
  memory: MemoryItem,
  spaces: SmartSpace[]
) {
  const space = getRecommendedSpaceFromSnapshot(memory, spaces);

  if (!space) {
    return "先确认它是否值得保留，再决定它应该流向哪里。";
  }

  return `最自然的下一步是把它推进到「${space.name}」，让它从一条孤立记忆变成长期主题的一部分。`;
}

function SpacePickerSheet({
  memory,
  spaces,
  memories,
  onClose,
  onFeedback,
}: {
  memory: MemoryItem;
  spaces: SmartSpace[];
  memories: MemoryItem[];
  onClose: () => void;
  onFeedback: (message: string) => void;
}) {
  const recommendedSpace = getRecommendedSpaceFromSnapshot(memory, spaces);

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/20 px-4 pb-4 pt-10 backdrop-blur-sm md:items-center">
      <section className="w-full max-w-2xl rounded-[28px] border border-[var(--line)] bg-white p-5 shadow-[0_24px_80px_rgba(0,0,0,0.14)] md:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow">Space Sheet</p>
            <h2 className="mt-2 text-2xl font-semibold">选择 Space</h2>
            <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
              把「{memory.title}」推进一个主题，让它不再只是孤立收藏。
            </p>
          </div>
          <button
            onClick={onClose}
            className="secondary-button rounded-full px-4 py-2 text-sm"
          >
            取消
          </button>
        </div>

        <div className="mt-5 space-y-3">
          {spaces.map((space) => {
            const isCurrent = memory.recommendedSpaceId === space.id;
            const isRecommended = recommendedSpace?.id === space.id;

            return (
              <button
                key={space.id}
                onClick={() => {
                  if (isCurrent) {
                    onFeedback(`「${memory.title}」已经在「${space.name}」。`);
                    onClose();
                    return;
                  }

                  setMemorySpace(memory.id, space.id);
                  onFeedback(`已加入 Space：「${space.name}」。`);
                  onClose();
                }}
                className="w-full rounded-[18px] border border-[var(--line)] bg-[var(--paper-soft)] p-4 text-left hover:-translate-y-0.5 hover:bg-white"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-[14px] bg-white text-lg">
                      {space.icon}
                    </span>
                    <div>
                      <p className="text-sm font-semibold">{space.name}</p>
                      <p className="mt-1 text-xs text-[var(--muted)]">
                        {getSpaceCount(space, memories)} 条相关记忆
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {isCurrent ? (
                      <span className="rounded-full bg-[var(--blue-soft)] px-3 py-1 text-xs text-[var(--blue)]">
                        已在此空间
                      </span>
                    ) : null}
                    {isRecommended ? (
                      <span className="rounded-full bg-white px-3 py-1 text-xs text-[var(--muted)]">
                        AI 建议
                      </span>
                    ) : null}
                  </div>
                </div>
                <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                  {space.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function ReviewScheduleSheet({
  memory,
  onClose,
  onFeedback,
}: {
  memory: MemoryItem;
  onClose: () => void;
  onFeedback: (message: string) => void;
}) {
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/20 px-4 pb-4 pt-10 backdrop-blur-sm md:items-center">
      <section className="w-full max-w-xl rounded-[28px] border border-[var(--line)] bg-white p-5 shadow-[0_24px_80px_rgba(0,0,0,0.14)] md:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow">Review Schedule</p>
            <h2 className="mt-2 text-2xl font-semibold">重新安排复习</h2>
            <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
              决定这条记忆下一次什么时候重新出现。
            </p>
          </div>
          <button
            onClick={onClose}
            className="secondary-button rounded-full px-4 py-2 text-sm"
          >
            取消
          </button>
        </div>

        <div className="mt-5 space-y-3">
          {scheduleOptions.map((item) => (
            <button
              key={item.option}
              onClick={() => {
                rescheduleMemory(memory.id, item.option);
                onFeedback(getScheduleFeedback(item.option));
                onClose();
              }}
              className="w-full rounded-[18px] border border-[var(--line)] bg-[var(--paper-soft)] p-4 text-left hover:-translate-y-0.5 hover:bg-white"
            >
              <p className="text-sm font-semibold">{item.title}</p>
              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                {item.detail}
              </p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

function TaskCreateSheet({
  memory,
  onClose,
  onFeedback,
}: {
  memory: MemoryItem;
  onClose: () => void;
  onFeedback: (message: string) => void;
}) {
  const [taskTitle, setTaskTitle] = useState(createSuggestedTaskTitle(memory));
  const [taskDescription, setTaskDescription] = useState(memory.summary);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const task = createMemoryTask({
      sourceMemoryId: memory.id,
      title: taskTitle,
      description: taskDescription,
      spaceId: memory.recommendedSpaceId,
    });

    onFeedback(`已转为任务：${task.title}`);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/20 px-4 pb-4 pt-10 backdrop-blur-sm md:items-center">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-xl rounded-[28px] border border-[var(--line)] bg-white p-5 shadow-[0_24px_80px_rgba(0,0,0,0.14)] md:p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow">Task Sheet</p>
            <h2 className="mt-2 text-2xl font-semibold">转为任务</h2>
            <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
              来源资料：{memory.title}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="secondary-button rounded-full px-4 py-2 text-sm"
          >
            取消
          </button>
        </div>

        <label className="mt-5 block text-sm font-semibold text-[var(--muted)]">
          任务标题
          <input
            value={taskTitle}
            onChange={(event) => setTaskTitle(event.target.value)}
            className="mt-2 w-full rounded-full border border-[var(--line)] bg-[var(--paper-soft)] px-5 py-3 text-sm text-[var(--ink)] outline-none"
          />
        </label>

        <label className="mt-4 block text-sm font-semibold text-[var(--muted)]">
          任务说明
          <textarea
            value={taskDescription}
            onChange={(event) => setTaskDescription(event.target.value)}
            className="mt-2 h-32 w-full resize-none rounded-[18px] border border-[var(--line)] bg-white px-5 py-4 text-sm leading-7 text-[var(--ink)] outline-none"
          />
        </label>

        <div className="mt-5 rounded-[18px] bg-[var(--paper-soft)] p-4 text-sm leading-6 text-[var(--muted)]">
          默认状态为 Todo。创建后会出现在 Tasks 页面，并保留回到这条 Memory 的来源链接。
        </div>

        <div className="mt-5 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="secondary-button rounded-full px-5 py-3 text-sm"
          >
            取消
          </button>
          <button
            type="submit"
            disabled={!taskTitle.trim()}
            className="primary-button rounded-full px-5 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-45"
          >
            创建任务
          </button>
        </div>
      </form>
    </div>
  );
}

function MemoryCardCreateSheet({
  memory,
  onClose,
  onFeedback,
}: {
  memory: MemoryItem;
  onClose: () => void;
  onFeedback: (message: string) => void;
}) {
  const [question, setQuestion] = useState("这条资料最值得记住的观点是什么？");
  const [answer, setAnswer] = useState(createSuggestedCardAnswer(memory));

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const card = createMemoryCard({
      sourceMemoryId: memory.id,
      question,
      answer,
    });

    onFeedback(`已生成记忆卡片：${card.question}`);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/20 px-4 pb-4 pt-10 backdrop-blur-sm md:items-center">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-xl rounded-[28px] border border-[var(--line)] bg-white p-5 shadow-[0_24px_80px_rgba(0,0,0,0.14)] md:p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow">Memory Card Sheet</p>
            <h2 className="mt-2 text-2xl font-semibold">生成记忆卡片</h2>
            <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
              来源资料：{memory.title}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="secondary-button rounded-full px-4 py-2 text-sm"
          >
            取消
          </button>
        </div>

        <label className="mt-5 block text-sm font-semibold text-[var(--muted)]">
          问题
          <input
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            className="mt-2 w-full rounded-full border border-[var(--line)] bg-[var(--paper-soft)] px-5 py-3 text-sm text-[var(--ink)] outline-none"
          />
        </label>

        <label className="mt-4 block text-sm font-semibold text-[var(--muted)]">
          答案
          <textarea
            value={answer}
            onChange={(event) => setAnswer(event.target.value)}
            className="mt-2 h-40 w-full resize-none rounded-[18px] border border-[var(--line)] bg-white px-5 py-4 text-sm leading-7 text-[var(--ink)] outline-none"
          />
        </label>

        <div className="mt-5 rounded-[18px] bg-[var(--paper-soft)] p-4 text-sm leading-6 text-[var(--muted)]">
          默认难度为 New。创建后可在 Cards 页面展开答案，并标记 Easy 或 Again。
        </div>

        <div className="mt-5 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="secondary-button rounded-full px-5 py-3 text-sm"
          >
            取消
          </button>
          <button
            type="submit"
            disabled={!question.trim() || !answer.trim()}
            className="primary-button rounded-full px-5 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-45"
          >
            创建卡片
          </button>
        </div>
      </form>
    </div>
  );
}

function ActionLogList({ logs }: { logs: MemoryActionLog[] }) {
  if (logs.length === 0) {
    return (
      <p className="mt-4 text-sm leading-7 text-[var(--muted)]">
        还没有新的详情页操作。更换 Space、重新安排复习、移出或归档后，这里会留下最近记录。
      </p>
    );
  }

  return (
    <div className="mt-4 space-y-3">
      {logs.map((log) => (
        <div
          key={log.id}
          className="rounded-[16px] border border-[var(--line)] bg-[var(--paper-soft)] p-4"
        >
          <p className="text-sm font-semibold">{log.label}</p>
          <p className="mt-1 text-xs text-[var(--muted)]">
            {formatLogTime(log.createdAt)}
          </p>
        </div>
      ))}
    </div>
  );
}

function TransformationList({
  tasks,
  cards,
}: {
  tasks: MemoryTask[];
  cards: MemoryCard[];
}) {
  if (tasks.length === 0 && cards.length === 0) {
    return (
      <p className="mt-4 text-sm leading-7 text-[var(--muted)]">
        还没有由这条资料转化出的任务或记忆卡片。可以先把它变成一个行动，或者沉淀成一张长期复习卡。
      </p>
    );
  }

  return (
    <div className="mt-4 space-y-3">
      {tasks.map((task) => (
        <Link
          key={task.id}
          href="/tasks"
          className="block rounded-[16px] border border-[var(--line)] bg-[var(--paper-soft)] p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold">{task.title}</p>
            <span className="rounded-full bg-white px-3 py-1 text-xs text-[var(--muted)]">
              {task.status}
            </span>
          </div>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            {task.description}
          </p>
        </Link>
      ))}

      {cards.map((card) => (
        <Link
          key={card.id}
          href="/cards"
          className="block rounded-[16px] border border-[var(--line)] bg-[var(--paper-soft)] p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold">{card.question}</p>
            <span className="rounded-full bg-white px-3 py-1 text-xs text-[var(--muted)]">
              {card.difficulty}
            </span>
          </div>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            {card.answer}
          </p>
        </Link>
      ))}
    </div>
  );
}

export default function MemoryDetailPage() {
  const params = useParams<{ id: string }>();
  const state = useMemoryBoxState();
  const [activeSheet, setActiveSheet] = useState<ActiveSheet>(null);
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [feedbackTone, setFeedbackTone] = useState<"success" | "warning">("success");

  const memoryId = params.id;
  const memory = state.memories.find((item) => item.id === memoryId) ?? null;
  const actionLogs = memory
    ? state.memoryActionLogs
        .filter((log) => log.itemId === memory.id)
        .slice(0, 5)
    : [];
  const memoryTasks = memory
    ? state.memoryTasks.filter((task) => task.sourceMemoryId === memory.id)
    : [];
  const memoryCards = memory
    ? state.memoryCards.filter((card) => card.sourceMemoryId === memory.id)
    : [];

  if (!memory || memory.status === "deleted") {
    return (
      <AppShell>
        <div className="mx-auto max-w-4xl px-1 pb-8 pt-2">
          <section className="surface-card rounded-[28px] p-8">
            <p className="eyebrow">Memory Detail</p>
            <h1 className="mt-3 text-2xl font-semibold">没有找到这条记忆</h1>
            <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
              它可能已经被删除，或者当前浏览器没有这条本地数据。
            </p>
            <Link
              href="/memory"
              className="primary-button mt-6 inline-flex rounded-full px-5 py-3 text-sm font-semibold"
            >
              返回 Memory
            </Link>
          </section>
        </div>
      </AppShell>
    );
  }

  const currentSpace = state.spaces.find((space) => space.id === memory.recommendedSpaceId);
  const recommendedSpace = getRecommendedSpaceFromSnapshot(memory, state.spaces);
  const spaceReason = getSpaceReasonFromSnapshot(
    memory,
    currentSpace,
    state.reviewActions
  );
  const reviewStatus = getReviewStatus(memory);
  const recommendedAction = getRecommendedActionFromSnapshot(memory, state.spaces);

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl space-y-6 px-1 pb-8 pt-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/memory" className="text-sm text-[var(--muted)]">
            返回 Memory
          </Link>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveSheet("space")}
              className="secondary-button rounded-full px-4 py-2 text-sm"
            >
              更换 Space
            </button>
            <button
              onClick={() => setActiveSheet("schedule")}
              className="secondary-button rounded-full px-4 py-2 text-sm"
            >
              重新安排复习
            </button>
            <button
              onClick={() => setActiveSheet("task")}
              className="secondary-button rounded-full px-4 py-2 text-sm"
            >
              转为任务
            </button>
            <button
              onClick={() => setActiveSheet("card")}
              className="secondary-button rounded-full px-4 py-2 text-sm"
            >
              生成记忆卡片
            </button>
          </div>
        </div>

        {feedbackMessage ? (
          <InlineNotice
            title={feedbackTone === "success" ? "操作已更新" : "记忆状态已调整"}
            tone={feedbackTone}
          >
            {feedbackMessage}
          </InlineNotice>
        ) : null}

        <section className="surface-card overflow-hidden rounded-[28px]">
          <div className="p-6 md:p-8">
            <div className="mb-6 h-2 rounded-full bg-[var(--blue)]" />
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
              <span className="rounded-full bg-[var(--paper-soft)] px-3 py-1">
                {memory.type}
              </span>
              <span className="rounded-full bg-[var(--paper-soft)] px-3 py-1">
                {getSourceLabel(memory.sourceType)}
              </span>
              <span className="rounded-full bg-[var(--paper-soft)] px-3 py-1">
                {memory.status === "archived"
                  ? "Archived"
                  : memory.active
                    ? "Active"
                    : "Paused"}
              </span>
              <span>{memory.time} 保存</span>
            </div>

            <h1 className="mt-5 max-w-4xl break-words text-4xl font-semibold leading-tight md:text-5xl">
              {memory.title}
            </h1>
            <p className="mt-4 max-w-3xl text-base leading-8 text-[var(--muted)]">
              {memory.summary}
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              <span className="rounded-full bg-[var(--blue-soft)] px-4 py-2 text-sm text-[var(--blue)]">
                #{memory.tag}
              </span>
              <span className="rounded-full bg-[var(--paper-soft)] px-4 py-2 text-sm text-[var(--muted)]">
                已复习 {memory.reviewCount} 次
              </span>
              <span className="rounded-full bg-[var(--paper-soft)] px-4 py-2 text-sm text-[var(--muted)]">
                最近动作：{getReviewActionLabel(memory.lastAction)}
              </span>
            </div>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.25fr_0.85fr]">
          <div className="space-y-6">
            <section className="surface-card rounded-[22px] p-6">
              <p className="eyebrow">Why Saved</p>
              <h2 className="mt-3 text-xl font-semibold">为什么保存</h2>
              <p className="mt-4 text-sm leading-7 text-[var(--muted)]">
                {memory.reason}
              </p>
            </section>

            <section className="surface-card rounded-[22px] p-6">
              <p className="eyebrow">Summary</p>
              <h2 className="mt-3 text-xl font-semibold">一句话摘要</h2>
              <p className="mt-4 text-sm leading-7 text-[var(--muted)]">
                {memory.summary}
              </p>
            </section>

            <section className="surface-card rounded-[22px] p-6">
              <p className="eyebrow">Raw Memory</p>
              <h2 className="mt-3 text-xl font-semibold">原始内容</h2>
              <div className="mt-4 whitespace-pre-wrap rounded-[18px] bg-[var(--paper-soft)] p-5 text-sm leading-7 text-[var(--muted)]">
                {memory.rawContent}
              </div>
            </section>

            <section className="surface-card rounded-[22px] p-6">
              <p className="eyebrow">Tasks & Cards</p>
              <h2 className="mt-3 text-xl font-semibold">已经转化出的行动和卡片</h2>
              <TransformationList tasks={memoryTasks} cards={memoryCards} />
            </section>

            <section className="surface-card rounded-[22px] p-6">
              <p className="eyebrow">Action Log</p>
              <h2 className="mt-3 text-xl font-semibold">操作历史</h2>
              <ActionLogList logs={actionLogs} />
            </section>
          </div>

          <aside className="space-y-6">
            <section className="surface-card rounded-[22px] p-6">
              <p className="eyebrow">Current Space</p>
              <div className="mt-3 flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold">
                    {currentSpace?.name ?? "还没有加入 Space"}
                  </h2>
                  <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
                    {currentSpace
                      ? currentSpace.description
                      : `AI 建议先加入「${recommendedSpace?.name ?? "Top of Mind"}」。`}
                  </p>
                </div>
                {currentSpace ? (
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[16px] bg-[var(--paper-soft)] text-lg">
                    {currentSpace.icon}
                  </span>
                ) : null}
              </div>

              {spaceReason ? (
                <div className="mt-5 rounded-[18px] bg-[var(--paper-soft)] p-4">
                  <span className="rounded-full bg-white px-3 py-1 text-xs text-[var(--muted)]">
                    {spaceReason.label}
                  </span>
                  <p className="mt-3 text-sm font-semibold">{spaceReason.title}</p>
                  <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                    {spaceReason.detail}
                  </p>
                </div>
              ) : null}

              <button
                onClick={() => setActiveSheet("space")}
                className="primary-button mt-5 w-full rounded-full px-5 py-3 text-sm font-semibold"
              >
                加入 / 更换 Space
              </button>
            </section>

            <section className="surface-card rounded-[22px] p-6">
              <p className="eyebrow">Review Status</p>
              <h2 className="mt-3 text-xl font-semibold">{reviewStatus.title}</h2>
              <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
                {reviewStatus.detail}
              </p>
              <div className="mt-4 grid gap-3">
                <div className="rounded-[16px] bg-[var(--paper-soft)] p-4">
                  <p className="text-xs text-[var(--muted)]">下次复习</p>
                  <p className="mt-2 text-sm font-semibold">
                    {formatDateTime(memory.nextReviewAt)}
                  </p>
                </div>
                <div className="rounded-[16px] bg-[var(--paper-soft)] p-4">
                  <p className="text-xs text-[var(--muted)]">为什么现在</p>
                  <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                    {memory.whyNow}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setActiveSheet("schedule")}
                className="primary-button mt-5 w-full rounded-full px-5 py-3 text-sm font-semibold"
              >
                重新安排复习
              </button>
            </section>

            <section className="surface-card rounded-[22px] p-6">
              <p className="eyebrow">Next Action</p>
              <h2 className="mt-3 text-xl font-semibold">下一步可以怎么处理</h2>
              <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
                {recommendedAction}
              </p>

              <div className="mt-5 space-y-3">
                <button
                  onClick={() => setActiveSheet("task")}
                  className="primary-button w-full rounded-full px-5 py-3 text-sm font-semibold"
                >
                  转为任务
                </button>

                <button
                  onClick={() => setActiveSheet("card")}
                  className="secondary-button w-full rounded-full px-5 py-3 text-sm"
                >
                  生成记忆卡片
                </button>

                {memory.status === "archived" || !memory.active ? (
                  <button
                    onClick={() => {
                      restoreMemoryToFlow(memory.id);
                      setFeedbackTone("success");
                      setFeedbackMessage("已恢复主动记忆流，并安排到今天重新出现。");
                    }}
                    className="primary-button w-full rounded-full px-5 py-3 text-sm font-semibold"
                  >
                    恢复主动记忆流
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      removeMemoryFromFlow(memory.id);
                      setFeedbackTone("warning");
                      setFeedbackMessage("已移出主动记忆流，它仍保留在 Memory 中。");
                    }}
                    className="secondary-button w-full rounded-full px-5 py-3 text-sm"
                  >
                    移出主动记忆流
                  </button>
                )}

                {memory.status !== "archived" ? (
                  <button
                    onClick={() => {
                      archiveMemory(memory.id);
                      setFeedbackTone("warning");
                      setFeedbackMessage("已归档。它不会再作为活跃记忆出现。");
                    }}
                    className="secondary-button w-full rounded-full px-5 py-3 text-sm"
                  >
                    归档
                  </button>
                ) : null}

                <Link
                  href="/memory"
                  className="secondary-button inline-flex w-full justify-center rounded-full px-5 py-3 text-sm"
                >
                  返回 Memory
                </Link>
              </div>
            </section>
          </aside>
        </section>
      </div>

      {activeSheet === "space" ? (
        <SpacePickerSheet
          memory={memory}
          spaces={state.spaces}
          memories={state.memories}
          onClose={() => setActiveSheet(null)}
          onFeedback={(message) => {
            setFeedbackTone("success");
            setFeedbackMessage(message);
          }}
        />
      ) : null}

      {activeSheet === "schedule" ? (
        <ReviewScheduleSheet
          memory={memory}
          onClose={() => setActiveSheet(null)}
          onFeedback={(message) => {
            setFeedbackTone(message.includes("关闭") ? "warning" : "success");
            setFeedbackMessage(message);
          }}
        />
      ) : null}

      {activeSheet === "task" ? (
        <TaskCreateSheet
          memory={memory}
          onClose={() => setActiveSheet(null)}
          onFeedback={(message) => {
            setFeedbackTone("success");
            setFeedbackMessage(message);
          }}
        />
      ) : null}

      {activeSheet === "card" ? (
        <MemoryCardCreateSheet
          memory={memory}
          onClose={() => setActiveSheet(null)}
          onFeedback={(message) => {
            setFeedbackTone("success");
            setFeedbackMessage(message);
          }}
        />
      ) : null}
    </AppShell>
  );
}
