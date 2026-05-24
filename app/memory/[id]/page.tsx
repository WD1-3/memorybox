"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { AppShell } from "../../components/AppShell";
import { InlineNotice } from "../../components/InlineNotice";
import {
  addMemoryToSpace,
  archiveMemory,
  deleteMemory,
  getMemoryById,
  getMemoryReviewActions,
  getMemorySpaceNames,
  getReviewActionLabel,
  getRecommendedAction,
  getRecommendedSpace,
  getSpaceMemoryReason,
  getSpaceDisplayName,
  restoreMemory,
  useMemoryBoxState,
} from "../../lib/memoryStore";

function SpacePicker({
  memoryId,
  recommendedSpaceId,
  currentSpaceNames,
  onSubmit,
  spaces,
}: {
  memoryId: string;
  recommendedSpaceId: string | null;
  currentSpaceNames: string[];
  onSubmit: (spaceName: string, alreadyInSpace: boolean) => void;
  spaces: ReturnType<typeof useMemoryBoxState>["spaces"];
}) {
  const [selectedSpaceId, setSelectedSpaceId] = useState(
    recommendedSpaceId ?? spaces[0]?.id ?? ""
  );

  if (spaces.length === 0) {
    return null;
  }

  return (
    <div className="mt-5 flex gap-2">
      <select
        value={selectedSpaceId}
        onChange={(event) => setSelectedSpaceId(event.target.value)}
        className="min-w-0 flex-1 rounded-full border border-[var(--line)] bg-[var(--paper-soft)] px-4 py-3 text-sm outline-none"
      >
        {spaces.map((space) => (
          <option key={space.id} value={space.id}>
            {space.name}
          </option>
        ))}
      </select>
      <button
        onClick={() => {
          const selectedSpaceName =
            spaces.find((space) => space.id === selectedSpaceId)?.name ?? "Top of Mind";
          const alreadyInSpace = currentSpaceNames.includes(selectedSpaceName);

          if (!alreadyInSpace) {
            addMemoryToSpace(selectedSpaceId, memoryId);
          }

          onSubmit(selectedSpaceName, alreadyInSpace);
        }}
        className="primary-button rounded-full px-4 py-3 text-sm font-semibold"
      >
        加入
      </button>
    </div>
  );
}

export default function MemoryDetailPage() {
  const params = useParams();
  const router = useRouter();
  const state = useMemoryBoxState();
  const memoryId = String(params.id);
  const memory = getMemoryById(memoryId);
  const recommendedSpace = memory ? getRecommendedSpace(memory) : null;
  const recommendedSpaceReason =
    memory && recommendedSpace ? getSpaceMemoryReason(recommendedSpace.id, memory) : null;
  const currentSpaceNames = getMemorySpaceNames(memoryId);
  const reviewHistory = getMemoryReviewActions(memoryId).slice(0, 3);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [feedbackTone, setFeedbackTone] = useState<"success" | "warning">("success");

  if (!memory || memory.status === "deleted") {
    return (
      <AppShell>
        <div className="mx-auto max-w-4xl px-1 pb-8 pt-2">
          <section className="surface-card rounded-[20px] p-8">
            <h1 className="text-2xl font-semibold">没有找到这条记忆</h1>
            <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
              它可能已经被删除，或者当前浏览器没有这条本地数据。
            </p>
            <Link
              href="/memory"
              className="primary-button mt-6 inline-flex rounded-full px-5 py-3 text-sm font-semibold"
            >
              回到 Memory
            </Link>
          </section>
        </div>
      </AppShell>
    );
  }

  function handleDelete() {
    if (!memory) {
      return;
    }

    deleteMemory(memory.id);
    router.push("/memory");
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl space-y-6 px-1 pb-8 pt-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/memory" className="text-sm text-[var(--muted)]">
            返回 Memory
          </Link>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/review"
              className="secondary-button rounded-full px-4 py-2 text-sm"
            >
              去 Review
            </Link>

            {memory.status === "archived" ? (
              <button
                onClick={() => {
                  restoreMemory(memory.id);
                  setShowDeleteConfirm(false);
                  setFeedbackTone("success");
                  setFeedbackMessage("这条记忆已经回到主动记忆流。");
                }}
                className="primary-button rounded-full px-4 py-2 text-sm font-semibold"
              >
                恢复记忆
              </button>
            ) : (
              <button
                onClick={() => {
                  archiveMemory(memory.id);
                  setShowDeleteConfirm(false);
                  setFeedbackTone("warning");
                  setFeedbackMessage("这条记忆已退出主动记忆流，你仍然可以在 Archive 里找回它。");
                }}
                className="primary-button rounded-full px-4 py-2 text-sm font-semibold"
              >
                归档
              </button>
            )}

            <button
              onClick={() => {
                setShowDeleteConfirm((current) => !current);
                setFeedbackMessage("");
              }}
              className="secondary-button rounded-full px-4 py-2 text-sm"
            >
              删除
            </button>
          </div>
        </div>

        {feedbackMessage ? (
          <InlineNotice
            title={feedbackTone === "success" ? "操作已更新" : "记忆已调整"}
            tone={feedbackTone === "success" ? "success" : "warning"}
          >
            {feedbackMessage}
          </InlineNotice>
        ) : null}

        {showDeleteConfirm ? (
          <InlineNotice
            title="确认彻底删除这条记忆？"
            tone="danger"
            actions={
              <>
                <button
                  onClick={handleDelete}
                  className="secondary-button rounded-full px-4 py-2 text-sm font-semibold"
                >
                  彻底删除
                </button>
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="rounded-full border border-[var(--line)] bg-white/75 px-4 py-2 text-sm text-[var(--muted)]"
                >
                  先不删
                </button>
              </>
            }
          >
            删除后它会从本地记忆系统里彻底消失，不能再通过 Archive 恢复。
          </InlineNotice>
        ) : null}

        <section className="surface-card overflow-hidden rounded-[20px]">
          <div className="p-8">
            <div className="mb-6 h-2 rounded-full bg-[var(--blue)]" />
            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--muted)]">
              <span className="rounded-full bg-[var(--paper-soft)] px-3 py-1">
                {memory.type}
              </span>
              <span>{memory.time}</span>
              <span className="rounded-full bg-white px-3 py-1">#{memory.tag}</span>
            </div>

            <h1 className="mt-5 max-w-4xl text-4xl font-semibold leading-tight md:text-5xl">
              {memory.title}
            </h1>
            <p className="mt-4 max-w-3xl text-base leading-8 text-[var(--muted)]">
              {memory.summary}
            </p>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.35fr_0.85fr]">
          <div className="space-y-6">
            <div className="surface-card rounded-[20px] p-6">
              <p className="text-sm font-semibold">原始内容</p>
              <div className="mt-4 whitespace-pre-wrap rounded-[16px] bg-[var(--paper-soft)] p-5 text-sm leading-7 text-[var(--muted)]">
                {memory.rawContent}
              </div>
            </div>

            <div className="surface-card rounded-[20px] p-6">
              <p className="text-sm font-semibold">为什么它会在现在出现</p>
              <p className="mt-4 text-sm leading-7 text-[var(--muted)]">
                {memory.whyNow}
              </p>
            </div>

            <div className="surface-card rounded-[20px] p-6">
              <p className="text-sm font-semibold">复习状态</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div className="rounded-[16px] bg-[var(--paper-soft)] p-4">
                  <p className="text-xs text-[var(--muted)]">已复习次数</p>
                  <p className="mt-2 text-lg font-semibold">{memory.reviewCount} 次</p>
                </div>
                <div className="rounded-[16px] bg-[var(--paper-soft)] p-4">
                  <p className="text-xs text-[var(--muted)]">最近一次动作</p>
                  <p className="mt-2 text-sm font-semibold">
                    {getReviewActionLabel(memory.lastAction)}
                  </p>
                </div>
                <div className="rounded-[16px] bg-[var(--paper-soft)] p-4">
                  <p className="text-xs text-[var(--muted)]">下次回看节奏</p>
                  <p className="mt-2 text-sm font-semibold">
                    {memory.status === "archived" ? "已归档，不再主动出现" : "仍会在合适时机回来"}
                  </p>
                </div>
              </div>
            </div>

            <div className="surface-card rounded-[20px] p-6">
              <p className="text-sm font-semibold">最近几次判断</p>
              {reviewHistory.length === 0 ? (
                <p className="mt-4 text-sm leading-7 text-[var(--muted)]">
                  它还没有进入过正式的 Review 判断流。
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {reviewHistory.map((action) => (
                    <div
                      key={action.id}
                       className="rounded-[16px] bg-[var(--paper-soft)] p-4"
                    >
                      <p className="text-sm font-semibold">
                        {getReviewActionLabel(action.action)}
                      </p>
                      <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                        {new Date(action.createdAt).toLocaleString("zh-CN", {
                          month: "numeric",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                        {action.spaceId ? ` · 去向 ${getSpaceDisplayName(action.spaceId)}` : ""}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <aside className="space-y-6">
            <div className="surface-card rounded-[20px] p-6">
              <p className="eyebrow">Why Saved</p>
              <p className="mt-4 text-sm leading-7 text-[var(--muted)]">{memory.reason}</p>
            </div>

            <div className="surface-card rounded-[20px] p-6">
              <p className="text-sm font-semibold">为什么推荐到这里</p>
              {recommendedSpace && recommendedSpaceReason ? (
                <>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[var(--paper-soft)] px-3 py-1 text-xs text-[var(--muted)]">
                      {recommendedSpace.name}
                    </span>
                    <span className="rounded-full bg-white px-3 py-1 text-xs text-[var(--muted)]">
                      {recommendedSpaceReason.label}
                    </span>
                  </div>
                  <p className="mt-4 text-sm font-semibold">
                    {recommendedSpaceReason.title}
                  </p>
                  <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
                    {recommendedSpaceReason.detail}
                  </p>
                </>
              ) : (
                <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
                  这条记忆还没有形成稳定的主题去向，先通过 Review 做一次明确判断会更合适。
                </p>
              )}
            </div>

            <div className="surface-card rounded-[20px] p-6">
              <p className="text-sm font-semibold">已经进入的空间</p>
              {currentSpaceNames.length === 0 ? (
                <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
                  这条记忆还没有进入任何主题空间。
                </p>
              ) : (
                <div className="mt-4 flex flex-wrap gap-2">
                  {currentSpaceNames.map((name) => (
                    <span
                      key={name}
                      className="rounded-full bg-[var(--paper-soft)] px-3 py-1 text-xs text-[var(--muted)]"
                    >
                      {name}
                    </span>
                  ))}
                </div>
              )}

              <SpacePicker
                key={memory.id}
                memoryId={memory.id}
                recommendedSpaceId={memory.recommendedSpaceId}
                currentSpaceNames={currentSpaceNames}
                onSubmit={(spaceName, alreadyInSpace) => {
                  setShowDeleteConfirm(false);
                  setFeedbackTone("success");
                  setFeedbackMessage(
                    alreadyInSpace
                      ? `「${memory.title}」已经在「${spaceName}」里了。`
                      : `已把「${memory.title}」加入「${spaceName}」。`
                  );
                }}
                spaces={state.spaces}
              />
            </div>

            <div className="surface-card rounded-[20px] p-6">
              <p className="text-sm font-semibold">推荐下一步</p>
              <p className="mt-4 text-sm leading-7 text-[var(--muted)]">
                {getRecommendedAction(memory)}
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href={`/spaces/${recommendedSpace?.id ?? "top-of-mind"}`}
                  className="primary-button rounded-full px-5 py-3 text-sm font-semibold"
                >
                  打开推荐 Space
                </Link>
                <Link
                  href="/review"
                  className="secondary-button rounded-full px-5 py-3 text-sm"
                >
                  回到 Review
                </Link>
              </div>
            </div>
          </aside>
        </section>
      </div>
    </AppShell>
  );
}
