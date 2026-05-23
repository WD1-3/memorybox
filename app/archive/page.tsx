"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell } from "../components/AppShell";
import {
    deleteMemory,
    getArchivedMemories,
    restoreMemory,
    type MemoryItem,
} from "../lib/memoryStore";

export default function ArchivePage() {
    const [archivedMemories, setArchivedMemories] = useState<MemoryItem[]>([]);

    function refreshArchivedMemories() {
        setArchivedMemories(getArchivedMemories());
    }

    useEffect(() => {
        refreshArchivedMemories();
    }, []);

    function handleRestore(id: string) {
        restoreMemory(id);
        refreshArchivedMemories();
    }

    function handleDelete(id: string) {
        const confirmed = window.confirm("确定要删除这条归档资料吗？");

        if (!confirmed) return;

        deleteMemory(id);
        refreshArchivedMemories();
    }

    return (
        <AppShell>
            <div className="mx-auto max-w-6xl">
                <header className="mb-8">
                    <p className="text-sm text-neutral-500">Archive</p>
                    <h1 className="mt-2 text-4xl font-bold tracking-tight">
                        归档箱
                    </h1>
                    <p className="mt-3 max-w-2xl text-neutral-600">
                        这里存放暂时不需要出现在每日复习和资料流里的资料。
                    </p>
                </header>

                {archivedMemories.length === 0 ? (
                    <section className="rounded-[32px] bg-white/80 p-8 shadow-sm">
                        <h2 className="text-xl font-semibold">还没有归档资料</h2>
                        <p className="mt-3 text-neutral-600">
                            你可以在资料详情页点击「归档」，把暂时不用的资料放到这里。
                        </p>

                        <Link
                            href="/memory"
                            className="mt-6 inline-flex rounded-full bg-black px-5 py-3 text-sm font-medium text-white"
                        >
                            返回 Memory
                        </Link>
                    </section>
                ) : (
                    <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                        {archivedMemories.map((memory) => (
                            <article
                                key={memory.id}
                                className="rounded-[28px] bg-white p-6 shadow-sm"
                            >
                                <div className="mb-5 h-32 rounded-[24px] bg-gradient-to-br from-neutral-100 via-purple-100 to-sky-100" />

                                <div className="mb-3 flex items-center justify-between">
                                    <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs">
                                        {memory.type}
                                    </span>
                                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs text-blue-700">
                                        已归档
                                    </span>
                                </div>

                                <h2 className="text-lg font-semibold">{memory.title}</h2>

                                <p className="mt-3 text-sm leading-6 text-neutral-600">
                                    {memory.summary}
                                </p>

                                <p className="mt-4 rounded-2xl bg-[#F7F1E8] p-4 text-sm leading-6 text-neutral-600">
                                    保存原因：{memory.reason}
                                </p>

                                <div className="mt-5 flex flex-wrap gap-2">
                                    <Link
                                        href={`/memory/${memory.id}`}
                                        className="rounded-full bg-neutral-100 px-4 py-2 text-sm font-medium"
                                    >
                                        查看详情
                                    </Link>

                                    <button
                                        onClick={() => handleRestore(memory.id)}
                                        className="rounded-full bg-black px-4 py-2 text-sm font-medium text-white"
                                    >
                                        恢复
                                    </button>

                                    <button
                                        onClick={() => handleDelete(memory.id)}
                                        className="rounded-full bg-red-50 px-4 py-2 text-sm font-medium text-red-600"
                                    >
                                        删除
                                    </button>
                                </div>
                            </article>
                        ))}
                    </section>
                )}
            </div>
        </AppShell>
    );
}