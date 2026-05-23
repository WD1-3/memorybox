"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell } from "../components/AppShell";
import {
    createCustomSpace,
    getMemories,
    getSpaces,
    type MemoryItem,
    type SmartSpace,
} from "../lib/memoryStore";

export default function SpacesPage() {
    const [spaces, setSpaces] = useState<SmartSpace[]>([]);
    const [memories, setMemories] = useState<MemoryItem[]>([]);
    const [spaceName, setSpaceName] = useState("");
    const [spaceDescription, setSpaceDescription] = useState("");
    const [createdMessage, setCreatedMessage] = useState("");

    function refreshSpaces() {
        setSpaces(getSpaces());
        setMemories(getMemories());
    }

    useEffect(() => {
        refreshSpaces();
    }, []);

    function getSpaceCount(space: SmartSpace) {
        return space.itemIds.filter((id) =>
            memories.some((memory) => memory.id === id)
        ).length;
    }

    function handleCreateSpace() {
        if (!spaceName.trim()) {
            alert("请先输入空间名称");
            return;
        }

        const newSpace = createCustomSpace({
            name: spaceName,
            description: spaceDescription,
        });

        setSpaceName("");
        setSpaceDescription("");
        setCreatedMessage(`已创建空间：${newSpace.name}`);
        refreshSpaces();
    }

    return (
        <AppShell>
            <div className="mx-auto max-w-6xl">
                <header className="mb-8">
                    <p className="text-sm text-neutral-500">Spaces</p>
                    <h1 className="mt-2 text-4xl font-bold tracking-tight">
                        Smart Spaces 项目空间
                    </h1>
                    <p className="mt-3 max-w-2xl text-neutral-600">
                        把零散收藏变成项目资产。你可以使用默认空间，也可以创建自己的项目空间。
                    </p>
                </header>

                <section className="mb-8 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
                    <div className="rounded-[32px] bg-[#1F1F1F] p-7 text-white shadow-sm">
                        <p className="text-sm text-white/50">AI Insight</p>

                        <h2 className="mt-3 text-2xl font-semibold">
                            你的资料正在形成几个长期主题
                        </h2>

                        <p className="mt-3 leading-7 text-white/70">
                            当前我们先用本地规则模拟 AI Insight。后面接入真实 AI 后，
                            这里会自动总结每个空间里的核心痛点、关键机会、MVP 优先级和可执行任务。
                        </p>
                    </div>

                    <div className="rounded-[32px] bg-white/80 p-7 shadow-sm">
                        <p className="text-sm font-medium text-neutral-500">
                            创建自定义空间
                        </p>

                        <h2 className="mt-3 text-2xl font-semibold">
                            新建一个属于你的资料项目
                        </h2>

                        <div className="mt-5 space-y-4">
                            <input
                                value={spaceName}
                                onChange={(event) => {
                                    setSpaceName(event.target.value);
                                    setCreatedMessage("");
                                }}
                                placeholder="例如：我的创业想法、AI 工具调研、UI 参考库"
                                className="w-full rounded-full border border-black/5 bg-[#FBF8F2] px-5 py-4 text-sm outline-none transition focus:border-black/20"
                            />

                            <textarea
                                value={spaceDescription}
                                onChange={(event) => {
                                    setSpaceDescription(event.target.value);
                                    setCreatedMessage("");
                                }}
                                placeholder="简单描述这个空间用来收集什么资料"
                                className="h-28 w-full resize-none rounded-[24px] border border-black/5 bg-[#FBF8F2] p-5 text-sm leading-6 outline-none transition focus:border-black/20"
                            />

                            <div className="flex flex-wrap items-center gap-3">
                                <button
                                    onClick={handleCreateSpace}
                                    className="rounded-full bg-black px-5 py-3 text-sm font-medium text-white"
                                >
                                    创建空间
                                </button>

                                {createdMessage && (
                                    <p className="text-sm text-green-700">{createdMessage}</p>
                                )}
                            </div>
                        </div>
                    </div>
                </section>

                <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
                    {spaces.map((space) => (
                        <Link
                            key={space.id}
                            href={`/spaces/${space.id}`}
                            className="block rounded-[32px] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                        >
                            <div
                                className={`mb-5 flex h-32 items-center justify-center rounded-[26px] bg-gradient-to-br ${space.color} text-4xl`}
                            >
                                {space.icon}
                            </div>

                            <div className="mb-3 flex items-center justify-between">
                                <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs">
                                    {space.type}
                                </span>

                                <span className="text-xs text-neutral-400">
                                    {getSpaceCount(space)} 条资料
                                </span>
                            </div>

                            <h2 className="text-xl font-semibold">{space.name}</h2>

                            <p className="mt-3 text-sm leading-6 text-neutral-600">
                                {space.description}
                            </p>

                            <p className="mt-5 rounded-2xl bg-[#F7F1E8] p-4 text-sm leading-6 text-neutral-600">
                                {space.insightSummary}
                            </p>
                        </Link>
                    ))}
                </section>
            </div>
        </AppShell>
    );
}