import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import Link from "next/link";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

const variantClassNames: Record<ButtonVariant, string> = {
  primary: "primary-button font-semibold",
  secondary: "secondary-button",
  ghost:
    "rounded-full border border-transparent bg-transparent text-[var(--muted)] hover:bg-[var(--paper-soft)]",
  danger:
    "rounded-full border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100",
};

function composeButtonClassName(variant: ButtonVariant, className = "") {
  return `${variantClassNames[variant]} inline-flex items-center justify-center px-5 py-3 text-sm ${className}`.trim();
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  variant?: ButtonVariant;
};

type ButtonLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  children: ReactNode;
  href: string;
  variant?: ButtonVariant;
};

export function Button({
  children,
  variant = "primary",
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={composeButtonClassName(variant, className)}
      {...props}
    >
      {children}
    </button>
  );
}

export function ButtonLink({
  children,
  href,
  variant = "primary",
  className,
  ...props
}: ButtonLinkProps) {
  return (
    <Link
      href={href}
      className={composeButtonClassName(variant, className)}
      {...props}
    >
      {children}
    </Link>
  );
}
