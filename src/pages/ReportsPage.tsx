import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Badge, Button, Card, ErrorAlert, Input } from "../components/ui";
import { apiFetch, ApiError } from "../lib/api";
import type { AccountType } from "../types/account";
import type { OwnerSummaryReport } from "../types/report";
import { formatPkr } from "../utils/money";

const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  cash: "Cash",
  wallet: "Wallet",
  service_account: "Service Account",
  bank: "Bank",
  other: "Other",
};

function toDateInput(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function ReportsPage() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [report, setReport] = useState<OwnerSummaryReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadReport = useCallback(async (fromVal: string, toVal: string) => {
    setLoading(true);
    setError(null);

    const params = new URLSearchParams();
    if (fromVal) params.set("from", fromVal);
    if (toVal) params.set("to", toVal);
    const query = params.toString();

    try {
      const data = await apiFetch<OwnerSummaryReport>(
        `/api/reports/summary${query ? `?${query}` : ""}`,
      );
      setReport(data);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to load report.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadReport("", "");
  }, [loadReport]);

  const handleApply = (e: FormEvent) => {
    e.preventDefault();
    if (from && to && from > to) {
      setError("Start date cannot be after end date.");
      return;
    }
    void loadReport(from, to);
  };

  const applyPreset = (preset: "today" | "month" | "all") => {
    const now = new Date();
    if (preset === "today") {
      const today = toDateInput(now);
      setFrom(today);
      setTo(today);
      void loadReport(today, today);
      return;
    }
    if (preset === "month") {
      const first = toDateInput(new Date(now.getFullYear(), now.getMonth(), 1));
      const today = toDateInput(now);
      setFrom(first);
      setTo(today);
      void loadReport(first, today);
      return;
    }
    setFrom("");
    setTo("");
    void loadReport("", "");
  };

  const totalApplications = report
    ? report.applications.byStatus.unpaid +
      report.applications.byStatus.pending +
      report.applications.byStatus.received +
      report.applications.byStatus.paid
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-ink">Owner Reports</h1>
        <p className="mt-0.5 text-sm text-ink-muted">
          Shop income, expenses, service statuses, loans, handovers, and account
          balances.
        </p>
      </div>

      {/* Date filter */}
      <Card>
        <form
          onSubmit={handleApply}
          className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between"
        >
          <div className="grid flex-1 gap-3 sm:grid-cols-2 lg:max-w-md">
            <Input
              label="From"
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />
            <Input
              label="To"
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button type="submit" loading={loading}>
              Apply
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => applyPreset("today")}
            >
              Today
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => applyPreset("month")}
            >
              This Month
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => applyPreset("all")}
            >
              All Time
            </Button>
          </div>
        </form>
      </Card>

      <ErrorAlert message={error} onDismiss={() => setError(null)} />

      {loading && !report ? (
        <Card>
          <p className="py-6 text-center text-sm text-ink-muted">
            Loading report summary...
          </p>
        </Card>
      ) : report ? (
        <>
          {/* Income & Expenses */}
          <section className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-muted">
              Profit &amp; Loss
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
              <Card>
                <p className="text-xs text-ink-muted">Commission Income</p>
                <p className="mt-1 text-lg font-semibold tabular-nums text-ink">
                  {formatPkr(report.incomeAndExpenses.commissionIncomePaisa)}
                </p>
              </Card>
              <Card>
                <p className="text-xs text-ink-muted">Other Income</p>
                <p className="mt-1 text-lg font-semibold tabular-nums text-ink">
                  {formatPkr(report.incomeAndExpenses.otherIncomePaisa)}
                </p>
              </Card>
              <Card>
                <p className="text-xs text-ink-muted">Total Income</p>
                <p className="mt-1 text-lg font-semibold tabular-nums text-status-paid">
                  {formatPkr(report.incomeAndExpenses.totalIncomePaisa)}
                </p>
              </Card>
              <Card>
                <p className="text-xs text-ink-muted">Total Expenses</p>
                <p className="mt-1 text-lg font-semibold tabular-nums text-status-unpaid">
                  {formatPkr(report.incomeAndExpenses.totalExpensePaisa)}
                </p>
              </Card>
              <Card>
                <p className="text-xs text-ink-muted">Net Profit</p>
                <p
                  className={`mt-1 text-lg font-semibold tabular-nums ${
                    report.incomeAndExpenses.netProfitPaisa >= 0
                      ? "text-status-paid"
                      : "text-status-unpaid"
                  }`}
                >
                  {formatPkr(report.incomeAndExpenses.netProfitPaisa)}
                </p>
              </Card>
            </div>
          </section>

          {/* Service Register & Live Snapshots */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-ink">
                  Service Applications
                </h2>
                <span className="text-xs text-ink-muted">
                  {totalApplications} total
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {(["unpaid", "pending", "received", "paid"] as const).map(
                  (status) => (
                    <div
                      key={status}
                      className="rounded-lg border border-border bg-canvas p-3"
                    >
                      <Badge variant={status}>{status}</Badge>
                      <p className="mt-2 text-2xl font-semibold tabular-nums text-ink">
                        {report.applications.byStatus[status]}
                      </p>
                    </div>
                  ),
                )}
              </div>

              <div className="flex items-center justify-between border-t border-border pt-3 text-sm">
                <span className="text-ink-muted">
                  Department Payable (current snapshot)
                </span>
                <span className="font-semibold tabular-nums text-status-pending">
                  {formatPkr(report.applications.departmentPayablePaisa)}
                </span>
              </div>
            </Card>

            <Card className="space-y-4">
              <h2 className="text-base font-semibold text-ink">
                Sender-to-Customer Handovers
              </h2>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-border bg-canvas p-4">
                  <Badge variant="pending">Pending Handover</Badge>
                  <p className="mt-2 text-xl font-semibold tabular-nums text-ink">
                    {formatPkr(report.accountTransactions.pendingAmountPaisa)}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    {report.accountTransactions.pendingCount} transaction
                    {report.accountTransactions.pendingCount === 1 ? "" : "s"}
                  </p>
                </div>

                <div className="rounded-lg border border-border bg-canvas p-4">
                  <Badge variant="paid">Paid to Customer</Badge>
                  <p className="mt-2 text-xl font-semibold tabular-nums text-ink">
                    {formatPkr(
                      report.accountTransactions.paidToCustomerAmountPaisa,
                    )}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    {report.accountTransactions.paidToCustomerCount} transaction
                    {report.accountTransactions.paidToCustomerCount === 1
                      ? ""
                      : "s"}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-border pt-3 text-sm">
                <span className="text-ink-muted">
                  Outstanding Customer Loans (current snapshot)
                </span>
                <span className="font-semibold tabular-nums text-ink">
                  {formatPkr(report.loans.totalOutstandingPaisa)}
                </span>
              </div>
            </Card>
          </div>

          {/* Account Balances */}
          <Card className="p-0 overflow-hidden">
            <div className="flex flex-col gap-1 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-semibold text-ink">
                  Active Accounts
                </h2>
                <p className="text-xs text-ink-muted">
                  Current manually updated balances (not filtered by date).
                </p>
              </div>
              <p className="text-base font-semibold tabular-nums text-ink">
                Total: {formatPkr(report.accounts.totalBalancePaisa)}
              </p>
            </div>

            {report.accounts.items.length === 0 ? (
              <p className="p-6 text-center text-sm text-ink-muted">
                No active accounts found.
              </p>
            ) : (
              <div className="divide-y divide-border">
                {report.accounts.items.map((account) => (
                  <div
                    key={account._id}
                    className="flex items-center justify-between gap-3 px-5 py-3 text-sm"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="truncate font-medium text-ink">
                        {account.name}
                      </span>
                      <Badge variant="neutral">
                        {ACCOUNT_TYPE_LABELS[account.type]}
                      </Badge>
                    </div>
                    <span className="shrink-0 font-medium tabular-nums text-ink">
                      {formatPkr(account.currentBalancePaisa)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </>
      ) : null}
    </div>
  );
}
