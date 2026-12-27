import { useEffect, useRef, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { Badge, Button } from "../ui";
import type { PageKey } from "./navItems";

interface UserMenuProps {
  onNavigate?: (page: PageKey) => void;
}

function RoleAvatar({
  isOwner,
  size = "sm",
}: {
  isOwner: boolean;
  size?: "sm" | "lg";
}) {
  const wrapperSize = size === "lg" ? "h-12 w-12" : "h-9 w-9";
  const iconSize = size === "lg" ? "h-6 w-6" : "h-4.5 w-4.5";

  const colorClasses = isOwner
    ? "bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-100 dark:bg-brand-500/20 dark:text-blue-300 dark:ring-blue-400/30"
    : "bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700";

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full ${wrapperSize} ${colorClasses}`}
      aria-hidden="true"
    >
      {isOwner ? (
        /* Shield-check icon for Owner */
        <svg
          className={iconSize}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      ) : (
        /* User icon for Employee */
        <svg
          className={iconSize}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="8" r="4" />
          <path d="M4 20c0-4 3.6-6 8-6s8 2 8 6" />
        </svg>
      )}
    </span>
  );
}

export function UserMenu({ onNavigate }: UserMenuProps) {
  const { user, isOwner, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  if (!user) return null;

  const joinedDate = new Date(user.createdAt).toLocaleDateString("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const handleGoEmployees = () => {
    onNavigate?.("employees");
    setOpen(false);
  };

  return (
    <div ref={menuRef} className="relative shrink-0">
      {/* Trigger: avatar only on mobile, compact card on desktop */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Open account menu"
        className={`flex cursor-pointer items-center gap-2.5 rounded-full border p-0.5 transition-colors sm:rounded-xl sm:px-2.5 sm:py-1.5 ${
          open
            ? "border-brand-500 bg-canvas"
            : "border-transparent hover:border-border hover:bg-canvas sm:border-border sm:bg-surface"
        }`}
      >
        <RoleAvatar isOwner={isOwner} size="sm" />

        <div className="hidden min-w-0 text-left sm:block">
          <p className="max-w-36 truncate text-sm font-medium leading-tight text-ink">
            {user.name}
          </p>
          <p className="text-xs capitalize leading-tight text-ink-muted">
            {user.role}
          </p>
        </div>

        <svg
          className={`hidden h-4 w-4 text-ink-muted transition-transform sm:block ${
            open ? "rotate-180" : ""
          }`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {/* Dropdown card */}
      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-72 max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-border bg-surface shadow-lg"
        >
          {/* Identity header */}
          <div className="flex items-center gap-3 border-b border-border p-4">
            <RoleAvatar isOwner={isOwner} size="lg" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="truncate text-sm font-semibold text-ink">
                  {user.name}
                </p>
                <Badge variant={isOwner ? "received" : "neutral"}>
                  {user.role}
                </Badge>
              </div>
              <p className="mt-0.5 truncate text-xs text-ink-muted">
                {user.email}
              </p>
            </div>
          </div>

          {/* Account details */}
          <div className="space-y-2 border-b border-border bg-canvas/60 px-4 py-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-ink-muted">Status</span>
              <Badge variant={user.isActive ? "paid" : "unpaid"}>
                {user.isActive ? "Active" : "Inactive"}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-ink-muted">Joined</span>
              <span className="font-medium text-ink">{joinedDate}</span>
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-1 p-2">
            {isOwner && onNavigate && (
              <button
                type="button"
                role="menuitem"
                onClick={handleGoEmployees}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-ink hover:bg-canvas"
              >
                <svg
                  className="h-4 w-4 text-ink-muted"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
                Manage Employees
              </button>
            )}

            <div className="pt-1">
              <Button
                variant="danger"
                size="sm"
                className="w-full"
                onClick={() => void logout()}
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
                Log out
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
