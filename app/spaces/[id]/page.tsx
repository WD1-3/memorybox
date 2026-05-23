"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AppShell } from "../../components/AppShell";
import {
    deleteCustomSpace,
    getSpaceById,
    getSpaceItems,
    isDefaultSpace,
    removeMemoryFromSpace,
    updateSpace,
    type MemoryItem,
    type SmartSpace,
} from "../../lib/memoryStore";

export default function SpaceDetailPage() {
    const params = useParams();
    const router = useRouter();
    const spaceId = String(params.id);

    const [space, setSpace] = useState<SmartSpace | null>(null);
    const [items, setItems] = useState<MemoryItem[]>([]);
    const [editName, setEditName] = useState("");
    const [editDescription, setEditDescription] = useState("");
    const [message, setMessage] = useState("");

    function refreshSpace() {
        const currentSpace = getSpaceById(spaceId);
        const currentItems = getSpaceItems(spaceId);

        setSpace(currentSpace);
        setItems(currentItems);

        if (currentSpace) {
            setEditName(currentSpace.name);
            setEditDescription(currentSpace.description);
        }
    }

    useEffect(() => {
        refreshSpace();
    }, [spaceId]);

    function handleRemove(itemId: string) {
        removeMemoryFromSpace(spaceId, itemId);
        refreshSpace();
    }

    function handleUpdateSpace() {
        if (!space) return;

        if (!editName.trim()) {
            alert("空间名称不能为空");
            return;
        }

        const updated = updateSpace(space.id, {
            name: editName,
            description: editDescription,
        });

        if (!updated) {
            alert("保存失败，没有找到这个空间");
            return;
        }

        setSpace(updated);
        setMessage("空间信息已保存");
    }

    function handleDeleteSpace() {
        if (!space) return;

        const confirmed = window.confirm(
            `确定要删除「${space.name}」吗？空间里的资料不会被删除，只会移出这个空间。`
        );

        if (!confirmed) return;

        const success = deleteCustomSpace(space.id);

        if (!success) {
            alert("系统默认空间暂时不能删除");
            return;
        }

        router.push("/spaces");
    }

    if (!space) {
        return (
            <AppShell>
                <div className="mx-auto max-w-4xl">
                    <section className="rounded-[32px] bg-white/80 p-8 shadow-sm">
                        <h1 className="text-2xl font-bold">没有找到这个空间</h1>

                        <Link
                            href="/spaces"
                            className="mt-6 inline-flex rounded-full bg-black px-5 py-3 text-sm font-medium text-white"
                        >
                            返回 Spaces
                        </Link>
                    </section>
                </div>
            </AppShell>
        );
    }

    const defaultSpace = isDefaultSpace(space.id);

    return (
        <AppShell>
            <div className="mx-auto max-w-6xl">
                <div className="mb-6">
                    <Link href="/spaces" className="text-sm text-neutral-500">
                        ← 返回 Spaces
                    </Link>
                </div>

                <section className="mb-8 overflow-hidden rounded-[36px] bg-white shadow-sm">
                    <div
                        className={`flex h-56 items-center justify-center bg-gradient-to-br ${space.color} text-6xl`}
                    >
                        {space.icon}
                    </div>

                    <div className="p-8">
                        <div className="mb-4 flex flex-wrap items-center gap-3">
                            <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs">
                                {space.type}
                            </span>

                            <span className="rounded-full bg-[#F7F1E8] px-3 py-1 text-xs text-neutral-600">
                                {items.length} 条资料
                            </span>

                            {defaultSpace ? (
                                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs text-blue-700">
                                    系统默认空间
                                </span>
                            ) : (
                                <span className="rounded-full bg-green-50 px-3 py-1 text-xs text-green-700">
                                    自定义空间
                                </span>
                            )}
                        </div>

                        <h1 className="text-4xl font-bold tracking-tight">
                            {space.name}
                        </h1>

                        <p className="mt-4 max-w-3xl text-neutral-600">
                            {space.description}
                        </p>
                    </div>
                </section>

                <section className="mb-8 grid gap-6 lg:grid-cols-[1fr_1fr]">
                    <div className="rounded-[32px] bg-white/80 p-7 shadow-sm">
                        <p className="text-sm font-medium text-neutral-500">编辑空间</p>

                        <h2 className="mt-3 text-2xl font-semibold">
                            修改名称和描述
                        </h2>

                        <div className="mt-5 space-y-4">
                            <input
                                value={editName}
                                onChange={(event) => {
                                    setEditName(event.target.value);
                                    setMessage("");
                                }}
                                placeholder="空间名称"
                                className="w-full rounded-full border border-black/5 bg-[#FBF8F2] px-5 py-4 text-sm outline-none transition focus:border-black/20"
                            />

                            <textarea
                                value={editDescription}
                                onChange={(event) => {
                                    setEditDescription(event.target.value);
                                    setMessage("");
                                }}
                                placeholder="空间描述"
                                className="h-28 w-full resize-none rounded-[24px] border border-black/5 bg-[#FBF8F2] p-5 text-sm leading-6 outline-none transition focus:border-black/20"
                            />

                            <div className="flex flex-wrap items-center gap-3">
                                <button
                                    onClick={handleUpdateSpace}
                                    className="rounded-full bg-black px-5 py-3 text-sm font-medium text-white"
                                >
                                    保存修改
                                </button>

                                {message && (
                                    <p className="text-sm text-green-700">{message}</p>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="rounded-[32px] bg-white/80 p-7 shadow-sm">
                        <p className="text-sm font-medium text-neutral-500">危险操作</p>

                        <h2 className="mt-3 text-2xl font-semibold">
                            删除空间
                        </h2>

                        <p className="mt-3 leading-7 text-neutral-600">
                            删除空间不会删除里面的资料，只会删除这个空间本身。资料仍然保留在 Memory 里。
                        </p>

                        {defaultSpace ? (
                            <div className="mt-6 rounded-[24px] bg-blue-50 p-5 text-sm leading-6 text-blue-700">
                                这是系统默认空间，当前不允许删除。你可以编辑它的名称和描述。
                            </div>
                        ) : (
                            <button
                                onClick={handleDeleteSpace}
                                className="mt-6 rounded-full bg-red-50 px-5 py-3 text-sm font-medium text-red-600"
                            >
                                删除这个空间
                            </button>
                        )}
                    </div>
                </section>

                <section className="mb-8 rounded-[32px] bg-[#1F1F1F] p-7 text-white shadow-sm">
                    <p className="text-sm text-white/50">AI Insight</p>

                    <h2 className="mt-3 text-2xl font-semibold">空间洞察</h2>

                    <p className="mt-3 max-w-3xl leading-7 text-white/70">
                        {space.insightSummary}
                    </p>

                    <div className="mt-5 grid gap-3 md:grid-cols-3">
                        <div className="rounded-[24px] bg-white/10 p-4">
                            <p className="text-sm text-white/50">核心痛点</p>
                            <p className="mt-2 text-sm leading-6">
                                资料容易保存，但缺少后续再激活。
                            </p>
                        </div>

                        <div className="rounded-[24px] bg-white/10 p-4">
                            <p className="text-sm text-white/50">关键机会</p>
                            <p className="mt-2 text-sm leading-6">
                                把资料转成项目、任务和复习卡片。
                            </p>
                        </div>

                        <div className="rounded-[24px] bg-white/10 p-4">
                            <p className="text-sm text-white/50">下一步</p>
                            <p className="mt-2 text-sm leading-6">
                                从这个空间里挑 3 条资料生成行动项。
                            </p>
                        </div>
                    </div>
                </section>

                {items.length === 0 ? (
                    <section className="rounded-[32px] bg-white/80 p-8 shadow-sm">
                        <h2 className="text-xl font-semibold">这个空间还没有资料</h2>
                        <p className="mt-3 text-neutral-600">
                            去 Memory 打开一条资料，在详情页把它加入这个空间。
                        </p>

                        <Link
                            href="/memory"
                            className="mt-6 inline-flex rounded-full bg-black px-5 py-3 text-sm font-medium text-white"
                        >
                            去 Memory 选择资料
                        </Link>
                    </section>
                ) : (
                    <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                        {items.map((memory) => (
                            <article
                                key={memory.id}
                                className="rounded-[28px] bg-white p-6 shadow-sm"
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

                                <h2 className="text-lg font-semibold">{memory.title}</h2>

                                <p className="mt-3 text-sm leading-6 text-neutral-600">
                                    {memory.summary}
                                </p>

                                <div className="mt-5 flex flex-wrap gap-2">
                                    <Link
                                        href={`/memory/${memory.id}`}
                                        className="rounded-full bg-neutral-100 px-4 py-2 text-sm font-medium"
                                    >
                                        查看详情
                                    </Link>

                                    <button
                                        onClick={() => handleRemove(memory.id)}
                                        className="rounded-full bg-red-50 px-4 py-2 text-sm font-medium text-red-600"
                                    >
                                        移出空间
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