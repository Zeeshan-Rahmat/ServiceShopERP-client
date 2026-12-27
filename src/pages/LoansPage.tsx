import { useCallback, useEffect, useState } from "react";
import { CreateLoanModal } from "../components/loans/CreateLoanModal";
import { LoanRepaymentModal } from "../components/loans/LoanRepaymentModal";
import { Badge, Button, Card, ErrorAlert } from "../components/ui";
import { apiFetch, ApiError } from "../lib/api";
import type { Loan, LoanStatus, LoansResponse } from "../types/loan";
import { formatPkr } from "../utils/money";

const PAGE_LIMIT = 20;

const STATUS_FILTERS: { value: "" | LoanStatus; label: string }[] = [
  { value: "", label: "All" },
  { value: "active", label: "Active" },
  { value: "settled", label: "Settled" },
];

const formatDate = (iso: string): string =>
  new Date(iso).toLocaleDateString("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export function LoansPage() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [totalOutstandingPaisa, setTotalOutstandingPaisa] = useState(0);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState<"" | LoanStatus>("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [selectedLoanId, setSelectedLoanId] = useState<string | null>(null);

  const fetchLoans = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(PAGE_LIMIT),
      });
      if (statusFilter) params.set("status", statusFilter);

      const res = await apiFetch<LoansResponse>(
        `/api/loans?${params.toString()}`,
      );
      setLoans(res.loans);
      setTotalOutstandingPaisa(res.totalOutstandingPaisa);
      setTotal(res.total);
      setPages(res.pages);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load loans.");
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    void fetchLoans();
  }, [fetchLoans]);

  return (
    <div className="space-y-4">
      {/* Outstanding summary + action */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Card className="py-3 px-4 sm:min-w-64">
          <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">
            Total Outstanding Loans
          </p>
          <p className="mt-0.5 tabular-nums text-2xl font-semibold text-ink">
            {formatPkr(totalOutstandingPaisa)}
          </p>
        </Card>

        <Button onClick={() => setCreateOpen(true)}>+ Record Loan</Button>
      </div>

      {/* Status pills */}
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
            Loading loans...
          </div>
        ) : loans.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm font-medium text-ink">No loans found</p>
            <p className="mt-1 text-xs text-ink-muted">
              {statusFilter
                ? "Try switching the status filter."
                : "Record a customer loan to track partial or full repayments."}
            </p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-canvas text-xs font-medium uppercase tracking-wide text-ink-muted">
                  <tr>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Date / Account</th>
                    <th className="px-4 py-3 text-right">Original</th>
                    <th className="px-4 py-3 text-right">Repaid</th>
                    <th className="px-4 py-3 text-right">Remaining</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {loans.map((loan) => (
                    <tr
                      key={loan._id}
                      className="transition-colors hover:bg-canvas/60"
                    >
                      <td className="px-4 py-3">
                        <p className="font-medium text-ink">
                          {loan.customer.name}
                        </p>
                        <p className="text-xs text-ink-muted">
                          {loan.customer.phone}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <p className="text-ink">{formatDate(loan.loanDate)}</p>
                        {loan.account && (
                          <p className="text-ink-muted">{loan.account.name}</p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-ink">
                        {formatPkr(loan.originalAmountPaisa)}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-status-paid">
                        {formatPkr(loan.repaidAmountPaisa)}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums font-medium text-ink">
                        {formatPkr(loan.remainingAmountPaisa)}
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={
                            loan.status === "settled" ? "paid" : "pending"
                          }
                        >
                          {loan.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant={
                            loan.status === "active" ? "primary" : "secondary"
                          }
                          size="sm"
                          onClick={() => setSelectedLoanId(loan._id)}
                        >
                          {loan.status === "active" ? "Repay" : "History"}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <ul className="divide-y divide-border md:hidden">
              {loans.map((loan) => (
                <li key={loan._id} className="space-y-2.5 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-ink">
                        {loan.customer.name}
                      </p>
                      <p className="text-xs text-ink-muted">
                        {formatDate(loan.loanDate)}
                        {loan.account ? ` · ${loan.account.name}` : ""}
                      </p>
                    </div>
                    <Badge
                      variant={loan.status === "settled" ? "paid" : "pending"}
                    >
                      {loan.status}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-3 gap-2 rounded-lg bg-canvas p-2.5 text-xs">
                    <div>
                      <p className="text-ink-muted">Original</p>
                      <p className="tabular-nums font-medium text-ink">
                        {formatPkr(loan.originalAmountPaisa)}
                      </p>
                    </div>
                    <div>
                      <p className="text-ink-muted">Repaid</p>
                      <p className="tabular-nums font-medium text-status-paid">
                        {formatPkr(loan.repaidAmountPaisa)}
                      </p>
                    </div>
                    <div>
                      <p className="text-ink-muted">Remaining</p>
                      <p className="tabular-nums font-semibold text-ink">
                        {formatPkr(loan.remainingAmountPaisa)}
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <Button
                      variant={
                        loan.status === "active" ? "primary" : "secondary"
                      }
                      size="sm"
                      onClick={() => setSelectedLoanId(loan._id)}
                    >
                      {loan.status === "active" ? "Repay / History" : "History"}
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}

        {/* Pagination */}
        {!loading && total > 0 && (
          <div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs text-ink-muted">
            <span>
              {total} loan{total === 1 ? "" : "s"} · Page {page} of {pages}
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

      <CreateLoanModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={() => void fetchLoans()}
      />

      <LoanRepaymentModal
        open={Boolean(selectedLoanId)}
        loanId={selectedLoanId}
        onClose={() => setSelectedLoanId(null)}
        onUpdated={() => void fetchLoans()}
      />
    </div>
  );
}
