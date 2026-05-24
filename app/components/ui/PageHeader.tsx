import type { ReactNode } from "react";

export function PageHeader({
  eyebrow,
  title,
  description,
  aside,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <header className="surface-card rounded-[20px] px-6 py-7 md:px-8">
      <p className="eyebrow">{eyebrow}</p>
      <div className="mt-3 grid gap-4 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
        <div>
          <h1 className="break-words text-4xl font-semibold leading-tight sm:text-5xl">
            {title}
          </h1>
          {description ? (
            <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--muted)] md:text-base">
              {description}
            </p>
          ) : null}
        </div>
        {aside ? <div className="apple-panel rounded-[18px] p-5">{aside}</div> : null}
      </div>
    </header>
  );
}
