import type { HTMLAttributes, ReactNode } from "react";

export function Card({
  children,
  className = "",
  ...props
}: HTMLAttributes<HTMLElement> & { children: ReactNode }) {
  return (
    <section className={`surface-card rounded-[22px] p-6 ${className}`} {...props}>
      {children}
    </section>
  );
}
