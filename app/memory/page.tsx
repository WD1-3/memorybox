"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AppShell } from "../components/AppShell";
import { getMemories, type MemoryItem } from "../lib/memoryStore";

const filters = ["All", "Article", "Text", "Research", "Note", "Quote"];

function matchMemory(memory: MemoryItem, keyword: string) {
    const normalizedKeyword = keyword.trim().toLowerCase();

    if (!normalizedKeyword) {
        return true;
    }

    const searchableText = [
        memory.title,
        memory.summary,
        memory.reason,
        memory.tag,
        memory.rawContent,
        memory.type,
    ]
        .join(" ")
        .toLowerCase();

    return searchableText.includes(normalizedKeyword);
}

function getMatchReason(memory: MemoryItem, keyword: string) {
    const normalizedKeyword = keyword.trim().toLowerCase();

    if (!normalizedKeyword) {
        return "最近保存或重新激活的资料";
    }

    if (memory.title.toLowerCase().includes(normalizedKeyword)) {
        return "标题匹配";
    }

    if (memory.summary.toLowerCase().includes(normalizedKeyword)) {
        return "摘要匹配";
    }

    if (memory.reason.toLowerCase().includes(normalizedKeyword)) {
        return "保存原因匹配";
    }

    if (memory.tag.toLowerCase().includes(normalizedKeyword)) {
        return "标签匹配";
    }

    if (memory.rawContent.toLowerCase().includes(normalizedKeyword)) {
        return "原始内容匹配";
    }

    if (memory.type.toLowerCase().includes(normalizedKeyword)) {
        return "类型匹配";
    }

    return "相关资料";
}

export default function MemoryPage() {
    const [memories, setMemories] = useState<MemoryItem[]>([]);
    const [activeFilter, setActiveFilter] = useState("All");
    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        setMemories(getMemories());
    }, []);

    const filteredMemories = useMemo(() => {
        return memories.filter((memory) => {
            const typeMatched =
                activeFilter === "All" || memory.type === activeFilter;

            const searchMatched = matchMemory(memory, searchQuery);

            return typeMatched && searchMatched;
        });
    }, [memories, activeFilter, searchQuery]);

    return (
        <AppShell>
            <div className="mx-auto max-w-6xl">
                <header className="mb-8">
                    <p className="text-sm text-neutral-500">Memory</p>
                    <h1 className="mt-2 text-4xl font-bold tracking-tight">
                        你的私人记忆流
                    </h1>
                    <p className="mt-3 max-w-2xl text-neutral-600">
                        这里不是普通收藏夹，而是帮你重新想起保存原因的资料空间。
                    </p>
                </header>

                <section className="mb-6 rounded-[32px] bg-white/80 p-5 shadow-sm">
                    <label className="text-sm font-medium text-neutral-500">
                        搜索你的记忆
                    </label>

                    <input
                        value={searchQuery}
                        onChange={(event) => setSearchQuery(event.target.value)}
                        placeholder="试试搜索：AI、产品调研、复习机制、保存入口..."
                        className="mt-3 w-full rounded-full border border-black/5 bg-[#FBF8F2] px-5 py-4 text-sm outline-none transition focus:border-black/20"
                    />

                    <div className="mt-4 flex flex-wrap gap-2">
                        {["AI", "产品调研", "复习机制", "灵感", "网页"].map((keyword) => (
                            <button
                                key={keyword}
                                onClick={() => setSearchQuery(keyword)}
                                className="rounded-full bg-neutral-100 px-4 py-2 text-sm text-neutral-600 transition hover:bg-black hover:text-white"
                            >
                                {keyword}
                            </button>
                        ))}
                    </div>
                </section>

                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap gap-2">
                        {filters.map((filter) => (
                            <button
                                key={filter}
                                onClick={() => setActiveFilter(filter)}
                                className={`rounded-full px-4 py-2 text-sm ${activeFilter === filter
                                    ? "bg-black text-white"
                                    : "bg-white/80 text-neutral-600"
                                    }`}
                            >
                                {filter}
                            </button>
                        ))}
                    </div>

                    <p className="text-sm text-neutral-500">
                        找到 {filteredMemories.length} 条资料
                    </p>
                </div>

                {filteredMemories.length === 0 ? (
                    <section className="rounded-[32px] bg-white/80 p-8 text-neutral-600 shadow-sm">
                        <h2 className="text-xl font-semibold text-black">
                            没有找到相关资料
                        </h2>
                        <p className="mt-3">
                            可以换一个关键词，比如标题、标签、保存原因里的词。
                        </p>

                        <button
                            onClick={() => {
                                setSearchQuery("");
                                setActiveFilter("All");
                            }}
                            className="mt-6 rounded-full bg-black px-5 py-3 text-sm font-medium text-white"
                        >
                            清空筛选
                        </button>
                    </section>
                ) : (
                    <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                        {filteredMemories.map((memory) => (
                            <Link
                                key={memory.id}
                                href={`/memory/${memory.id}`}
                                className="block rounded-[28px] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                            >
                                <div className="mb-5 h-36 rounded-[24px] bg-gradient-to-br from-amber-100 via-purple-100 to-sky-100" />

                                <div className="mb-3 flex items-center justify-between">
                                    <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs">
                                        {memory.type}
                                    </span>
                                    <span className="text-xs text-neutral-400">
                                        {memory.time}
                                    </span>
                                </div>

                                <h2 className="text-lg font-semibold">{memory.title}</h2>

                                <p className="mt-3 text-sm leading-6 text-neutral-600">
                                    {memory.summary}
                                </p>

                                <p className="mt-4 rounded-2xl bg-[#F7F1E8] p-4 text-sm leading-6 text-neutral-600">
                                    保存原因：{memory.reason}
                                </p>

                                <div className="mt-5 flex flex-wrap items-center gap-2">
                                    <span className="inline-flex rounded-full bg-neutral-100 px-3 py-1 text-xs text-neutral-600">
                                        #{memory.tag}
                                    </span>

                                    <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs text-blue-700">
                                        {getMatchReason(memory, searchQuery)}
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </section>
                )}
            </div>
        </AppShell>
    );
}