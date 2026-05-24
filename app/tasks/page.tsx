"use client";

import Link from "next/link";
import { AppShell } from "../components/AppShell";
import {
  updateMemoryTask,
  useMemoryBoxState,
  type MemoryTaskStatus,
} from "../lib/memoryStore";

const taskStatusOptions: Array<{
  status: MemoryTaskStatus;
  label: string;
}> = [
  { status: "todo", label: "Todo" },
  { status: "doing", label: "Doing" },
  { status: "done", label: "Done" },
];

function formatDate(isoString: string) {
  return new Date(isoString).toLocaleString("zh-CN", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function TasksPage() {
  const state = useMemoryBoxState();
  const tasks = state.memoryTasks;

  return (
    <AppShell>
      <div className="mx-auto min-w-0 max-w-6xl space-y-6 px-1 pb-8 pt-2">
        <header className="surface-card rounded-[20px] px-6 py-7 md:px-8">
          <p className="eyebrow">Tasks</p>
          <div className="mt-3 grid gap-4 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
            <div>
              <h1 className="break-words text-4xl font-semibold leading-tight sm:text-5xl">
                把记忆变成
                <br />
                可以推进的下一步。
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--muted)] md:text-base">
                Tasks 不做复杂项目管理，只承接那些从 Memory 详情页转化出来、值得行动的资料。
              </p>
            </div>

            <div className="apple-panel rounded-[18px] p-5">
              <p className="eyebrow">Action Queue</p>
              <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
                当前有 {tasks.length} 个由资料转化来的行动项。先做判断，再让重要资料推动真实动作。
              </p>
            </div>
          </div>
        </header>

        {tasks.length === 0 ? (
          <section className="surface-card rounded-[20px] p-8 text-center">
            <h2 className="text-2xl font-semibold">还没有任务。</h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-[var(--muted)]">
              当一条资料值得行动时，可以在 Memory 详情页把它转成任务。
            </p>
            <Link
              href="/memory"
              className="primary-button mt-6 inline-flex rounded-full px-5 py-3 text-sm font-semibold"
            >
              去 Memory 选择资料
            </Link>
          </section>
        ) : (
          <section className="grid gap-4">
            {tasks.map((task) => {
              const sourceMemory = state.memories.find(
                (memory) => memory.id === task.sourceMemoryId
              );
              const space = state.spaces.find((entry) => entry.id === task.spaceId);

              return (
                <article
                  key={task.id}
                  className="surface-card rounded-[20px] p-5 md:p-6"
                >
                  <div className="grid gap-5 lg:grid-cols-[1fr_auto]">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
                        <span className="rounded-full bg-[var(--paper-soft)] px-3 py-1">
                          {task.status}
                        </span>
                        <span>{formatDate(task.createdAt)} 创建</span>
                        {space ? <span>{space.name}</span> : null}
                      </div>

                      <h2 className="mt-4 text-2xl font-semibold">{task.title}</h2>
                      <p className="mt-3 max-w-3xl text-sm leading-7 text-[var(--muted)]">
                        {task.description || "这条任务来自一条值得继续处理的 Memory。"}
                      </p>

                      {sourceMemory ? (
                        <Link
                          href={`/memory/${sourceMemory.id}`}
                          className="mt-4 inline-flex text-sm font-semibold text-[var(--blue)]"
                        >
                          回到来源 Memory：{sourceMemory.title}
                        </Link>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap content-start gap-2 lg:justify-end">
                      {taskStatusOptions.map((option) => (
                        <button
                          key={option.status}
                          onClick={() =>
                            updateMemoryTask(task.id, { status: option.status })
                          }
                          className={`rounded-full px-4 py-2 text-sm ${
                            task.status === option.status
                              ? "primary-button font-semibold"
                              : "secondary-button"
                          }`}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </div>
    </AppShell>
  );
}
