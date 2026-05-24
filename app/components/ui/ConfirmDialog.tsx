import type { ReactNode } from "react";
import { Button } from "./Button";

export function ConfirmDialog({
  title,
  description,
  confirmLabel,
  cancelLabel = "先保留",
  children,
  onConfirm,
  onCancel,
}: {
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  children?: ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/20 px-4 pb-4 pt-10 backdrop-blur-sm md:items-center">
      <section className="w-full max-w-lg rounded-[28px] border border-[var(--line)] bg-white p-6 shadow-[0_24px_80px_rgba(0,0,0,0.16)]">
        <p className="eyebrow text-rose-700">Confirm</p>
        <h2 className="mt-3 text-2xl font-semibold">{title}</h2>
        <p className="mt-3 text-sm leading-7 text-[var(--muted)]">{description}</p>
        {children ? <div className="mt-4">{children}</div> : null}
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <Button variant="secondary" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button variant="danger" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </section>
    </div>
  );
}
