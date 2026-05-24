"use client";

import Link from "next/link";
import { useState } from "react";
import { AppShell } from "../components/AppShell";
import { InlineNotice } from "../components/InlineNotice";
import {
  deleteMemory,
  getArchivedMemories,
  restoreMemory,
  useMemoryBoxState,
} from "../lib/memoryStore";

export default function ArchivePage() {
  useMemoryBoxState();
  const archivedMemories = getArchivedMemories();
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState("");

  function handleDelete(id: string) {
    deleteMemory(id);
    setPendingDeleteId(null);
    setFeedbackMessage("这条归档记忆已经从本地系统里彻底删除。");
  }

  return (
    <AppShell>
      <div className="mx-auto min-w-0 max-w-6xl space-y-6 px-1 pb-8 pt-2">
        <header className="surface-card rounded-[20px] px-6 py-7 md:px-8">
          <p className="eyebrow">Archive</p>
          <h1 className="mt-3 break-words text-4xl font-semibold leading-tight sm:text-5xl">
            让不再需要的记忆
            <br />
            安静退场。
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--muted)] md:text-base">
            归档不是消失，而是退出主动记忆流。真正重要的内容，会继续留在 Today、Review、Space 和 Memory 里。
          </p>
        </header>

        {feedbackMessage ? (
          <InlineNotice title="Archive 已更新" tone="success">
            {feedbackMessage}
          </InlineNotice>
        ) : null}

        {pendingDeleteId ? (
          <InlineNotice
            title="确认彻底删除这条归档记忆？"
            tone="danger"
            actions={
              <>
                <button
                  onClick={() => handleDelete(pendingDeleteId)}
                  className="secondary-button rounded-full px-4 py-2 text-sm font-semibold"
                >
                  彻底删除
                </button>
                <button
                  onClick={() => setPendingDeleteId(null)}
                  className="rounded-full border border-[var(--line)] bg-white/75 px-4 py-2 text-sm text-[var(--muted)]"
                >
                  先保留
                </button>
              </>
            }
          >
            删除后它会完全离开本地记忆系统，无法再恢复。
          </InlineNotice>
        ) : null}

        {archivedMemories.length === 0 ? (
          <section className="surface-card rounded-[20px] p-8 text-center">
            <h2 className="text-2xl font-semibold">这里还没有归档记忆</h2>
            <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
              当你在 Review 或详情页里判断“它不再属于主动记忆流”时，它会出现在这里。
            </p>
            <Link
              href="/memory"
              className="primary-button mt-6 inline-flex rounded-full px-5 py-3 text-sm font-semibold"
            >
              回到记忆墙
            </Link>
          </section>
        ) : (
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {archivedMemories.map((memory) => (
              <article
                key={memory.id}
                className="surface-card rounded-[18px] p-5"
              >
                <div className="mb-4 h-2 rounded-full bg-[var(--blue)]" />
                <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
                  <span className="rounded-full bg-[var(--paper-soft)] px-3 py-1">
                    {memory.type}
                  </span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">
                    已归档
                  </span>
                </div>
                <h2 className="mt-4 text-lg font-semibold">{memory.title}</h2>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                  {memory.summary}
                </p>
                <div className="mt-4 rounded-[16px] bg-[var(--paper-soft)] p-4 text-sm leading-6 text-[var(--muted)]">
                  保存原因：{memory.reason}
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  <Link
                    href={`/memory/${memory.id}`}
                    className="secondary-button rounded-full px-4 py-2 text-sm"
                  >
                    查看详情
                  </Link>
                  <button
                    onClick={() => {
                      restoreMemory(memory.id);
                      setPendingDeleteId(null);
                      setFeedbackMessage(`已把「${memory.title}」恢复回主动记忆流。`);
                    }}
                    className="primary-button rounded-full px-4 py-2 text-sm font-semibold"
                  >
                    恢复
                  </button>
                  <button
                    onClick={() => {
                      setPendingDeleteId(memory.id);
                      setFeedbackMessage("");
                    }}
                    className="secondary-button rounded-full px-4 py-2 text-sm"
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
