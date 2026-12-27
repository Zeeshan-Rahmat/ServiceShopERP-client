import { useCallback, useEffect, useState } from "react";
import { CreateApplicationModal } from "../components/applications/CreateApplicationModal";
import {
  PaymentActionModal,
  type PaymentActionMode,
} from "../components/applications/PaymentActionModal";
import { Badge, Button, Card, ErrorAlert } from "../components/ui";
import { apiFetch, ApiError } from "../lib/api";
import type {
  Application,
  ApplicationPaymentStatus,
  ApplicationsResponse,
} from "../types/application";
import { formatPkr } from "../utils/money";

const PAGE_LIMIT = 20;

const STATUS_FILTERS: {
  value: "" | ApplicationPaymentStatus;
  label: string;
}[] = [
  { value: "", label: "All" },
  { value: "unpaid", label: "Unpaid" },
  { value: "pending", label: "Pending" },
  { value: "received", label: "Received" },
  { value: "paid", label: "Paid" },
];

const formatDate = (iso: string): string =>
  new Date(iso).toLocaleDateString("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export function ApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  const [statusFilter, setStatusFilter] = useState<
    "" | ApplicationPaymentStatus
  >("");
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [paymentModal, setPaymentModal] = useState<{
    open: boolean;
    mode: PaymentActionMode;
    app: Application | null;
  }>({ open: false, mode: "receive", app: null });

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      setSearchQuery(searchInput.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(PAGE_LIMIT),
      });
      if (statusFilter) params.set("status", statusFilter);
      if (searchQuery) params.set("search", searchQuery);

      const res = await apiFetch<ApplicationsResponse>(
        `/api/applications?${params.toString()}`,
      );
      setApplications(res.applications);
      setTotal(res.total);
      setPages(res.pages);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to load applications.",
      );
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, searchQuery]);

  useEffect(() => {
    void fetchApplications();
  }, [fetchApplications]);

  const openPaymentModal = (mode: PaymentActionMode, app: Application) => {
    setPaymentModal({ open: true, mode, app });
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <svg
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search tracking ID or app..."
            className="w-full rounded-lg border border-border bg-surface py-2 pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted/70 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </div>

        <Button onClick={() => setCreateOpen(true)}>+ New Application</Button>
      </div>

      {/* Status filter pills */}
      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((f) => {
          const active = statusFilter === f.value;
          return (
            <button
              key={f.label}
              type="button"
              onClick={() => {
                setPage(1);
                setStatusFilter(f.value);
              }}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? "bg-brand-600 text-white"
                  : "border border-border bg-surface text-ink-muted hover:text-ink"
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      <ErrorAlert message={error} onDismiss={() => setError(null)} />

      <Card className="p-0 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-ink-muted">
            Loading applications...
          </div>
        ) : applications.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm font-medium text-ink">
              No applications found
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              {statusFilter || searchQuery
                ? "Try clearing your filters."
                : "Create your first service application to start tracking payments."}
            </p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-canvas text-xs font-medium uppercase tracking-wide text-ink-muted">
                  <tr>
                    <th className="px-4 py-3">Customer / Service</th>
                    <th className="px-4 py-3">Tracking / Date</th>
                    <th className="px-4 py-3 text-right">Customer Fee</th>
                    <th className="px-4 py-3 text-right">Dept. Fee</th>
                    <th className="px-4 py-3 text-right">Commission</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {applications.map((app) => (
                    <tr
                      key={app._id}
                      className="transition-colors hover:bg-canvas/60"
                    >
                      <td className="px-4 py-3">
                        <p className="font-medium text-ink">
                          {app.customer.name}
                        </p>
                        <p className="text-xs text-ink-muted">
                          {app.service.name}
                          {app.appName ? ` · ${app.appName}` : ""}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <p className="tabular-nums font-medium text-ink">
                          {app.trackingId || "—"}
                        </p>
                        <p className="text-ink-muted">{formatDate(app.date)}</p>
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-ink">
                        <p>{formatPkr(app.customerFeePaisa)}</p>
                        {app.customerPayment.isDone && (
                          <p className="text-xs text-status-received">
                            {app.customerPayment.account?.name || "Received"}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-ink-muted">
                        <p>{formatPkr(app.departmentFeePaisa)}</p>
                        {app.departmentPayment.isDone && (
                          <p className="text-xs text-status-paid">
                            {app.departmentPayment.account?.name || "Paid"}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums font-medium text-status-paid">
                        {formatPkr(app.commissionPaisa)}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={app.paymentStatus}>
                          {app.paymentStatus}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-2">
                          {!app.customerPayment.isDone && (
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => openPaymentModal("receive", app)}
                            >
                              Receive
                            </Button>
                          )}
                          {!app.departmentPayment.isDone && (
                            <Button
                              size="sm"
                              onClick={() =>
                                openPaymentModal("pay-department", app)
                              }
                            >
                              Pay Dept.
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile/tablet cards */}
            <ul className="divide-y divide-border lg:hidden">
              {applications.map((app) => (
                <li key={app._id} className="space-y-2.5 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">
                        {app.customer.name}
                      </p>
                      <p className="text-xs text-ink-muted">
                        {app.service.name} · {formatDate(app.date)}
                      </p>
                      {app.trackingId && (
                        <p className="tabular-nums text-xs text-ink-muted">
                          Tracking: {app.trackingId}
                        </p>
                      )}
                    </div>
                    <Badge variant={app.paymentStatus}>
                      {app.paymentStatus}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-3 gap-2 rounded-lg bg-canvas p-2.5 text-xs">
                    <div>
                      <p className="text-ink-muted">Customer</p>
                      <p className="tabular-nums font-medium text-ink">
                        {formatPkr(app.customerFeePaisa)}
                      </p>
                    </div>
                    <div>
                      <p className="text-ink-muted">Dept.</p>
                      <p className="tabular-nums font-medium text-ink">
                        {formatPkr(app.departmentFeePaisa)}
                      </p>
                    </div>
                    <div>
                      <p className="text-ink-muted">Comm.</p>
                      <p className="tabular-nums font-semibold text-status-paid">
                        {formatPkr(app.commissionPaisa)}
                      </p>
                    </div>
                  </div>

                  {(!app.customerPayment.isDone ||
                    !app.departmentPayment.isDone) && (
                    <div className="flex justify-end gap-2">
                      {!app.customerPayment.isDone && (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => openPaymentModal("receive", app)}
                        >
                          Receive
                        </Button>
                      )}
                      {!app.departmentPayment.isDone && (
                        <Button
                          size="sm"
                          onClick={() =>
                            openPaymentModal("pay-department", app)
                          }
                        >
                          Pay Dept.
                        </Button>
                      )}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </>
        )}

        {/* Pagination */}
        {!loading && total > 0 && (
          <div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs text-ink-muted">
            <span>
              {total} application{total === 1 ? "" : "s"} · Page {page} of{" "}
              {pages}
            </span>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={page >= pages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </Card>

      <CreateApplicationModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={() => void fetchApplications()}
      />

      <PaymentActionModal
        open={paymentModal.open}
        mode={paymentModal.mode}
        application={paymentModal.app}
        onClose={() =>
          setPaymentModal((prev) => ({ ...prev, open: false, app: null }))
        }
        onSaved={() => void fetchApplications()}
      />
    </div>
  );
}
