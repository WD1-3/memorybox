"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { AppShell } from "../../components/AppShell";
import { InlineNotice } from "../../components/InlineNotice";
import {
  deleteCustomSpace,
  getSpaceById,
  getSpaceCuratorSnapshot,
  getSpaceItems,
  getSpaceMemoryReason,
  getSpaceStats,
  isDefaultSpace,
  removeMemoryFromSpace,
  useMemoryBoxState,
} from "../../lib/memoryStore";

export default function SpaceDetailPage() {
  const params = useParams();
  const router = useRouter();
  useMemoryBoxState();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState("");

  const spaceId = String(params.id);
  const space = getSpaceById(spaceId);
  const items = getSpaceItems(spaceId);
  const stats = getSpaceStats(spaceId);
  const curatorSnapshot = getSpaceCuratorSnapshot(spaceId);

  if (!space) {
    return (
      <AppShell>
        <div className="mx-auto max-w-4xl px-1 pb-8 pt-2">
          <section className="surface-card rounded-[32px] p-8">
            <h1 className="text-2xl font-semibold">没有找到这个空间</h1>
            <Link
              href="/spaces"
              className="primary-button mt-6 inline-flex rounded-full px-5 py-3 text-sm font-semibold"
            >
              回到 Spaces
            </Link>
          </section>
        </div>
      </AppShell>
    );
  }

  const canDelete = !isDefaultSpace(space.id);

  function handleDeleteSpace() {
    if (!space) {
      return;
    }

    const success = deleteCustomSpace(space.id);

    if (success) {
      router.push("/spaces");
    }
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl space-y-6 px-1 pb-8 pt-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/spaces" className="text-sm text-[var(--muted)]">
            返回 Spaces
          </Link>

          {canDelete ? (
            <button
              onClick={() => setShowDeleteConfirm((current) => !current)}
              className="secondary-button rounded-full px-4 py-2 text-sm"
            >
              删除这个空间
            </button>
          ) : null}
        </div>

        {showDeleteConfirm ? (
          <InlineNotice
            title={`确认删除「${space.name}」？`}
            tone="danger"
            actions={
              <>
                <button
                  onClick={handleDeleteSpace}
                  className="secondary-button rounded-full px-4 py-2 text-sm font-semibold"
                >
                  删除空间
                </button>
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="rounded-full border border-[var(--line)] bg-white/75 px-4 py-2 text-sm text-[var(--muted)]"
                >
                  先保留
                </button>
              </>
            }
          >
            空间里的记忆不会被删除，只会从这个主题场里移除。
          </InlineNotice>
        ) : null}

        {feedbackMessage ? (
          <InlineNotice title="空间已更新" tone="success">
            {feedbackMessage}
          </InlineNotice>
        ) : null}

        <section className="surface-card overflow-hidden rounded-[20px]">
          <div className="p-8">
            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-[16px] bg-[var(--blue-soft)] text-2xl text-[var(--blue)]">
              {space.icon}
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--muted)]">
              <span className="rounded-full bg-[var(--paper-soft)] px-3 py-1">
                {space.type === "pinned"
                  ? "Pinned"
                  : space.type === "ai"
                    ? "AI Theme"
                    : "Personal Lens"}
              </span>
              <span>{stats.activeItemCount} 条记忆</span>
              <span>最近加入 {stats.recentAddedLabel}</span>
              <span>{stats.dueItemCount} 条待复习</span>
            </div>

            <h1 className="mt-5 text-4xl font-semibold leading-tight md:text-5xl">
              {space.name}
            </h1>
            <p className="mt-4 max-w-3xl text-base leading-8 text-[var(--muted)]">
              {space.description}
            </p>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1fr_1fr]">
          <div className="surface-card rounded-[20px] p-6 lg:col-span-2">
            <p className="eyebrow">Space Stats</p>
            <div className="mt-4 grid gap-3 md:grid-cols-3">
              {[
                {
                  label: "资料数",
                  value: stats.activeItemCount,
                  detail: "当前活跃资料",
                },
                {
                  label: "最近加入",
                  value: stats.recentAddedLabel,
                  detail: "来自 Review 或详情页动作",
                },
                {
                  label: "待复习",
                  value: stats.dueItemCount,
                  detail: "现在适合回看的资料",
                },
              ].map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-[16px] bg-[var(--paper-soft)] p-4"
                >
                  <p className="text-xs text-[var(--muted)]">{metric.label}</p>
                  <p className="mt-2 text-lg font-semibold">{metric.value}</p>
                  <p className="mt-2 text-xs text-[var(--muted)]">{metric.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="surface-card rounded-[20px] p-6">
            <p className="eyebrow">Signal</p>
            <h2 className="mt-3 text-2xl font-semibold">当前主题信号</h2>
            <p className="mt-4 text-sm leading-7 text-[var(--muted)]">
              {space.signal}
            </p>
          </div>

          <div className="surface-card rounded-[20px] p-6">
            <p className="eyebrow">Next Step</p>
            <h2 className="mt-3 text-2xl font-semibold">下一步更适合做什么</h2>
            <p className="mt-4 text-sm leading-7 text-[var(--muted)]">
              {space.nextStep}
            </p>
          </div>
        </section>

        <section className="surface-card rounded-[20px] p-6">
          <p className="eyebrow">AI Insight</p>
          <h2 className="mt-3 text-2xl font-semibold leading-tight">
            这个主题现在在说明什么？
          </h2>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-[var(--muted)]">
            {space.insightSummary}
          </p>
        </section>

        {curatorSnapshot ? (
          <section className="surface-card rounded-[20px] p-6 md:p-8">
            <p className="eyebrow">Curator Lens</p>
            <h2 className="mt-3 text-2xl font-semibold leading-tight">
              为什么这些记忆会聚在这里
            </h2>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-[var(--muted)]">
              {curatorSnapshot.headline}
            </p>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-[var(--muted)]">
              {curatorSnapshot.summary}
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              {curatorSnapshot.chips.map((chip) => (
                <span
                  key={chip}
                  className="rounded-full bg-[var(--paper-soft)] px-4 py-2 text-sm text-[var(--muted)]"
                >
                  {chip}
                </span>
              ))}
            </div>

            <div className="mt-6 rounded-[16px] border border-[var(--line)] bg-white p-5">
              <p className="text-sm font-semibold">策展下一步</p>
              <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
                {curatorSnapshot.nextPrompt}
              </p>
            </div>
          </section>
        ) : null}

        {items.length === 0 ? (
          <section className="surface-card rounded-[20px] p-8 text-center">
            <h2 className="text-2xl font-semibold">这个空间还没有记忆进入</h2>
            <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
              最自然的路径是先在 Review 里接受 AI 推荐，或者在记忆详情页手动推进到这里。
            </p>
            <Link
              href="/review"
              className="primary-button mt-6 inline-flex rounded-full px-5 py-3 text-sm font-semibold"
            >
              去做 Review
            </Link>
          </section>
        ) : (
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {items.map((memory) => {
              const reason = getSpaceMemoryReason(space.id, memory);

              return (
                <article
                  key={memory.id}
                  className="surface-card rounded-[18px] p-5"
                >
                  <div className="mb-4 h-2 rounded-full bg-[var(--blue)]" />
                  <div className="flex items-center justify-between gap-3 text-xs text-[var(--muted)]">
                    <span>{memory.type}</span>
                    <span>{memory.time}</span>
                  </div>
                  <h2 className="mt-3 text-lg font-semibold">{memory.title}</h2>
                  <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                    {memory.summary}
                  </p>

                  <div className="mt-4 rounded-[16px] bg-[var(--paper-soft)] p-4">
                    <span className="rounded-full bg-white px-3 py-1 text-xs text-[var(--muted)]">
                      {reason.label}
                    </span>
                    <p className="mt-3 text-sm font-semibold">{reason.title}</p>
                    <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                      {reason.detail}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    <Link
                      href={`/memory/${memory.id}`}
                      className="secondary-button rounded-full px-4 py-2 text-sm"
                    >
                      查看记忆
                    </Link>
                    <button
                      onClick={() => {
                        removeMemoryFromSpace(space.id, memory.id);
                        setShowDeleteConfirm(false);
                        setFeedbackMessage(`已把「${memory.title}」移出这个主题场。`);
                      }}
                      className="secondary-button rounded-full px-4 py-2 text-sm"
                    >
                      移出空间
                    </button>
                  </div>
                </article>
              );
            })}
          </section>
        )}

        <section className="surface-card rounded-[20px] p-6">
          <p className="eyebrow">Recommended Action</p>
          <h2 className="mt-3 text-2xl font-semibold">推荐下一步</h2>
          <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
            {stats.activeItemCount >= 3
              ? "这个主题已经有足够材料，可以先生成一版 Space Summary，看看它是否指向同一个长期判断。"
              : stats.dueItemCount > 0
                ? "这里有资料已经到了回看窗口，下一步更适合复习这个 Space。"
                : "这个空间还需要更多材料，先从 Memory 添加资料会更自然。"}
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            {stats.activeItemCount >= 3 ? (
              <button className="primary-button rounded-full px-5 py-3 text-sm font-semibold">
                生成 Space Summary
              </button>
            ) : stats.dueItemCount > 0 ? (
              <Link
                href="/review"
                className="primary-button rounded-full px-5 py-3 text-sm font-semibold"
              >
                复习这个 Space
              </Link>
            ) : (
              <Link
                href="/memory"
                className="primary-button rounded-full px-5 py-3 text-sm font-semibold"
              >
                从 Memory 添加资料
              </Link>
            )}
            <Link
              href="/memory"
              className="secondary-button rounded-full px-5 py-3 text-sm"
            >
              打开 Memory
            </Link>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
