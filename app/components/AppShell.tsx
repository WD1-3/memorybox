"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const navItems = [
    {
        name: "Today",
        href: "/",
        description: "今日记忆",
    },
    {
        name: "Memory",
        href: "/memory",
        description: "资料流",
    },
    {
        name: "Capture",
        href: "/capture",
        description: "快速保存",
    },
    {
        name: "Review",
        href: "/review",
        description: "每日复习",
    },
    {
        name: "Spaces",
        href: "/spaces",
        description: "项目空间",
    },
    {
        name: "Archive",
        href: "/archive",
        description: "归档箱",
    },
];

export function AppShell({ children }: { children: ReactNode }) {
    const pathname = usePathname();

    return (
        <main className="min-h-screen bg-[#F7F1E8] text-[#1F1F1F]">
            <div className="mx-auto flex min-h-screen max-w-7xl">
                <aside className="hidden w-64 shrink-0 border-r border-black/5 px-6 py-8 md:block">
                    <div className="mb-10">
                        <p className="text-sm text-neutral-500">MemoryBox</p>
                        <h1 className="mt-2 text-2xl font-bold">记忆盒</h1>
                    </div>

                    <nav className="space-y-2">
                        {navItems.map((item) => {
                            const isActive = pathname === item.href;

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`block rounded-2xl px-4 py-3 transition ${isActive
                                        ? "bg-black text-white shadow-sm"
                                        : "text-neutral-600 hover:bg-white/70 hover:text-black"
                                        }`}
                                >
                                    <div className="text-sm font-medium">{item.name}</div>
                                    <div
                                        className={`mt-1 text-xs ${isActive ? "text-white/70" : "text-neutral-400"
                                            }`}
                                    >
                                        {item.description}
                                    </div>
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="mt-10 rounded-[24px] bg-white/70 p-5 shadow-sm">
                        <p className="text-sm font-medium">AI Curator</p>
                        <p className="mt-2 text-sm leading-6 text-neutral-500">
                            我会帮你重新想起那些重要但快被忘掉的资料。
                        </p>
                    </div>
                </aside>

                <section className="flex-1 px-6 py-8">{children}</section>
            </div>
        </main>
    );
}