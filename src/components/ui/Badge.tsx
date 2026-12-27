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
  neutral: "bg-slate-100 text-slate-700",
  unpaid: "bg-red-50 text-status-unpaid ring-1 ring-inset ring-red-200",
  pending: "bg-amber-50 text-status-pending ring-1 ring-inset ring-amber-200",
  received: "bg-brand-50 text-status-received ring-1 ring-inset ring-brand-100",
  paid: "bg-green-50 text-status-paid ring-1 ring-inset ring-green-200",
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
