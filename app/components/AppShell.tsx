"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

type AppShellMode = "workspace" | "immersive";

const navItems = [
  {
    name: "Today",
    href: "/",
    description: "今日回访理由",
  },
  {
    name: "Capture",
    href: "/capture",
    description: "保存入口",
  },
  {
    name: "Review",
    href: "/review",
    description: "每日复习",
  },
  {
    name: "Spaces",
    href: "/spaces",
    description: "智能空间",
  },
  {
    name: "Memory",
    href: "/memory",
    description: "记忆墙",
  },
  {
    name: "Tasks",
    href: "/tasks",
    description: "资料转行动",
  },
  {
    name: "Cards",
    href: "/cards",
    description: "长期复习卡",
  },
  {
    name: "Settings",
    href: "/settings",
    description: "Data backup",
  },
];

export function AppShell({
  children,
  mode = "workspace",
}: {
  children: ReactNode;
  mode?: AppShellMode;
}) {
  const pathname = usePathname();

  if (mode === "immersive") {
    return (
      <main className="min-h-screen overflow-x-hidden bg-[var(--paper)] text-[var(--ink)]">
        <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-4 py-6 sm:px-6 md:px-8">
          <div className="mb-6 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Link
              href="/"
              className="secondary-button inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm"
            >
              返回 Today
            </Link>

            <Link
              href="/capture"
              className="primary-button inline-flex items-center rounded-full px-4 py-2 text-sm font-semibold"
            >
              快速保存
            </Link>
          </div>

          {children}
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen overflow-x-hidden bg-[var(--paper)] text-[var(--ink)]">
      <div className="mx-auto flex min-h-screen max-w-[1440px] gap-4 px-3 py-3 sm:gap-6 sm:px-4 md:px-6">
        <aside className="surface-card hidden w-[292px] shrink-0 rounded-[20px] p-6 lg:block">
          <div className="mb-9">
            <p className="eyebrow">MemoryBox</p>
            <h1 className="mt-3 text-3xl font-semibold leading-tight">
              记忆不是收藏，
              <br />
              是会回来。
            </h1>
            <p className="mt-4 max-w-xs text-sm leading-6 text-[var(--muted)]">
              一个浅色、克制的个人记忆空间。先保存，再复习，最后把重要内容推进长期主题。
            </p>
          </div>

          <nav className="space-y-2">
            {navItems.map((item) => {
              const isActive = pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`block rounded-[14px] px-4 py-4 ${
                    isActive
                      ? "bg-[var(--blue-soft)] text-[var(--blue)]"
                      : "text-[var(--ink)] hover:bg-[var(--paper-soft)]"
                  }`}
                >
                  <div className="text-sm font-semibold">{item.name}</div>
                  <div
                    className={`mt-1 text-xs leading-5 ${
                      isActive ? "text-[var(--blue)]" : "text-[var(--muted)]"
                    }`}
                  >
                    {item.description}
                  </div>
                </Link>
              );
            })}
          </nav>

          <div className="apple-panel mt-9 rounded-[18px] p-5">
            <p className="eyebrow">AI Curator</p>
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
              今天只做一件事：把该回来的内容带回来，并帮你做一个明确决定。
            </p>
            <Link
              href="/review"
              className="primary-button mt-5 inline-flex rounded-full px-4 py-2 text-sm font-semibold"
            >
              开始 3 分钟复习
            </Link>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <div className="surface-card mb-4 rounded-[20px] p-4 lg:hidden">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <p className="eyebrow">MemoryBox</p>
                <h1 className="mt-2 text-2xl font-semibold leading-tight">
                  记忆会回来。
                </h1>
                <p className="mt-3 max-w-sm text-sm leading-6 text-[var(--muted)]">
                  保存、复习、判断和沉淀，都在这个轻量 Web 闭环里完成。
                </p>
              </div>

              <Link
                href="/capture"
                className="primary-button inline-flex self-start rounded-full px-4 py-2 text-sm font-semibold"
              >
                快速保存
              </Link>
            </div>

            <nav className="mt-5 flex gap-2 overflow-x-auto pb-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${
                      isActive
                        ? "bg-[var(--blue-soft)] text-[var(--blue)]"
                        : "bg-[var(--paper-soft)] text-[var(--muted)]"
                    }`}
                  >
                    {item.name}
                  </Link>
                );
              })}
            </nav>
          </div>

          <section className="min-w-0">{children}</section>
        </div>
      </div>
    </main>
  );
}
