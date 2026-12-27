interface ErrorAlertProps {
  message: string | null;
  onDismiss?: () => void;
  className?: string;
}

export function ErrorAlert({
  message,
  onDismiss,
  className = "",
}: ErrorAlertProps) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className={`flex items-start justify-between gap-3 rounded-lg border border-danger/35 bg-danger-soft px-3.5 py-2.5 text-sm text-danger ${className}`}
    >
      <div className="flex items-center gap-2 min-w-0">
        <svg
          className="h-4 w-4 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
        <span>{message}</span>
      </div>

      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss error"
          className="cursor-pointer text-lg leading-none text-danger hover:opacity-75"
        >
          ×
        </button>
      )}
    </div>
  );
}
