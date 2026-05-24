import type { HTMLAttributes, ReactNode } from "react";

type BadgeTone = "neutral" | "blue" | "warning" | "danger";

const toneClassNames: Record<BadgeTone, string> = {
  neutral: "bg-[var(--paper-soft)] text-[var(--muted)]",
  blue: "bg-[var(--blue-soft)] text-[var(--blue)]",
  warning: "bg-amber-50 text-amber-700",
  danger: "bg-rose-50 text-rose-700",
};

export function Badge({
  children,
  tone = "neutral",
  className = "",
  ...props
}: HTMLAttributes<HTMLSpanElement> & {
  children: ReactNode;
  tone?: BadgeTone;
}) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs ${toneClassNames[tone]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}
