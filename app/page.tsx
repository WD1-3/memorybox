"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell } from "./components/AppShell";
import {
  getMemories,
  getReviewActions,
  getTodayReviewItems,
  type MemoryItem,
  type ReviewAction,
} from "./lib/memoryStore";

function getLast7DaysCount(memories: MemoryItem[]) {
  const now = Date.now();
  const sevenDays = 7 * 24 * 60 * 60 * 1000;

  return memories.filter((memory) => {
    const createdAt = new Date(memory.createdAt).getTime();
    return now - createdAt <= sevenDays;
  }).length;
}

function getConvertedCount(actions: ReviewAction[]) {
  return actions.filter(
    (action) => action.action === "project" || action.action === "card"
  ).length;
}

export default function Home() {
  const [memories, setMemories] = useState<MemoryItem[]>([]);
  const [reviewItems, setReviewItems] = useState<MemoryItem[]>([]);
  const [reviewActions, setReviewActions] = useState<ReviewAction[]>([]);

  useEffect(() => {
    setMemories(getMemories());
    setReviewItems(getTodayReviewItems());
    setReviewActions(getReviewActions());
  }, []);

  const heroMemory = reviewItems[0];
  const recentMemories = memories.slice(0, 3);

  const weeklySavedCount = getLast7DaysCount(memories);
  const activatedCount = reviewActions.length;
  const convertedCount = getConvertedCount(reviewActions);

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm text-neutral-500">Today</p>
            <h1 className="mt-2 text-4xl font-bold tracking-tight">
              今天有什么值得重新想起？
            </h1>
          </div>

          <Link
            href="/capture"
            className="rounded-full bg-black px-5 py-3 text-sm font-medium text-white shadow-sm"
          >
            快速保存
          </Link>
        </header>

        <section className="mb-8 rounded-[32px] bg-white/80 p-8 shadow-sm">
          <div className="mb-4 inline-flex rounded-full bg-orange-100 px-4 py-2 text-sm text-orange-700">
            今日复习
          </div>

          {heroMemory ? (
            <>
              <h2 className="text-2xl font-semibold">
                你今天有 {reviewItems.length} 条资料值得重新看看
              </h2>

              <p className="mt-3 max-w-2xl text-neutral-600">
                {heroMemory.time}你保存了「{heroMemory.title}」。{heroMemory.reason}
              </p>

              <div className="mt-6 flex gap-3">
                <Link
                  href="/review"
                  className="rounded-full bg-black px-5 py-3 text-sm font-medium text-white"
                >
                  开始复习
                </Link>

                <button className="rounded-full bg-neutral-100 px-5 py-3 text-sm font-medium">
                  稍后
                </button>
              </div>
            </>
          ) : (
            <>
              <h2 className="text-2xl font-semibold">
                今天还没有可复习资料
              </h2>

              <p className="mt-3 max-w-2xl text-neutral-600">
                先保存一些链接、摘录或灵感，MemoryBox 会帮你在之后重新想起它们。
              </p>

              <div className="mt-6">
                <Link
                  href="/capture"
                  className="rounded-full bg-black px-5 py-3 text-sm font-medium text-white"
                >
                  去保存第一条资料
                </Link>
              </div>
            </>
          )}
        </section>

        <section className="mb-8 grid gap-4 md:grid-cols-3">
          <div className="rounded-[28px] bg-white/80 p-6 shadow-sm">
            <p className="text-sm text-neutral-500">本周保存</p>
            <p className="mt-2 text-3xl font-bold">{weeklySavedCount}</p>
          </div>

          <div className="rounded-[28px] bg-white/80 p-6 shadow-sm">
            <p className="text-sm text-neutral-500">二次激活</p>
            <p className="mt-2 text-3xl font-bold">{activatedCount}</p>
          </div>

          <div className="rounded-[28px] bg-white/80 p-6 shadow-sm">
            <p className="text-sm text-neutral-500">已转化</p>
            <p className="mt-2 text-3xl font-bold">{convertedCount}</p>
          </div>
        </section>

        <section className="mb-8 rounded-[32px] bg-[#1F1F1F] p-7 text-white shadow-sm">
          <p className="text-sm text-white/50">AI Curator</p>

          <h2 className="mt-3 text-2xl font-semibold">
            最近你的资料集中在这些方向
          </h2>

          <p className="mt-3 max-w-3xl leading-7 text-white/70">
            你最近保存的内容正在形成一个私人记忆流。接下来我们会让 AI 自动总结主题趋势，
            比如产品调研、AI 工作流、复习机制和写作素材。
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            <span className="rounded-full bg-white/10 px-4 py-2 text-sm">
              产品调研
            </span>
            <span className="rounded-full bg-white/10 px-4 py-2 text-sm">
              AI 工作流
            </span>
            <span className="rounded-full bg-white/10 px-4 py-2 text-sm">
              复习机制
            </span>
          </div>
        </section>

        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold">Memory Stream</h2>
            <Link href="/memory" className="text-sm text-neutral-500">
              查看全部 →
            </Link>
          </div>

          {recentMemories.length === 0 ? (
            <div className="rounded-[32px] bg-white/80 p-8 text-neutral-600 shadow-sm">
              还没有资料。先去 Capture 保存一条链接或文字。
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {recentMemories.map((memory) => (
                <Link
                  key={memory.id}
                  href={`/memory/${memory.id}`}
                  className="block rounded-[28px] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="mb-5 h-32 rounded-[24px] bg-gradient-to-br from-blue-100 via-purple-100 to-orange-100" />

                  <div className="mb-3 flex items-center justify-between">
                    <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs">
                      {memory.type}
                    </span>
                    <span className="text-xs text-neutral-400">
                      {memory.time}
                    </span>
                  </div>

                  <h3 className="text-lg font-semibold">{memory.title}</h3>

                  <p className="mt-3 text-sm leading-6 text-neutral-600">
                    {memory.reason}
                  </p>

                  <div className="mt-5 inline-flex rounded-full bg-[#F7F1E8] px-3 py-1 text-xs text-neutral-600">
                    #{memory.tag}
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