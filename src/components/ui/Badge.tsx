import type { ReactNode } from "react";

export type BadgeVariant =
  | "neutral"
  | "unpaid"
  | "pending"
  | "received"
  | "paid";

interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  neutral: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  unpaid:
    "bg-red-50 text-status-unpaid ring-1 ring-inset ring-red-200 dark:bg-red-500/15 dark:ring-red-500/30",
  pending:
    "bg-amber-50 text-status-pending ring-1 ring-inset ring-amber-200 dark:bg-amber-500/15 dark:ring-amber-500/30",
  received:
    "bg-brand-50 text-status-received ring-1 ring-inset ring-brand-100 dark:bg-brand-500/15 dark:text-blue-300 dark:ring-blue-400/30",
  paid: "bg-green-50 text-status-paid ring-1 ring-inset ring-green-200 dark:bg-emerald-500/15 dark:ring-emerald-400/30",
};

export function Badge({
  variant = "neutral",
  children,
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium capitalize ${variantClasses[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
