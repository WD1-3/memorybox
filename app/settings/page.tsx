"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { AppShell } from "../components/AppShell";
import { InlineNotice } from "../components/InlineNotice";
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  ConfirmDialog,
  PageHeader,
} from "../components/ui";
import {
  exportAppData,
  getArchivedMemories,
  getDataStats,
  importAppData,
  resetDemoData,
  useMemoryBoxState,
} from "../lib/memoryStore";

function formatDate(isoString: string | null) {
  if (!isoString) {
    return "还没有导出过";
  }

  return new Date(isoString).toLocaleString("zh-CN", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function downloadJson(json: string) {
  const date = new Date().toISOString().slice(0, 10);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = `memorybox-backup-${date}.json`;
  anchor.click();
  URL.revokeObjectURL(url);
}

export default function SettingsPage() {
  useMemoryBoxState();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const stats = getDataStats();
  const archivedMemories = getArchivedMemories();
  const metrics = [
    { label: "Memories", value: stats.memories },
    { label: "Active", value: stats.activeMemories },
    { label: "Spaces", value: stats.spaces },
    { label: "Tasks", value: stats.tasks },
    { label: "Cards", value: stats.cards },
    { label: "Archived", value: stats.archived },
    { label: "Review Actions", value: stats.reviewActions },
    { label: "Schema", value: `v${stats.schemaVersion}` },
  ];

  function handleExport() {
    const json = exportAppData();
    downloadJson(json);
    setError("");
    setFeedback("已导出完整 JSON 备份。建议把它放在你常用的个人备份位置。");
  }

  async function handleImport(file: File | undefined) {
    if (!file) {
      return;
    }

    try {
      const text = await file.text();
      importAppData(text);
      setError("");
      setFeedback("导入成功，MemoryBox 已经恢复到备份里的本地数据。");
    } catch (caught) {
      setFeedback("");
      setError(
        caught instanceof Error
          ? caught.message
          : "文件格式不正确，请选择 MemoryBox 导出的 JSON 文件。"
      );
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  function handleReset() {
    resetDemoData();
    setShowResetConfirm(false);
    setError("");
    setFeedback("Demo 数据已重置。你可以重新从 Today、Review、Memory 开始体验。");
  }

  return (
    <AppShell>
      <div className="mx-auto min-w-0 max-w-6xl space-y-6 px-1 pb-8 pt-2">
        <PageHeader
          eyebrow="Settings"
          title={
            <>
              让个人数据
              <br />
              可以备份、恢复和重来。
            </>
          }
          description="Settings 不是后台管理台，而是一个安静的个人安全角落：看清当前数据，带走备份，也能在原型阶段随时回到干净 demo。"
          aside={
            <>
              <p className="eyebrow">Data Foundation</p>
              <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
                当前数据结构包含 schemaVersion、settings、任务、卡片、归档和操作记录，后续接后端或 IndexedDB 时会更稳。
              </p>
            </>
          }
        />

        {feedback ? (
          <InlineNotice title="数据操作已完成" tone="success">
            {feedback}
          </InlineNotice>
        ) : null}

        {error ? (
          <InlineNotice title="导入失败" tone="danger">
            {error}
          </InlineNotice>
        ) : null}

        <Card>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="eyebrow">Overview</p>
              <h2 className="mt-3 text-2xl font-semibold">当前本地数据概览</h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-[var(--muted)]">
                这些数据都保存在当前浏览器本地。导出前不会上传到服务器，也不会接入真实 AI。
              </p>
            </div>
            <Badge tone="blue">schemaVersion {stats.schemaVersion}</Badge>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {metrics.map((metric) => (
              <div
                key={metric.label}
                className="rounded-[18px] bg-[var(--paper-soft)] p-4"
              >
                <p className="text-xs text-[var(--muted)]">{metric.label}</p>
                <p className="mt-2 text-2xl font-semibold">{metric.value}</p>
              </div>
            ))}
          </div>
        </Card>

        <section className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-1">
            <p className="eyebrow">Export</p>
            <h2 className="mt-3 text-xl font-semibold">导出 JSON 备份</h2>
            <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
              生成完整 MemoryBox 本地数据备份，包含 memories、spaces、review actions、tasks、cards 和 settings。
            </p>
            <p className="mt-4 text-xs text-[var(--muted)]">
              最近导出：{formatDate(stats.lastExportedAt)}
            </p>
            <Button onClick={handleExport} className="mt-5">
              导出 JSON 备份
            </Button>
          </Card>

          <Card className="lg:col-span-1">
            <p className="eyebrow">Import</p>
            <h2 className="mt-3 text-xl font-semibold">导入 JSON 备份</h2>
            <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
              选择之前导出的 JSON 文件。导入时会自动补齐缺失字段，并写回当前浏览器本地数据。
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={(event) => void handleImport(event.target.files?.[0])}
              className="hidden"
            />
            <Button
              variant="secondary"
              onClick={() => fileInputRef.current?.click()}
              className="mt-5"
            >
              导入 JSON 备份
            </Button>
          </Card>

          <Card className="lg:col-span-1">
            <p className="eyebrow text-rose-700">Reset</p>
            <h2 className="mt-3 text-xl font-semibold">重置 Demo 数据</h2>
            <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
              清空当前本地数据并恢复演示数据。这个操作适合原型测试前重新开始。
            </p>
            <Button
              variant="danger"
              onClick={() => setShowResetConfirm(true)}
              className="mt-5"
            >
              重置 Demo 数据
            </Button>
          </Card>
        </section>

        <Card>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="eyebrow">Archive</p>
              <h2 className="mt-3 text-2xl font-semibold">归档不是删除</h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-[var(--muted)]">
                当前有 {archivedMemories.length} 条 archived memory。它们不会出现在普通 Memory 墙里，但可以在归档视图找回。
              </p>
            </div>
            <ButtonLink href="/settings/archived" variant="secondary">
              查看归档资料
            </ButtonLink>
          </div>
        </Card>

        <Card>
          <p className="eyebrow">Implementation Boundary</p>
          <h2 className="mt-3 text-xl font-semibold">当前仍然是 Web / localStorage 原型</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {["不接真实后端", "不接真实 AI", "不做移动端真实实现", "不做浏览器插件真实实现"].map(
              (item) => (
                <div
                  key={item}
                  className="rounded-[16px] border border-[var(--line)] bg-white p-4 text-sm text-[var(--muted)]"
                >
                  {item}
                </div>
              )
            )}
          </div>
          <p className="mt-4 text-sm leading-7 text-[var(--muted)]">
            下一阶段再进入真实保存体验、多行链接导入和 URL metadata mock；这里先把个人数据地基打稳。
          </p>
        </Card>

        <div className="flex flex-wrap gap-3">
          <Link href="/memory" className="text-sm text-[var(--blue)]">
            回到 Memory
          </Link>
          <Link href="/review" className="text-sm text-[var(--blue)]">
            回到 Review
          </Link>
        </div>
      </div>

      {showResetConfirm ? (
        <ConfirmDialog
          title="确认重置 Demo 数据？"
          description="这会清空当前本地数据，并恢复演示数据。建议先导出备份。"
          confirmLabel="确认重置"
          onConfirm={handleReset}
          onCancel={() => setShowResetConfirm(false)}
        />
      ) : null}
    </AppShell>
  );
}
