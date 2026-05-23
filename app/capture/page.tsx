"use client";

import Link from "next/link";
import { useState } from "react";
import { AppShell } from "../components/AppShell";
import { addMemory, type MemoryItem } from "../lib/memoryStore";

export default function CapturePage() {
    const [content, setContent] = useState("");
    const [savedMemory, setSavedMemory] = useState<MemoryItem | null>(null);

    function handleSave() {
        if (!content.trim()) {
            alert("请先输入一个链接或一段文字");
            return;
        }

        const memory = addMemory(content);
        setSavedMemory(memory);
        setContent("");
    }

    return (
        <AppShell>
            <div className="mx-auto max-w-4xl">
                <header className="mb-8">
                    <p className="text-sm text-neutral-500">Capture</p>
                    <h1 className="mt-2 text-4xl font-bold tracking-tight">
                        先保存，后整理
                    </h1>
                    <p className="mt-3 max-w-2xl text-neutral-600">
                        把链接、摘录、灵感先丢进 MemoryBox。AI 会在后面帮你理解、摘要和安排复习。
                    </p>
                </header>

                <section className="rounded-[32px] bg-white/80 p-8 shadow-sm">
                    <label className="text-sm font-medium text-neutral-600">
                        输入 URL 或文本
                    </label>

                    <textarea
                        value={content}
                        onChange={(event) => {
                            setContent(event.target.value);
                            setSavedMemory(null);
                        }}
                        placeholder="例如：https://example.com/article 或者粘贴一段你想保存的文字"
                        className="mt-4 h-56 w-full resize-none rounded-[24px] border border-black/5 bg-[#FBF8F2] p-5 text-sm leading-6 outline-none transition focus:border-black/20"
                    />

                    <div className="mt-5 flex flex-wrap items-center gap-3">
                        <button
                            onClick={handleSave}
                            className="rounded-full bg-black px-6 py-3 text-sm font-medium text-white"
                        >
                            保存到 MemoryBox
                        </button>

                        <p className="text-sm text-neutral-500">
                            保存后会自动生成标题、摘要、标签和保存原因。
                        </p>
                    </div>

                    {savedMemory && (
                        <div className="mt-6 rounded-[24px] bg-green-50 p-5 text-sm text-green-700">
                            <p className="font-medium">已保存：{savedMemory.title}</p>
                            <p className="mt-2">{savedMemory.reason}</p>

                            <Link
                                href="/memory"
                                className="mt-4 inline-flex rounded-full bg-green-100 px-4 py-2 text-sm font-medium text-green-800"
                            >
                                去 Memory 查看
                            </Link>
                        </div>
                    )}
                </section>

                <section className="mt-8 grid gap-4 md:grid-cols-3">
                    <div className="rounded-[24px] bg-white/70 p-5 shadow-sm">
                        <p className="font-medium">URL</p>
                        <p className="mt-2 text-sm leading-6 text-neutral-500">
                            保存文章、网页、工具、竞品页面。
                        </p>
                    </div>

                    <div className="rounded-[24px] bg-white/70 p-5 shadow-sm">
                        <p className="font-medium">Text</p>
                        <p className="mt-2 text-sm leading-6 text-neutral-500">
                            保存灵感、摘录、想法、金句。
                        </p>
                    </div>

                    <div className="rounded-[24px] bg-white/70 p-5 shadow-sm">
                        <p className="font-medium">AI</p>
                        <p className="mt-2 text-sm leading-6 text-neutral-500">
                            后续会接入真实 AI，自动理解内容。
                        </p>
                    </div>
                </section>
            </div>
        </AppShell>
    );
}