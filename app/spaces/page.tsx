"use client";

import Link from "next/link";
import { useState } from "react";
import { AppShell } from "../components/AppShell";
import { InlineNotice } from "../components/InlineNotice";
import {
  createCustomSpace,
  getSpaceStats,
  useMemoryBoxState,
} from "../lib/memoryStore";

export default function SpacesPage() {
  const state = useMemoryBoxState();
  const [spaceName, setSpaceName] = useState("");
  const [spaceDescription, setSpaceDescription] = useState("");
  const [createdMessage, setCreatedMessage] = useState("");
  const [validationMessage, setValidationMessage] = useState("");

  const spaces = [...state.spaces].sort((left, right) => {
    const leftScore = left.type === "pinned" ? 2 : left.type === "ai" ? 1 : 0;
    const rightScore = right.type === "pinned" ? 2 : right.type === "ai" ? 1 : 0;

    return rightScore - leftScore;
  });

  function handleCreateSpace() {
    if (!spaceName.trim()) {
      setCreatedMessage("");
      setValidationMessage("先给这个私人视角起一个名字，哪怕只是一个暂时的主题。");
      return;
    }

    const nextSpace = createCustomSpace({
      name: spaceName,
      description: spaceDescription,
    });

    setSpaceName("");
    setSpaceDescription("");
    setValidationMessage("");
    setCreatedMessage(`已创建个人空间：${nextSpace.name}`);
  }

  return (
    <AppShell>
      <div className="mx-auto min-w-0 max-w-6xl space-y-6 px-1 pb-8 pt-2">
        <header className="surface-card rounded-[20px] px-6 py-7 md:px-8">
          <p className="eyebrow">Spaces</p>
          <div className="mt-3 grid gap-4 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <div>
              <h1 className="break-words text-4xl font-semibold leading-tight sm:text-5xl">
                让记忆变成主题，
                <br />
                而不是文件夹。
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--muted)] md:text-base">
                Space 在 V0.2 里首先是 AI 提议的主题场。用户可以接受或微调，但不需要从零搭目录树。
              </p>
            </div>

            <div className="apple-panel rounded-[18px] p-5">
              <p className="eyebrow">Theme Signal</p>
              <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
                这里更像“你最近真正持续在靠近什么”，而不是“你手动把东西分进了哪几个文件夹”。
              </p>
            </div>
          </div>
        </header>

        <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {spaces.map((space) => {
            const stats = getSpaceStats(space.id);

            return (
              <Link
                key={space.id}
                href={`/spaces/${space.id}`}
                className="surface-card rounded-[18px] p-5 hover:-translate-y-0.5"
              >
                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-[16px] bg-[var(--blue-soft)] text-2xl text-[var(--blue)]">
                  {space.icon}
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
                  <span className="rounded-full bg-[var(--paper-soft)] px-3 py-1">
                    {space.type === "pinned"
                      ? "Pinned"
                      : space.type === "ai"
                        ? "AI Theme"
                        : "Personal Lens"}
                  </span>
                  <span>{stats.activeItemCount} 条记忆</span>
                  {stats.dueItemCount > 0 ? (
                    <span className="rounded-full bg-[var(--blue-soft)] px-3 py-1 text-[var(--blue)]">
                      {stats.dueItemCount} 条待复习
                    </span>
                  ) : null}
                </div>

                <h2 className="mt-4 text-xl font-semibold">{space.name}</h2>
                <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                  {space.description}
                </p>

                <div className="mt-5 rounded-[16px] bg-[var(--paper-soft)] p-4">
                  <p className="text-xs text-[var(--muted)]">AI 建议</p>
                  <p className="mt-2 text-sm leading-6">{space.signal}</p>
                </div>

                <p className="mt-4 text-sm leading-6 text-[var(--muted)]">
                  {space.insightSummary}
                </p>
              </Link>
            );
          })}
        </section>

        <section className="grid gap-6 xl:grid-cols-[1fr_1.15fr]">
          <div className="surface-card rounded-[20px] p-6">
            <p className="eyebrow">AI Insight</p>
            <h2 className="mt-3 text-2xl font-semibold">为什么先做主题场</h2>
            <div className="mt-5 space-y-4 text-sm leading-7 text-[var(--muted)]">
              <p>
                主题场让 Review 的“加入 Space”变成一个自然的去向，而不是把用户送回分类工作。
              </p>
              <p>
                它也让 Today 和 Memory 有了共同语言：不是“这条内容属于哪类”，而是“它正在靠近哪个长期主题”。
              </p>
            </div>
          </div>

          <div className="surface-card rounded-[20px] p-6">
            <p className="eyebrow">Optional</p>
            <h2 className="mt-3 text-2xl font-semibold">创建个人视角空间</h2>
            <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
              这是次要能力。Space 的默认逻辑仍然由 AI 提议主题，手动创建只是给你保留一条私人补充路径。
            </p>

            <div className="mt-5 space-y-4">
              <input
                value={spaceName}
                onChange={(event) => {
                  setSpaceName(event.target.value);
                  setCreatedMessage("");
                  setValidationMessage("");
                }}
                placeholder="比如：毕业设计答辩、长期写作、今年想学的东西"
                className="w-full rounded-full border border-[var(--line)] bg-[var(--paper-soft)] px-5 py-4 text-sm outline-none"
              />

              <textarea
                value={spaceDescription}
                onChange={(event) => {
                  setSpaceDescription(event.target.value);
                  setCreatedMessage("");
                }}
                placeholder="给这个个人视角空间留一句短说明。"
                className="h-28 w-full resize-none rounded-[16px] border border-[var(--line)] bg-white px-5 py-4 text-sm leading-7 outline-none"
              />

              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={handleCreateSpace}
                  className="primary-button rounded-full px-5 py-3 text-sm font-semibold"
                >
                  创建个人空间
                </button>
                {createdMessage ? (
                  <p className="text-sm text-[var(--muted)]">{createdMessage}</p>
                ) : null}
              </div>

              {validationMessage ? (
                <InlineNotice title="还不能创建这个空间" tone="warning">
                  {validationMessage}
                </InlineNotice>
              ) : null}
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
