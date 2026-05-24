import { Button, ButtonLink } from "./Button";

type ErrorStateProps = {
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
};

export function ErrorState({
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
}: ErrorStateProps) {
  return (
    <section className="surface-card rounded-[28px] border border-rose-100 p-8">
      <p className="eyebrow text-rose-700">Needs Attention</p>
      <h1 className="mt-3 text-2xl font-semibold">{title}</h1>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--muted)]">
        {description}
      </p>
      {actionLabel && actionHref ? (
        <ButtonLink href={actionHref} className="mt-6">
          {actionLabel}
        </ButtonLink>
      ) : null}
      {actionLabel && onAction ? (
        <Button onClick={onAction} className="mt-6">
          {actionLabel}
        </Button>
      ) : null}
    </section>
  );
}
