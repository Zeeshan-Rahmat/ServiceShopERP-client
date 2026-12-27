export default function App() {
  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center p-6">
      <div className="bg-surface border border-border rounded-xl p-6 shadow-sm max-w-sm w-full">
        <h1 className="text-xl font-semibold text-ink">Service Shop ERP</h1>
        <p className="text-sm text-ink-muted mt-1">
          Tailwind CSS v4 theme is active.
        </p>
        <div className="flex gap-2 mt-4">
          <span className="px-2 py-0.5 rounded text-xs font-medium bg-brand-50 text-brand-700">
            Ready
          </span>
          <span className="px-2 py-0.5 rounded text-xs font-medium bg-green-50 text-status-paid">
            Connected
          </span>
        </div>
      </div>
    </div>
  );
}
