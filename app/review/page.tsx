"use client";

import Link from "next/link";
import { useState } from "react";
import { AppShell } from "../components/AppShell";
import {
  getCurrentReviewSessionActions,
  getRecommendedSpace,
  getTodayReviewItems,
  getReviewProgress,
  getReviewNextActions,
  getReviewSummary,
  getSpaceDisplayName,
  reviewMemory,
  useMemoryBoxState,
  type MemoryItem,
  type SmartSpace,
} from "../lib/memoryStore";

function ReviewDecisionPanel({
  memory,
  spaces,
}: {
  memory: MemoryItem;
  spaces: SmartSpace[];
}) {
  const recommendedSpace = getRecommendedSpace(memory);
  const recommendedSpaceName = recommendedSpace?.name ?? "Top of Mind";
  const recommendationCopy = [
    "这条记忆更像「",
    "」的一部分。先接受推荐，再允许用户微调，能保持 Review 的节奏不被打断。",
  ].join(recommendedSpaceName);
  const [selectedSpaceId, setSelectedSpaceId] = useState(
    recommendedSpace?.id ?? spaces[0]?.id ?? ""
  );
  const [isChoosingSpace, setIsChoosingSpace] = useState(false);

  return (
    <div className="mt-8 space-y-4">
      <div className="rounded-[16px] border border-[var(--line)] bg-white p-5">
        <p className="text-sm font-semibold">AI 推荐去向</p>
        <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
          {recommendationCopy}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            onClick={() => reviewMemory(memory.id, "space", { spaceId: selectedSpaceId })}
            className="primary-button inline-flex rounded-full px-6 py-3 text-sm font-semibold"
          >
            加入「
            {spaces.find((space) => space.id === selectedSpaceId)?.name ??
              recommendedSpace?.name ??
              "Top of Mind"}
            」
          </button>

          <button
            onClick={() => setIsChoosingSpace((current) => !current)}
            className="secondary-button rounded-full px-4 py-3 text-sm"
          >
            {isChoosingSpace ? "收起更换" : "更换 Space"}
          </button>
        </div>

        {isChoosingSpace ? (
          <div className="mt-4 flex flex-col gap-3 md:flex-row">
            <select
              value={selectedSpaceId}
              onChange={(event) => setSelectedSpaceId(event.target.value)}
              className="min-w-0 flex-1 rounded-full border border-[var(--line)] bg-[var(--paper-soft)] px-4 py-3 text-sm outline-none"
            >
              {spaces.map((space) => (
                <option key={space.id} value={space.id}>
                  {space.name}
                </option>
              ))}
            </select>
            <p className="text-sm leading-6 text-[var(--muted)]">
              推荐优先是一键动作，更换只作为次选，避免 Review 退化成整理工作。
            </p>
          </div>
        ) : null}
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <button
          onClick={() => reviewMemory(memory.id, "later")}
          className="rounded-[16px] border border-[var(--line)] bg-white px-5 py-4 text-left"
        >
          <span className="block text-sm font-semibold">3 天后再看</span>
          <span className="mt-2 block text-sm leading-6 text-[var(--muted)]">
            这不是跳过，而是把它重新安排到 3 天后再回来。
          </span>
        </button>

        <button
          onClick={() => reviewMemory(memory.id, "archive")}
          className="rounded-[16px] border border-[var(--line)] bg-white px-5 py-4 text-left"
        >
          <span className="block text-sm font-semibold">移出记忆流</span>
          <span className="mt-2 block text-sm leading-6 text-[var(--muted)]">
            把它移出主动记忆流，让系统把注意力留给更重要的内容。
          </span>
        </button>
      </div>
    </div>
  );
}

export default function ReviewPage() {
  const state = useMemoryBoxState();
  const reviewItems = getTodayReviewItems();
  const currentItem = reviewItems[0];
  const reviewProgress = getReviewProgress();
  const sessionActions = getCurrentReviewSessionActions(3);
  const reviewSummary = getReviewSummary(sessionActions);
  const reviewNextActions = getReviewNextActions(sessionActions);
  const totalToday = reviewProgress.total;
  const progressLabel =
    totalToday === 0
      ? "0 / 0"
      : reviewItems.length > 0
        ? `${Math.min(reviewProgress.completed + 1, totalToday)} / ${totalToday}`
        : `${totalToday} / ${totalToday}`;
  const progressValue =
    totalToday === 0
      ? 100
      : Math.min(
          100,
          ((reviewProgress.completed + (currentItem ? 1 : 0)) / totalToday) * 100
        );

  return (
    <AppShell mode="immersive">
      <div className="flex min-h-[calc(100vh-7rem)] flex-col justify-center">
        <header className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow">Review</p>
            <h1 className="mt-3 break-words text-4xl font-semibold leading-tight sm:text-5xl">
              今天该替记忆
              <br />
              做什么决定？
            </h1>
          </div>

          <div className="rounded-full border border-[var(--line)] bg-white px-4 py-2 text-sm text-[var(--muted)]">
            进度 {progressLabel}
          </div>
        </header>

        <div className="mb-6 h-2 overflow-hidden rounded-full bg-white">
          <div
            className="h-full rounded-full bg-[var(--blue)]"
            style={{ width: `${progressValue}%` }}
          />
        </div>

        {currentItem ? (
          <section className="surface-card rounded-[20px] p-6 md:p-8">
            <div className="grid gap-6 xl:grid-cols-[1.25fr_0.85fr]">
              <article>
                <div className="apple-panel flex min-h-56 items-center rounded-[18px] p-6">
                  <div>
                    <p className="text-sm text-[var(--muted)]">{currentItem.type}</p>
                    <h2 className="mt-3 break-words text-3xl font-semibold leading-tight md:text-4xl">
                      {currentItem.title}
                    </h2>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-[var(--muted)]">
                  <span className="rounded-full bg-[var(--paper-soft)] px-3 py-1">
                    {currentItem.type}
                  </span>
                  <span>{currentItem.time}</span>
                  <span>已复习 {currentItem.reviewCount} 次</span>
                </div>

                <div className="mt-6 grid gap-4 md:grid-cols-2">
                  <div className="rounded-[16px] bg-[var(--paper-soft)] p-5">
                    <p className="text-sm font-semibold">当时为什么存它</p>
                    <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
                      {currentItem.reason}
                    </p>
                  </div>

                  <div className="rounded-[16px] bg-white p-5">
                    <p className="text-sm font-semibold">为什么今天出现</p>
                    <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
                      {currentItem.whyNow}
                    </p>
                  </div>
                </div>

                <div className="mt-5 rounded-[16px] border border-[var(--line)] bg-white p-5">
                  <p className="text-sm font-semibold">一句话摘要</p>
                  <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
                    {currentItem.summary}
                  </p>
                </div>
              </article>

              <aside className="flex flex-col justify-between">
                <div className="apple-panel rounded-[18px] p-6">
                  <p className="eyebrow">Decision</p>
                  <h2 className="mt-3 text-2xl font-semibold leading-tight">
                    不只是重看，
                    <br />
                    还要决定去向。
                  </h2>
                  <p className="mt-4 text-sm leading-7 text-[var(--muted)]">
                    Review 的价值不是让你把内容再次看见，而是让它要么进入长期主题，要么被重新安排，要么离开主动记忆流。
                  </p>
                </div>

                <ReviewDecisionPanel
                  key={currentItem.id}
                  memory={currentItem}
                  spaces={state.spaces}
                />
              </aside>
            </div>
          </section>
        ) : (
          <section className="surface-card rounded-[20px] p-6 md:p-8">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[var(--blue-soft)] text-3xl text-[var(--blue)]">
              ✓
            </div>
            <div className="mx-auto mt-6 max-w-3xl text-center">
              <h2 className="text-3xl font-semibold leading-tight">
                今天的 3 条记忆已经处理完成。
              </h2>
              <p className="mt-4 text-sm leading-7 text-[var(--muted)] md:text-base">
                这些资料没有继续沉没。它们已经被加入空间、安排稍后复习，或从主动记忆流中移除。
              </p>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {[
                {
                  label: "加入 Space",
                  value: reviewSummary.addedToSpace,
                  detail: "被推进长期主题",
                },
                {
                  label: "稍后复习",
                  value: reviewSummary.reviewLater,
                  detail: "3 天后重新出现",
                },
                {
                  label: "移出记忆流",
                  value: reviewSummary.removedFromFlow,
                  detail: "不再主动打扰",
                },
              ].map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-[18px] border border-[var(--line)] bg-[var(--paper-soft)] p-5 text-center"
                >
                  <p className="text-sm text-[var(--muted)]">{metric.label}</p>
                  <p className="mt-2 text-4xl font-semibold">{metric.value}</p>
                  <p className="mt-2 text-xs text-[var(--muted)]">{metric.detail}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 rounded-[18px] border border-[var(--line)] bg-white p-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="eyebrow">Session Summary</p>
                  <h3 className="mt-2 text-xl font-semibold">本轮处理的资料</h3>
                </div>
                <span className="rounded-full bg-[var(--paper-soft)] px-3 py-1 text-xs text-[var(--muted)]">
                  共 {reviewSummary.total} 条动作
                </span>
              </div>

              {reviewSummary.actions.length > 0 ? (
                <div className="mt-5 space-y-3">
                  {reviewSummary.actions.map((action) => (
                    <div
                      key={action.id}
                      className="grid gap-3 rounded-[16px] bg-[var(--paper-soft)] p-4 md:grid-cols-[1fr_auto]"
                    >
                      <div>
                        <Link
                          href={`/memory/${action.itemId}`}
                          className="text-sm font-semibold text-[var(--ink)] hover:text-[var(--blue)]"
                        >
                          {action.itemTitle}
                        </Link>
                        <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                          {action.action === "space"
                            ? `已加入「${getSpaceDisplayName(action.spaceId)}」`
                            : action.action === "later"
                              ? "已安排 3 天后再看"
                              : "已移出主动记忆流"}
                        </p>
                      </div>
                      {action.spaceId ? (
                        <Link
                          href={`/spaces/${action.spaceId}`}
                          className="secondary-button self-start rounded-full px-4 py-2 text-sm"
                        >
                          打开 Space
                        </Link>
                      ) : null}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-5 text-sm leading-7 text-[var(--muted)]">
                  今天还没有新的 Review 动作。可以先去 Capture 放进一条内容，或回到 Today 看看下一条该回来的记忆。
                </p>
              )}
            </div>

            <div className="mt-8 rounded-[18px] border border-[var(--line)] bg-white p-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="eyebrow">Recommended Next Actions</p>
                  <h3 className="mt-2 text-xl font-semibold">建议下一步</h3>
                </div>
                <span className="rounded-full bg-[var(--paper-soft)] px-3 py-1 text-xs text-[var(--muted)]">
                  {reviewNextActions.length} 条建议
                </span>
              </div>

              {reviewNextActions.length > 0 ? (
                <div className="mt-5 grid gap-3 md:grid-cols-2">
                  {reviewNextActions.map((action) => (
                    <Link
                      key={action.id}
                      href={`/memory/${action.itemId}`}
                      className="rounded-[16px] border border-[var(--line)] bg-[var(--paper-soft)] p-4 hover:-translate-y-0.5 hover:bg-white"
                    >
                      <span className="rounded-full bg-white px-3 py-1 text-xs text-[var(--muted)]">
                        {action.type === "create_task" ? "转为任务" : "生成卡片"}
                      </span>
                      <p className="mt-3 text-sm font-semibold">{action.title}</p>
                      <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                        {action.reason}
                      </p>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="mt-5 text-sm leading-7 text-[var(--muted)]">
                  本轮没有需要立即转化的资料。稍后复习和移出记忆流的内容不会强行推荐下一步。
                </p>
              )}
            </div>

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                href="/spaces"
                className="primary-button inline-flex rounded-full px-6 py-3 text-sm font-semibold"
              >
                查看 Spaces
              </Link>
              <Link
                href="/"
                className="secondary-button inline-flex rounded-full px-6 py-3 text-sm"
              >
                回到 Today
              </Link>
              <Link
                href="/memory"
                className="secondary-button inline-flex rounded-full px-6 py-3 text-sm"
              >
                查看 Memory
              </Link>
            </div>
          </section>
        )}
      </div>
    </AppShell>
  );
}
