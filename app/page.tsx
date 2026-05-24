"use client";

import Link from "next/link";
import { AppShell } from "./components/AppShell";
import {
  getCuratorFocusSpaces,
  getMemories,
  getTodayCompletedCount,
  getTodayReviewItems,
  useMemoryBoxState,
} from "./lib/memoryStore";

export default function Home() {
  const state = useMemoryBoxState();
  const reviewItems = getTodayReviewItems();
  const leadMemory = reviewItems[0];
  const completedToday = getTodayCompletedCount();
  const recentMemories = getMemories().slice(0, 3);
  const focusSpaces = getCuratorFocusSpaces(3);
  const leadSpace = focusSpaces[0];
  const secondarySpace = focusSpaces[1];
  const reviewCountLabel = reviewItems.length || 3;
  const whyToday = leadMemory
    ? `它们和你最近反复保存的「${leadSpace?.name ?? leadMemory.tag}」${
        secondarySpace ? `、「${secondarySpace.name}」` : ""
      }有关。今天只需要做一个决定：继续推进，还是让它安静归档。`
    : leadSpace
      ? `今天没有新的待判断卡片，但「${leadSpace.name}」正在形成主题信号。适合回到 Memory 看看哪些内容仍然值得留下。`
      : "先保存几条真正不想丢掉的内容，MemoryBox 才能在合适的时候把它们重新带回来。";

  return (
    <AppShell>
      <div className="mx-auto min-w-0 max-w-6xl space-y-6 px-1 pb-8 pt-2">
        <header className="surface-card rounded-[20px] px-6 py-7 md:px-8">
          <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr] lg:items-end">
            <div className="max-w-3xl">
              <p className="eyebrow">Today</p>
              <h1 className="mt-3 break-words text-4xl font-semibold leading-tight sm:text-5xl">
                今天有 {reviewCountLabel} 条记忆值得重新出现。
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-8 text-[var(--muted)]">
                {whyToday}
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href="/review"
                  className="primary-button inline-flex rounded-full px-6 py-3 text-sm font-semibold"
                >
                  开始 3 分钟复习
                </Link>
                <Link
                  href="/capture"
                  className="secondary-button inline-flex rounded-full px-5 py-3 text-sm"
                >
                  快速保存
                </Link>
              </div>
            </div>

            <div className="apple-panel rounded-[18px] p-5">
              <p className="eyebrow">Today State</p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div>
                  <p className="text-3xl font-semibold">{reviewItems.length}</p>
                  <p className="mt-1 text-xs text-[var(--muted)]">待判断</p>
                </div>
                <div>
                  <p className="text-3xl font-semibold">{completedToday}</p>
                  <p className="mt-1 text-xs text-[var(--muted)]">今日已完成</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <section className="grid gap-6 xl:grid-cols-[1.45fr_0.9fr]">
          <div className="surface-card rounded-[20px] p-6 md:p-8">
            <div className="mb-4 inline-flex rounded-full bg-[var(--blue-soft)] px-4 py-2 text-sm text-[var(--blue)]">
              今日推荐 Review 卡片
            </div>

            {leadMemory ? (
              <>
                <div className="apple-panel mb-6 flex min-h-40 items-center rounded-[18px] p-6">
                  <div>
                    <p className="text-sm text-[var(--muted)]">{leadMemory.type}</p>
                    <h2 className="mt-3 max-w-3xl break-words text-3xl font-semibold leading-tight">
                      {leadMemory.title}
                    </h2>
                    <p className="mt-3 max-w-3xl text-sm leading-7 text-[var(--muted)]">
                      {leadMemory.whyNow}
                    </p>
                  </div>
                </div>

                <div className="grid gap-3 md:grid-cols-2">
                  <div className="apple-panel rounded-[16px] p-5">
                    <p className="text-sm font-semibold">当时为什么存它</p>
                    <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
                      {leadMemory.reason}
                    </p>
                  </div>
                  <div className="apple-panel rounded-[16px] p-5">
                    <p className="text-sm font-semibold">推荐去向</p>
                    <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
                      {state.spaces.find((space) => space.id === leadMemory.recommendedSpaceId)
                        ?.name ?? "Top of Mind"}
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <div className="apple-panel rounded-[18px] p-6">
                <h2 className="text-2xl font-semibold">今天暂时没有待回看的记忆</h2>
                <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--muted)]">
                  先把你不想忘掉的链接、想法或摘录放进 MemoryBox。它们会在更合适的时候再回来。
                </p>
              </div>
            )}
          </div>

          <div className="space-y-6">
            <section className="surface-card rounded-[20px] p-6">
              <p className="eyebrow">AI Curator</p>
              <h2 className="mt-3 text-2xl font-semibold">
                {leadMemory
                  ? `先决定「${leadMemory.title}」的去向`
                  : leadSpace
                    ? `先看「${leadSpace.name}」`
                    : "等待第一批主题浮现"}
              </h2>
              <p className="mt-4 text-sm leading-7 text-[var(--muted)]">
                {leadMemory
                  ? "它不是普通收藏项，而是一张需要处理的 Review 卡。先做决定，再让系统更新本地状态。"
                  : "没有待判断卡片时，AI Curator 会把注意力放在已经形成的主题线索上。"}
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {focusSpaces.map((space) => (
                  <Link
                    key={space.id}
                    href={`/spaces/${space.id}`}
                    className="rounded-full bg-[var(--blue-soft)] px-4 py-2 text-sm text-[var(--blue)]"
                  >
                    {space.name}
                  </Link>
                ))}
              </div>
            </section>

            <section className="surface-card rounded-[20px] p-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="eyebrow">Review Queue</p>
                  <h2 className="mt-3 text-xl font-semibold">今天待判断的记忆</h2>
                </div>
                <span className="rounded-full bg-[var(--paper-soft)] px-3 py-1 text-sm text-[var(--muted)]">
                  {reviewItems.length} 条
                </span>
              </div>

              <div className="mt-5 space-y-3">
                {reviewItems.length > 0 ? (
                  reviewItems.map((memory, index) => (
                    <Link
                      key={memory.id}
                      href={`/memory/${memory.id}`}
                      className="rounded-[16px] border border-[var(--line)] bg-white p-4"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-semibold">
                          {index === 0 ? "现在" : "接下来"}
                        </p>
                        <span className="text-xs text-[var(--muted)]">{memory.tag}</span>
                      </div>
                      <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                        {memory.title}
                      </p>
                    </Link>
                  ))
                ) : (
                  <div className="rounded-[16px] border border-dashed border-[var(--line)] bg-white p-4 text-sm leading-6 text-[var(--muted)]">
                    现在没有排进今天的复习队列。
                  </div>
                )}
              </div>
            </section>
          </div>
        </section>

        <section className="surface-card rounded-[20px] p-6 md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="eyebrow">Memory</p>
              <h2 className="mt-3 text-2xl font-semibold">最近进入系统的记忆</h2>
            </div>
            <Link href="/memory" className="text-sm text-[var(--blue)]">
              打开记忆墙
            </Link>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {recentMemories.map((memory) => (
              <Link
                key={memory.id}
                href={`/memory/${memory.id}`}
                className="rounded-[16px] border border-[var(--line)] bg-white p-5 hover:-translate-y-0.5"
              >
                <div className="mb-4 h-2 rounded-full bg-[var(--blue)]" />
                <div className="flex items-center justify-between gap-3 text-xs text-[var(--muted)]">
                  <span>{memory.type}</span>
                  <span>{memory.time}</span>
                </div>
                <h3 className="mt-3 text-lg font-semibold">{memory.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                  {memory.summary}
                </p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
