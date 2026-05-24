"use client";

import Link from "next/link";
import { startTransition, useState } from "react";
import { AppShell } from "../components/AppShell";
import { InlineNotice } from "../components/InlineNotice";
import {
  addMemory,
  getCaptureInsight,
  getRecommendedSpace,
  getReviewLaterLabel,
  getTodayReviewItems,
  useMemoryBoxState,
  type MemoryItem,
} from "../lib/memoryStore";

export default function CapturePage() {
  useMemoryBoxState();
  const [content, setContent] = useState("");
  const [reason, setReason] = useState("");
  const [savedMemory, setSavedMemory] = useState<MemoryItem | null>(null);
  const [validationMessage, setValidationMessage] = useState("");

  function handleSave() {
    if (!content.trim()) {
      setValidationMessage("先放进来一条内容，链接、摘录或一句想法都可以。");
      return;
    }

    startTransition(() => {
      const memory = addMemory(content, reason);
      setSavedMemory(memory);
      setValidationMessage("");
      setContent("");
      setReason("");
    });
  }

  const recommendedSpace = savedMemory ? getRecommendedSpace(savedMemory) : null;
  const previewQueue = getTodayReviewItems();

  return (
    <AppShell>
      <div className="mx-auto min-w-0 max-w-6xl space-y-6 px-1 pb-8 pt-2">
        <header className="surface-card rounded-[20px] px-6 py-7 md:px-8">
          <p className="eyebrow">Capture</p>
          <div className="mt-3 grid gap-4 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
            <div>
              <h1 className="break-words text-4xl font-semibold leading-tight sm:text-5xl">
                先接住它，
                <br />
                再让它慢慢变清楚。
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--muted)] md:text-base">
                Capture 不想让你填表。内容先进入系统，再由 AI 给出第一轮理解、推荐主题和回归时机。
              </p>
            </div>

            <div className="apple-panel rounded-[18px] p-5">
              <p className="eyebrow">After Save</p>
              <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
                保存之后立刻反馈，而不是让 Capture 停在“提交成功”。内容会马上得到一份可继续行动的解释。
              </p>
            </div>
          </div>
        </header>

        <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
          <div className="surface-card rounded-[20px] p-6 md:p-8">
            <label className="text-sm font-semibold text-[var(--muted)]">
              内容本身
            </label>
            <textarea
              value={content}
              onChange={(event) => {
                setContent(event.target.value);
                setSavedMemory(null);
                setValidationMessage("");
              }}
              placeholder="可以直接贴链接，也可以贴一段文字、摘录或突然出现的想法。"
              className="mt-4 h-56 w-full resize-none rounded-[16px] border border-[var(--line)] bg-[var(--paper-soft)] px-5 py-5 text-sm leading-7 outline-none"
            />

            <label className="mt-5 block text-sm font-semibold text-[var(--muted)]">
              为什么想把它留下（可选）
            </label>
            <textarea
              value={reason}
              onChange={(event) => {
                setReason(event.target.value);
                setSavedMemory(null);
              }}
              placeholder="一句话就够，比如：这条可能会影响我后面的产品判断。"
              className="mt-4 h-28 w-full resize-none rounded-[16px] border border-[var(--line)] bg-white px-5 py-4 text-sm leading-7 outline-none"
            />

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                onClick={handleSave}
                className="primary-button rounded-full px-6 py-3 text-sm font-semibold"
              >
                放进 MemoryBox
              </button>
              <p className="text-sm text-[var(--muted)]">
                先轻保存，系统随后补上标题、摘要、推荐主题和复习时机。
              </p>
            </div>

            {validationMessage ? (
              <div className="mt-5">
                <InlineNotice title="还差一点内容" tone="warning">
                  {validationMessage}
                </InlineNotice>
              </div>
            ) : null}
          </div>

          <section className="surface-card rounded-[20px] p-6 md:p-8">
            <p className="eyebrow">Instant Feedback</p>

            {savedMemory ? (
              <>
                <div className="apple-panel mt-4 rounded-[18px] p-5">
                  <p className="text-sm font-semibold">AI 初步理解</p>
                  <h2 className="mt-3 text-2xl font-semibold">{savedMemory.title}</h2>
                  <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
                    {savedMemory.summary}
                  </p>
                </div>

                <div className="mt-4 rounded-[16px] border border-[var(--line)] bg-white p-5">
                  <p className="text-sm font-semibold">为什么它会回来</p>
                  <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
                    {getCaptureInsight(savedMemory.id)}
                  </p>
                </div>

                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  <div className="rounded-[16px] bg-[var(--paper-soft)] p-5">
                    <p className="text-sm font-semibold">候选 Space</p>
                    <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
                      {recommendedSpace?.name ?? "Top of Mind"}
                    </p>
                  </div>

                  <div className="rounded-[16px] bg-[var(--paper-soft)] p-5">
                    <p className="text-sm font-semibold">建议回看时机</p>
                    <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
                      {getReviewLaterLabel(savedMemory)}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-3">
                  <Link
                    href="/review"
                    className="primary-button rounded-full px-5 py-3 text-sm font-semibold"
                  >
                    直接去 Review
                  </Link>
                  <Link
                    href={`/spaces/${recommendedSpace?.id ?? "top-of-mind"}`}
                    className="secondary-button rounded-full px-5 py-3 text-sm"
                  >
                    去看推荐 Space
                  </Link>
                </div>
              </>
            ) : (
              <>
                <h2 className="mt-3 text-2xl font-semibold leading-tight">
                  保存之后，这里会立刻告诉你它进入了什么语境。
                </h2>
                <p className="mt-4 text-sm leading-7 text-[var(--muted)]">
                  Capture 的丰富性不来自更多字段，而来自保存后马上出现的理解、去向和下一步动作。
                </p>
                <div className="mt-6 space-y-3">
                  <div className="rounded-[16px] border border-[var(--line)] bg-white p-4 text-sm leading-6 text-[var(--muted)]">
                    候选标题和摘要
                  </div>
                  <div className="rounded-[16px] border border-[var(--line)] bg-white p-4 text-sm leading-6 text-[var(--muted)]">
                    推荐 Space
                  </div>
                  <div className="rounded-[16px] border border-[var(--line)] bg-white p-4 text-sm leading-6 text-[var(--muted)]">
                    建议回看时机
                  </div>
                </div>
              </>
            )}
          </section>
        </section>

        <section className="surface-card rounded-[20px] p-6 md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="eyebrow">Today Queue</p>
              <h2 className="mt-3 text-xl font-semibold">今天已经在等你的记忆</h2>
            </div>
            <Link href="/review" className="text-sm text-[var(--blue)]">
              去看全部队列
            </Link>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {previewQueue.map((memory) => (
              <div
                key={memory.id}
                className="rounded-[16px] border border-[var(--line)] bg-white p-4"
              >
                <p className="text-xs text-[var(--muted)]">{memory.type}</p>
                <h3 className="mt-2 text-base font-semibold">{memory.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                  {memory.whyNow}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
