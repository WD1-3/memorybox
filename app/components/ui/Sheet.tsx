import type { ReactNode } from "react";
import { Button } from "./Button";

export function Sheet({
  title,
  eyebrow,
  children,
  onClose,
}: {
  title: string;
  eyebrow?: string;
  children: ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/20 px-4 pb-4 pt-10 backdrop-blur-sm md:items-center">
      <section className="w-full max-w-xl rounded-[28px] border border-[var(--line)] bg-white p-5 shadow-[0_24px_80px_rgba(0,0,0,0.14)] md:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
            <h2 className="mt-2 text-2xl font-semibold">{title}</h2>
          </div>
          <Button variant="secondary" onClick={onClose} className="px-4 py-2">
            取消
          </Button>
        </div>
        <div className="mt-5">{children}</div>
      </section>
    </div>
  );
}
