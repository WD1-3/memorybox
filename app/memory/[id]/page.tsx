"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AppShell } from "../../components/AppShell";
import {
    addMemoryToSpace,
    archiveMemory,
    deleteMemory,
    getMemoryById,
    getMemorySpaceNames,
    getRecommendedAction,
    getSpaces,
    restoreMemory,
    type MemoryItem,
    type SmartSpace,
} from "../../lib/memoryStore";

export default function MemoryDetailPage() {
    const params = useParams();
    const router = useRouter();

    const [memory, setMemory] = useState<MemoryItem | null>(null);
    const [spaces, setSpaces] = useState<SmartSpace[]>([]);
    const [selectedSpaceId, setSelectedSpaceId] = useState("");
    const [spaceNames, setSpaceNames] = useState<string[]>([]);

    function refreshMemoryData(itemId: string) {
        const item = getMemoryById(itemId);
        const allSpaces = getSpaces();

        setMemory(item);
        setSpaces(allSpaces);
        setSelectedSpaceId((current) => current || allSpaces[0]?.id || "");
        setSpaceNames(getMemorySpaceNames(itemId));
    }

    useEffect(() => {
        const id = String(params.id);
        refreshMemoryData(id);
    }, [params.id]);

    function handleArchive() {
        if (!memory) return;

        archiveMemory(memory.id);
        router.push("/memory");
    }

    function handleRestore() {
        if (!memory) return;

        restoreMemory(memory.id);
        router.push("/archive");
    }

    function handleDelete() {
        if (!memory) return;

        const confirmed = window.confirm("确定要删除这条资料吗？删除后不会再显示。");

        if (!confirmed) return;

        deleteMemory(memory.id);
        router.push("/memory");
    }

    function handleAddToSpace() {
        if (!memory || !selectedSpaceId) return;

        addMemoryToSpace(selectedSpaceId, memory.id);
        refreshMemoryData(memory.id);
    }

    if (!memory) {
        return (
            <AppShell>
                <div className="mx-auto max-w-4xl">
                    <section className="rounded-[32px] bg-white/80 p-8 shadow-sm">
                        <h1 className="text-2xl font-bold">没有找到这条资料</h1>
                        <p className="mt-3 text-neutral-600">
                            它可能已经被删除，或者浏览器本地数据被清空了。
                        </p>

                        <Link
                            href="/memory"
                            className="mt-6 inline-flex rounded-full bg-black px-5 py-3 text-sm font-medium text-white"
                        >
                            返回 Memory
                        </Link>
                    </section>
                </div>
            </AppShell>
        );
    }

    return (
        <AppShell>
            <div className="mx-auto max-w-5xl">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                    <Link href="/memory" className="text-sm text-neutral-500">
                        ← 返回 Memory
                    </Link>

                    <div className="flex flex-wrap gap-2">
                        <Link
                            href="/review"
                            className="rounded-full bg-neutral-100 px-4 py-2 text-sm font-medium"
                        >
                            去复习
                        </Link>

                        {memory.status === "archived" ? (
                            <button
                                onClick={handleRestore}
                                className="rounded-full bg-black px-4 py-2 text-sm font-medium text-white"
                            >
                                恢复资料
                            </button>
                        ) : (
                            <button
                                onClick={handleArchive}
                                className="rounded-full bg-black px-4 py-2 text-sm font-medium text-white"
                            >
                                归档
                            </button>
                        )}

                        <button
                            onClick={handleDelete}
                            className="rounded-full bg-red-50 px-4 py-2 text-sm font-medium text-red-600"
                        >
                            删除
                        </button>
                    </div>
                </div>

                <section className="overflow-hidden rounded-[36px] bg-white shadow-sm">
                    <div className="h-56 bg-gradient-to-br from-orange-100 via-purple-100 to-sky-100" />

                    <div className="p-8">
                        <div className="mb-5 flex flex-wrap items-center gap-3">
                            <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs">
                                {memory.type}
                            </span>

                            <span className="text-xs text-neutral-400">{memory.time}</span>

                            <span className="rounded-full bg-[#F7F1E8] px-3 py-1 text-xs text-neutral-600">
                                #{memory.tag}
                            </span>

                            {memory.status === "archived" && (
                                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs text-blue-700">
                                    已归档
                                </span>
                            )}
                        </div>

                        <h1 className="max-w-3xl text-4xl font-bold tracking-tight">
                            {memory.title}
                        </h1>

                        <p className="mt-5 max-w-3xl text-lg leading-8 text-neutral-600">
                            {memory.summary}
                        </p>
                    </div>
                </section>

                <section className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
                    <div className="space-y-6">
                        <div className="rounded-[32px] bg-white/80 p-7 shadow-sm">
                            <p className="text-sm font-medium text-neutral-500">原始内容</p>

                            <div className="mt-4 whitespace-pre-wrap rounded-[24px] bg-[#FBF8F2] p-5 text-sm leading-7 text-neutral-700">
                                {memory.rawContent}
                            </div>
                        </div>

                        <div className="rounded-[32px] bg-white/80 p-7 shadow-sm">
                            <p className="text-sm font-medium text-neutral-500">AI 摘要</p>

                            <p className="mt-4 leading-7 text-neutral-700">
                                {memory.summary}
                            </p>
                        </div>
                    </div>

                    <aside className="space-y-6">
                        <div className="rounded-[32px] bg-[#1F1F1F] p-7 text-white shadow-sm">
                            <p className="text-sm font-medium text-white/50">
                                当时保存原因
                            </p>

                            <p className="mt-4 leading-7 text-white/85">{memory.reason}</p>
                        </div>

                        <div className="rounded-[32px] bg-white/80 p-7 shadow-sm">
                            <p className="text-sm font-medium text-neutral-500">
                                所属空间
                            </p>

                            {spaceNames.length === 0 ? (
                                <p className="mt-3 text-sm text-neutral-500">
                                    还没有加入任何空间。
                                </p>
                            ) : (
                                <div className="mt-3 flex flex-wrap gap-2">
                                    {spaceNames.map((name) => (
                                        <span
                                            key={name}
                                            className="rounded-full bg-[#F7F1E8] px-3 py-1 text-xs text-neutral-600"
                                        >
                                            {name}
                                        </span>
                                    ))}
                                </div>
                            )}

                            <div className="mt-5 flex gap-2">
                                <select
                                    value={selectedSpaceId}
                                    onChange={(event) => setSelectedSpaceId(event.target.value)}
                                    className="min-w-0 flex-1 rounded-full bg-[#FBF8F2] px-4 py-3 text-sm outline-none"
                                >
                                    {spaces.map((space) => (
                                        <option key={space.id} value={space.id}>
                                            {space.name}
                                        </option>
                                    ))}
                                </select>

                                <button
                                    onClick={handleAddToSpace}
                                    className="rounded-full bg-black px-4 py-3 text-sm font-medium text-white"
                                >
                                    加入
                                </button>
                            </div>
                        </div>

                        <div className="rounded-[32px] bg-white/80 p-7 shadow-sm">
                            <p className="text-sm font-medium text-neutral-500">
                                推荐下一步
                            </p>

                            <p className="mt-4 leading-7 text-neutral-700">
                                {getRecommendedAction(memory)}
                            </p>

                            <div className="mt-6 space-y-3">
                                <Link
                                    href="/spaces/product-research"
                                    className="block w-full rounded-full bg-black px-5 py-3 text-center text-sm font-medium text-white"
                                >
                                    查看产品调研空间
                                </Link>

                                <button className="w-full rounded-full bg-neutral-100 px-5 py-3 text-sm font-medium">
                                    生成记忆卡片
                                </button>

                                <button className="w-full rounded-full bg-neutral-100 px-5 py-3 text-sm font-medium">
                                    稍后再看
                                </button>
                            </div>
                        </div>
                    </aside>
                </section>
            </div>
        </AppShell>
    );
}