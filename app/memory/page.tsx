"use client";

import Link from "next/link";
import { useDeferredValue, useState } from "react";
import { AppShell } from "../components/AppShell";
import {
  getMemorySearchSnapshot,
  searchMemories,
  useMemoryBoxState,
} from "../lib/memoryStore";

export default function MemoryPage() {
  const state = useMemoryBoxState();
  const [searchQuery, setSearchQuery] = useState("");
  const deferredQuery = useDeferredValue(searchQuery);

  const memories = state.memories.filter((memory) => memory.status === "active");
  const searchSnapshot = getMemorySearchSnapshot(deferredQuery);
  const searchResults = searchMemories(deferredQuery);

  const recentlyReviewed = [...memories]
    .filter((memory) => Boolean(memory.lastReviewedAt))
    .sort((left, right) => {
      return (
        new Date(right.lastReviewedAt ?? 0).getTime() -
        new Date(left.lastReviewedAt ?? 0).getTime()
      );
    })
    .slice(0, 2);

  const hasQuery = Boolean(deferredQuery.trim());
  const resultsTitle = hasQuery
    ? `找回 ${searchResults.length} 条相关记忆`
    : "所有活跃记忆";
  const resultsSummary = hasQuery
    ? "这些结果不是按文件夹排列，而是按它们回应你当前问题的力度排序。"
    : "先浏览，再点进详情继续判断它和长期主题之间的关系。";

  return (
    <AppShell>
      <div className="mx-auto min-w-0 max-w-6xl space-y-6 px-1 pb-8 pt-2">
        <header className="surface-card rounded-[20px] px-6 py-7 md:px-8">
          <p className="eyebrow">Memory</p>
          <div className="mt-3 grid gap-4 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
            <div>
              <h1 className="break-words text-4xl font-semibold leading-tight sm:text-5xl">
                这里不是收藏夹，
                <br />
                而是你的记忆墙。
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--muted)] md:text-base">
                Search 是主入口，浏览是第二入口。Memory 不负责让你管理类型，而负责让你重新找到那些值得继续思考的内容。
              </p>
            </div>

            <div className="apple-panel rounded-[18px] p-5">
              <p className="eyebrow">Queue Signal</p>
              <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
                当前共有 {memories.length} 条活跃记忆，其中 {recentlyReviewed.length} 条最近刚被重新带回眼前。
              </p>
            </div>
          </div>
        </header>

        <section className="surface-card rounded-[20px] p-6 md:p-8">
          <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <label className="text-sm font-semibold text-[var(--muted)]">
                搜索你的记忆
              </label>
              <input
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="直接问：为什么我会留下它、最近哪条内容又该被想起、哪些记忆还没决定去向..."
                className="mt-4 w-full rounded-full border border-[var(--line)] bg-[var(--paper-soft)] px-5 py-4 text-sm outline-none"
              />
              <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                不必只输关键词。你可以像问 AI Curator 一样，直接问一个关于记忆的问题。
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {searchSnapshot.suggestedQueries.map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => setSearchQuery(prompt)}
                    className="secondary-button rounded-full px-4 py-2 text-left text-sm"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>

            <div className="apple-panel rounded-[18px] p-5">
              <p className="eyebrow">Curator Search</p>
              <h2 className="mt-3 text-xl font-semibold">{searchSnapshot.headline}</h2>
              <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
                {searchSnapshot.summary}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {searchSnapshot.chips.map((chip) => (
                  <span
                    key={chip}
                    className="rounded-full bg-[var(--paper-soft)] px-3 py-1 text-xs text-[var(--muted)]"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {memories.length === 0 ? (
          <section className="surface-card rounded-[20px] p-8 text-center">
            <h2 className="text-2xl font-semibold">还没有记忆。先保存一个链接或想法。</h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-[var(--muted)]">
              Memory 会在你保存之后开始形成搜索线索，先去 Capture 放进第一条内容就够了。
            </p>
            <Link
              href="/capture"
              className="primary-button mt-6 inline-flex rounded-full px-5 py-3 text-sm font-semibold"
            >
              去 Capture
            </Link>
          </section>
        ) : null}

        {recentlyReviewed.length > 0 && !hasQuery ? (
          <section className="surface-card rounded-[20px] p-6 md:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="eyebrow">Recently Recalled</p>
                <h2 className="mt-3 text-xl font-semibold">最近刚被重新想起</h2>
              </div>
              <Link href="/review" className="text-sm text-[var(--blue)]">
                回到 Review
              </Link>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {recentlyReviewed.map((memory) => (
                <Link
                  key={memory.id}
                  href={`/memory/${memory.id}`}
                  className="rounded-[16px] border border-[var(--line)] bg-white p-5"
                >
                  <div className="mb-4 h-2 rounded-full bg-[var(--blue)]" />
                  <div className="flex items-center justify-between gap-3 text-xs text-[var(--muted)]">
                    <span>{memory.type}</span>
                    <span>{memory.time}</span>
                  </div>
                  <h3 className="mt-3 text-lg font-semibold">{memory.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                    {memory.whyNow}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        <section className="surface-card rounded-[20px] p-6 md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="eyebrow">{hasQuery ? "Search Trail" : "Memory Stream"}</p>
              <h2 className="mt-3 text-xl font-semibold">{resultsTitle}</h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-[var(--muted)]">
                {resultsSummary}
              </p>
            </div>
            {hasQuery ? (
              <button
                onClick={() => setSearchQuery("")}
                className="secondary-button rounded-full px-4 py-2 text-sm"
              >
                清空搜索
              </button>
            ) : null}
          </div>

          {hasQuery && searchResults.length === 0 ? (
            <div className="mt-6 rounded-[16px] border border-dashed border-[var(--line)] bg-white p-6 text-sm leading-7 text-[var(--muted)]">
              没有找到相关记忆。试试换一个更模糊的说法，例如“AI 产品”或“复习”。
            </div>
          ) : (
            <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {(hasQuery
                ? searchResults.map((result) => ({
                    memory: result.item,
                    cues: [
                      {
                        label: "匹配原因",
                        detail: result.matchReason,
                      },
                    ],
                    matchedField: result.matchedField,
                  }))
                : searchSnapshot.matches.map(({ memory, cues }) => ({
                    memory,
                    cues,
                    matchedField: null,
                  }))).map(({ memory, cues, matchedField }) => (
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

                  <div className="mt-4 rounded-[16px] bg-[var(--paper-soft)] p-4 text-sm leading-6 text-[var(--muted)]">
                    <p className="text-xs font-semibold tracking-normal text-[var(--muted)]">
                      {cues[0]?.label ?? "记忆线索"}
                    </p>
                    <p className="mt-2">{cues[0]?.detail ?? memory.reason}</p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[var(--paper-soft)] px-3 py-1 text-xs text-[var(--muted)]">
                      #{memory.tag}
                    </span>
                    {matchedField ? (
                      <span className="rounded-full bg-[var(--blue-soft)] px-3 py-1 text-xs text-[var(--blue)]">
                        {matchedField}
                      </span>
                    ) : null}
                    {cues.slice(1, 3).map((cue) => (
                      <span
                        key={`${memory.id}-${cue.label}`}
                        className="rounded-full bg-[var(--blue-soft)] px-3 py-1 text-xs text-[var(--blue)]"
                      >
                        {cue.label}
                      </span>
                    ))}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
