import { useCallback, useEffect, useState, type FormEvent } from "react";
import { apiFetch, ApiError } from "../../lib/api";
import type { Account, AccountsResponse } from "../../types/account";
import type { Loan, LoanDetailResponse, LoanRepayment } from "../../types/loan";
import { formatPkr, pkrInputToPaisa } from "../../utils/money";
import { Badge, Button, ErrorAlert, Input, Modal } from "../ui";

interface LoanRepaymentModalProps {
  open: boolean;
  loanId: string | null;
  onClose: () => void;
  onUpdated: () => void;
}

const paisaToInput = (paisa: number): string =>
  paisa % 100 === 0 ? String(paisa / 100) : (paisa / 100).toFixed(2);

const todayInputValue = (): string => new Date().toISOString().slice(0, 10);

const formatDate = (iso: string): string =>
  new Date(iso).toLocaleDateString("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export function LoanRepaymentModal({
  open,
  loanId,
  onClose,
  onUpdated,
}: LoanRepaymentModalProps) {
  const [loan, setLoan] = useState<Loan | null>(null);
  const [repayments, setRepayments] = useState<LoanRepayment[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(false);

  const [amount, setAmount] = useState("");
  const [accountId, setAccountId] = useState("");
  const [paidAt, setPaidAt] = useState(todayInputValue());

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadDetail = useCallback(async () => {
    if (!loanId) return;
    setLoading(true);
    setError(null);
    try {
      const [detail, accRes] = await Promise.all([
        apiFetch<LoanDetailResponse>(`/api/loans/${loanId}`),
        apiFetch<AccountsResponse>("/api/accounts"),
      ]);
      setLoan(detail.loan);
      setRepayments(detail.repayments);
      setAccounts(accRes.accounts.filter((a) => a.isActive));
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Could not load loan details.",
      );
    } finally {
      setLoading(false);
    }
  }, [loanId]);

  useEffect(() => {
    if (!open || !loanId) return;
    setAmount("");
    setAccountId("");
    setPaidAt(todayInputValue());
    void loadDetail();
  }, [open, loanId, loadDetail]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!loan) return;
    setError(null);

    const amountPaisa = pkrInputToPaisa(amount);
    if (amountPaisa === null || amountPaisa <= 0) {
      setError("Enter a valid positive repayment amount.");
      return;
    }

    if (amountPaisa > loan.remainingAmountPaisa) {
      setError(
        `Amount exceeds remaining balance (${formatPkr(loan.remainingAmountPaisa)}).`,
      );
      return;
    }

    setSubmitting(true);
    try {
      await apiFetch(`/api/loans/${loan._id}/repayments`, {
        method: "POST",
        body: JSON.stringify({
          amountPaisa,
          accountId: accountId || undefined,
          paidAt: paidAt || undefined,
        }),
      });
      setAmount("");
      setAccountId("");
      setPaidAt(todayInputValue());
      await loadDetail();
      onUpdated();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Could not record repayment.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      title="Loan Details & Repayments"
      onClose={onClose}
      maxWidthClass="max-w-xl"
    >
      <div className="space-y-4">
        <ErrorAlert message={error} onDismiss={() => setError(null)} />

        {loading || !loan ? (
          <p className="text-sm text-ink-muted">Loading loan details...</p>
        ) : (
          <>
            {/* Summary */}
            <div className="space-y-2 rounded-lg border border-border bg-canvas p-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-ink">
                    {loan.customer.name}
                  </p>
                  <p className="text-xs text-ink-muted">
                    Loan date: {formatDate(loan.loanDate)}
                    {loan.account ? ` · ${loan.account.name}` : ""}
                  </p>
                </div>
                <Badge variant={loan.status === "settled" ? "paid" : "pending"}>
                  {loan.status}
                </Badge>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-1 text-xs">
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
            </div>

            {/* Repayment form (active loans only) */}
            {loan.status === "active" && (
              <form
                onSubmit={handleSubmit}
                className="space-y-3 rounded-lg border border-border p-3"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-ink">
                    Record Repayment
                  </p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      setAmount(paisaToInput(loan.remainingAmountPaisa))
                    }
                  >
                    Fill full balance
                  </Button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Input
                    label="Amount (PKR)"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="1000"
                    inputMode="decimal"
                    required
                  />
                  <Input
                    label="Payment Date"
                    type="date"
                    value={paidAt}
                    onChange={(e) => setPaidAt(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="repay-account"
                    className="block text-sm font-medium text-ink"
                  >
                    Received In Account (optional)
                  </label>
                  <select
                    id="repay-account"
                    value={accountId}
                    onChange={(e) => setAccountId(e.target.value)}
                    className="block w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  >
                    <option value="">No account selected</option>
                    {accounts.map((a) => (
                      <option key={a._id} value={a._id}>
                        {a.name} ({a.type.replace("_", " ")})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex justify-end">
                  <Button type="submit" size="sm" loading={submitting}>
                    Save repayment
                  </Button>
                </div>
              </form>
            )}

            {/* Repayment history */}
            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">
                Repayment History ({repayments.length})
              </p>
              {repayments.length === 0 ? (
                <p className="rounded-lg border border-border px-3 py-4 text-center text-xs text-ink-muted">
                  No repayments recorded yet.
                </p>
              ) : (
                <ul className="divide-y divide-border rounded-lg border border-border">
                  {repayments.map((r) => (
                    <li
                      key={r._id}
                      className="flex items-center justify-between px-3 py-2.5 text-sm"
                    >
                      <div>
                        <p className="tabular-nums font-medium text-status-paid">
                          {formatPkr(r.amountPaisa)}
                        </p>
                        <p className="text-xs text-ink-muted">
                          {formatDate(r.paidAt)}
                          {r.account ? ` · ${r.account.name}` : ""}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
