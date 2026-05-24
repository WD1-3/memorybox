"use client";

import type { ReactNode } from "react";

type InlineNoticeTone = "neutral" | "success" | "warning" | "danger";

const toneStyles: Record<
  InlineNoticeTone,
  { wrapper: string; title: string; body: string }
> = {
  neutral: {
    wrapper: "border border-[var(--line)] bg-white",
    title: "text-[var(--ink)]",
    body: "text-[var(--muted)]",
  },
  success: {
    wrapper: "border border-[var(--line)] bg-white",
    title: "text-[var(--ink)]",
    body: "text-[var(--muted)]",
  },
  warning: {
    wrapper: "border border-[var(--line)] bg-[var(--paper-soft)]",
    title: "text-[var(--ink)]",
    body: "text-[var(--muted)]",
  },
  danger: {
    wrapper: "border border-[var(--line)] bg-[var(--paper-soft)]",
    title: "text-[var(--ink)]",
    body: "text-[var(--muted)]",
  },
};

export function InlineNotice({
  title,
  children,
  tone = "neutral",
  actions,
}: {
  title: string;
  children?: ReactNode;
  tone?: InlineNoticeTone;
  actions?: ReactNode;
}) {
  const styles = toneStyles[tone];

  return (
    <div className={`rounded-[16px] p-4 ${styles.wrapper}`}>
      <p className={`text-sm font-semibold ${styles.title}`}>{title}</p>
      {children ? (
        <div className={`mt-2 text-sm leading-7 ${styles.body}`}>{children}</div>
      ) : null}
      {actions ? <div className="mt-4 flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}
