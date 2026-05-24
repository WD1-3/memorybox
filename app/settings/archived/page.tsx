"use client";

import Link from "next/link";
import { useState } from "react";
import { AppShell } from "../../components/AppShell";
import { InlineNotice } from "../../components/InlineNotice";
import { Badge, Button, ButtonLink, Card, EmptyState, PageHeader } from "../../components/ui";
import {
  getArchivedMemories,
  restoreMemory,
  useMemoryBoxState,
} from "../../lib/memoryStore";

export default function ArchivedSettingsPage() {
  useMemoryBoxState();
  const archivedMemories = getArchivedMemories();
  const [feedback, setFeedback] = useState("");

  return (
    <AppShell>
      <div className="mx-auto min-w-0 max-w-6xl space-y-6 px-1 pb-8 pt-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/settings" className="text-sm text-[var(--muted)]">
            返回 Settings
          </Link>
          <ButtonLink href="/memory" variant="secondary" className="px-4 py-2">
            回到 Memory
          </ButtonLink>
        </div>

        <PageHeader
          eyebrow="Archived"
          title={
            <>
              被归档的资料
              <br />
              仍然可以找回来。
            </>
          }
          description="Archive 是让资料退出主动记忆流，不是把它从你的个人记忆空间里抹掉。这里可以恢复，也可以进入详情页重新判断。"
          aside={
            <>
              <p className="eyebrow">Archive Count</p>
              <p className="mt-3 text-4xl font-semibold">{archivedMemories.length}</p>
              <p className="mt-2 text-sm text-[var(--muted)]">条已归档资料</p>
            </>
          }
        />

        {feedback ? (
          <InlineNotice title="归档已更新" tone="success">
            {feedback}
          </InlineNotice>
        ) : null}

        {archivedMemories.length === 0 ? (
          <EmptyState
            title="还没有归档资料。"
            description="当你在 Review 或 Memory Detail 里把资料归档后，它会出现在这里。"
            actionLabel="回到 Memory"
            actionHref="/memory"
          />
        ) : (
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {archivedMemories.map((memory) => (
              <Card key={memory.id} className="p-5">
                <div className="mb-4 h-2 rounded-full bg-[var(--blue)]" />
                <div className="flex flex-wrap items-center gap-2">
                  <Badge>{memory.type}</Badge>
                  <Badge tone="warning">已归档</Badge>
                </div>
                <h2 className="mt-4 text-lg font-semibold">{memory.title}</h2>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                  {memory.summary}
                </p>
                <div className="mt-4 rounded-[16px] bg-[var(--paper-soft)] p-4 text-sm leading-6 text-[var(--muted)]">
                  保存原因：{memory.reason}
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  <ButtonLink
                    href={`/memory/${memory.id}`}
                    variant="secondary"
                    className="px-4 py-2"
                  >
                    查看详情
                  </ButtonLink>
                  <Button
                    onClick={() => {
                      restoreMemory(memory.id);
                      setFeedback(`已把《${memory.title}》恢复回主动记忆流。`);
                    }}
                    className="px-4 py-2"
                  >
                    恢复
                  </Button>
                </div>
              </Card>
            ))}
          </section>
        )}
      </div>
    </AppShell>
  );
}
