"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell } from "../components/AppShell";
import {
    getTodayReviewItems,
    saveReviewAction,
    type MemoryItem,
    type ReviewAction,
} from "../lib/memoryStore";

const actionLabels: Record<ReviewAction["action"], string> = {
    project: "加入项目",
    card: "生成卡片",
    later: "稍后再看",
    useless: "无用了",
};

export default function ReviewPage() {
    const [reviewItems, setReviewItems] = useState<MemoryItem[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [finished, setFinished] = useState(false);

    useEffect(() => {
        setReviewItems(getTodayReviewItems());
    }, []);

    const currentItem = reviewItems[currentIndex];
    const progressText = `${Math.min(currentIndex + 1, reviewItems.length)} / ${reviewItems.length
        }`;

    function handleAction(action: ReviewAction["action"]) {
        if (!currentItem) {
            return;
        }

        saveReviewAction(currentItem, action);

        const nextIndex = currentIndex + 1;

        if (nextIndex >= reviewItems.length) {
            setFinished(true);
            return;
        }

        setCurrentIndex(nextIndex);
    }

    return (
        <AppShell>
            <div className="mx-auto max-w-4xl">
                <header className="mb-8">
                    <p className="text-sm text-neutral-500">Review</p>
                    <h1 className="mt-2 text-4xl font-bold tracking-tight">
                        每日复习
                    </h1>
                    <p className="mt-3 max-w-2xl text-neutral-600">
                        每天用 3 分钟重新想起 3 条资料，把收藏变成行动。
                    </p>
                </header>

                {reviewItems.length === 0 ? (
                    <section className="rounded-[32px] bg-white/80 p-8 shadow-sm">
                        <h2 className="text-2xl font-semibold">今天还没有可复习资料</h2>
                        <p className="mt-3 text-neutral-600">
                            先去 Capture 保存一些链接或文字，之后它们会出现在这里。
                        </p>

                        <Link
                            href="/capture"
                            className="mt-6 inline-flex rounded-full bg-black px-5 py-3 text-sm font-medium text-white"
                        >
                            去保存资料
                        </Link>
                    </section>
                ) : finished ? (
                    <section className="rounded-[32px] bg-white/80 p-8 text-center shadow-sm">
                        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-3xl">
                            ✓
                        </div>

                        <h2 className="text-3xl font-bold">今日复习完成</h2>

                        <p className="mx-auto mt-4 max-w-xl text-neutral-600">
                            你刚刚重新激活了 {reviewItems.length} 条资料。MemoryBox
                            的价值不是保存更多，而是让重要资料重新出现。
                        </p>

                        <div className="mt-8 flex justify-center gap-3">
                            <Link
                                href="/memory"
                                className="rounded-full bg-black px-5 py-3 text-sm font-medium text-white"
                            >
                                查看 Memory
                            </Link>

                            <Link
                                href="/capture"
                                className="rounded-full bg-neutral-100 px-5 py-3 text-sm font-medium"
                            >
                                继续保存
                            </Link>
                        </div>
                    </section>
                ) : (
                    <section className="rounded-[36px] bg-[#1F1F1F] p-8 text-white shadow-sm">
                        <div className="mb-8 flex items-center justify-between">
                            <div>
                                <p className="text-sm text-white/50">今日进度</p>
                                <p className="mt-1 text-lg font-semibold">{progressText}</p>
                            </div>

                            <div className="rounded-full bg-white/10 px-4 py-2 text-sm text-white/70">
                                约 3 分钟
                            </div>
                        </div>

                        <article className="rounded-[32px] bg-white p-8 text-[#1F1F1F]">
                            <div className="mb-6 h-40 rounded-[28px] bg-gradient-to-br from-orange-100 via-purple-100 to-sky-100" />

                            <div className="mb-4 flex items-center justify-between">
                                <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs">
                                    {currentItem.type}
                                </span>

                                <span className="text-xs text-neutral-400">
                                    {currentItem.time}
                                </span>
                            </div>

                            <h2 className="text-2xl font-bold">{currentItem.title}</h2>

                            <div className="mt-6 rounded-[24px] bg-[#F7F1E8] p-5">
                                <p className="text-sm font-medium text-neutral-500">
                                    当时保存原因
                                </p>
                                <p className="mt-2 leading-7 text-neutral-700">
                                    {currentItem.reason}
                                </p>
                            </div>

                            <div className="mt-5 rounded-[24px] bg-neutral-50 p-5">
                                <p className="text-sm font-medium text-neutral-500">
                                    一句话摘要
                                </p>
                                <p className="mt-2 leading-7 text-neutral-700">
                                    {currentItem.summary}
                                </p>
                            </div>

                            <div className="mt-5 inline-flex rounded-full bg-neutral-100 px-3 py-1 text-xs text-neutral-600">
                                #{currentItem.tag}
                            </div>
                        </article>

                        <div className="mt-6 grid gap-3 md:grid-cols-4">
                            <button
                                onClick={() => handleAction("project")}
                                className="rounded-full bg-white px-4 py-3 text-sm font-medium text-black"
                            >
                                {actionLabels.project}
                            </button>

                            <button
                                onClick={() => handleAction("card")}
                                className="rounded-full bg-white/10 px-4 py-3 text-sm font-medium text-white"
                            >
                                {actionLabels.card}
                            </button>

                            <button
                                onClick={() => handleAction("later")}
                                className="rounded-full bg-white/10 px-4 py-3 text-sm font-medium text-white"
                            >
                                {actionLabels.later}
                            </button>

                            <button
                                onClick={() => handleAction("useless")}
                                className="rounded-full bg-white/10 px-4 py-3 text-sm font-medium text-white"
                            >
                                {actionLabels.useless}
                            </button>
                        </div>
                    </section>
                )}
            </div>
        </AppShell>
    );
}