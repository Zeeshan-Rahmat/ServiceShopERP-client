import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Badge, Card, ErrorAlert } from "../components/ui";
import { PATHS } from "../constants/paths";
import { useAuth } from "../context/AuthContext";
import { apiFetch, ApiError } from "../lib/api";
import type { OwnerSummaryReport } from "../types/report";
import { formatPkr } from "../utils/money";

interface QuickLink {
  to: string;
  title: string;
  description: string;
  ownerOnly?: boolean;
}

const QUICK_LINKS: QuickLink[] = [
  {
    to: PATHS.applications,
    title: "Service Register",
    description: "Record applications, customer receipts, and department fees.",
  },
  {
    to: PATHS.customers,
    title: "Customers",
    description: "Search existing CNIC profiles or add new customers.",
  },
  {
    to: PATHS.accounts,
    title: "Accounts & Handover",
    description:
      "Track account balances and sender-to-customer cash handovers.",
  },
  {
    to: PATHS.loans,
    title: "Loan Register",
    description: "Issue customer loans and record partial or full repayments.",
  },
  {
    to: PATHS.ledger,
    title: "Income & Expenses",
    description: "Log shop commissions, other income, and daily expenses.",
  },
  {
    to: PATHS.serviceTypes,
    title: "Service Types",
    description: "View or configure services and default fee amounts.",
  },
  {
    to: PATHS.reports,
    title: "Owner Reports",
    description: "View date-range profit & loss and full shop summaries.",
    ownerOnly: true,
  },
  {
    to: PATHS.employees,
    title: "Employees",
    description: "Create employee accounts and manage active access.",
    ownerOnly: true,
  },
];

function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function DashboardPage() {
  const { user, isOwner } = useAuth();
  const [summary, setSummary] = useState<OwnerSummaryReport | null>(null);
  const [loading, setLoading] = useState(isOwner);
  const [error, setError] = useState<string | null>(null);

  const loadOwnerSummary = useCallback(async () => {
    if (!isOwner) return;
    setLoading(true);
    setError(null);
    const today = getTodayDateString();
    try {
      const data = await apiFetch<OwnerSummaryReport>(
        `/api/reports/summary?from=${today}&to=${today}`,
      );
      setSummary(data);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Failed to load dashboard summary.",
      );
    } finally {
      setLoading(false);
    }
  }, [isOwner]);

  useEffect(() => {
    void loadOwnerSummary();
  }, [loadOwnerSummary]);

  const visibleLinks = QUICK_LINKS.filter((item) => !item.ownerOnly || isOwner);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-ink">
            Welcome, {user?.name ?? "User"}
          </h1>
          <p className="mt-0.5 text-sm text-ink-muted">
            {isOwner
              ? "Today’s shop overview and quick access to all registers."
              : "Quick access to your daily service shop registers."}
          </p>
        </div>
        <Badge variant={isOwner ? "received" : "neutral"}>
          {isOwner ? "Owner" : "Employee"}
        </Badge>
      </div>

      {isOwner && (
        <>
          <ErrorAlert message={error} onDismiss={() => setError(null)} />

          {loading ? (
            <Card>
              <p className="py-4 text-center text-sm text-ink-muted">
                Loading today&apos;s summary...
              </p>
            </Card>
          ) : summary ? (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Card>
                  <p className="text-xs text-ink-muted">Today&apos;s Income</p>
                  <p className="mt-1 text-xl font-semibold tabular-nums text-status-paid">
                    {formatPkr(summary.incomeAndExpenses.totalIncomePaisa)}
                  </p>
                </Card>

                <Card>
                  <p className="text-xs text-ink-muted">
                    Today&apos;s Expenses
                  </p>
                  <p className="mt-1 text-xl font-semibold tabular-nums text-status-unpaid">
                    {formatPkr(summary.incomeAndExpenses.totalExpensePaisa)}
                  </p>
                </Card>

                <Card>
                  <p className="text-xs text-ink-muted">
                    Today&apos;s Net Profit
                  </p>
                  <p
                    className={`mt-1 text-xl font-semibold tabular-nums ${
                      summary.incomeAndExpenses.netProfitPaisa >= 0
                        ? "text-status-paid"
                        : "text-status-unpaid"
                    }`}
                  >
                    {formatPkr(summary.incomeAndExpenses.netProfitPaisa)}
                  </p>
                </Card>

                <Card>
                  <p className="text-xs text-ink-muted">
                    Total Account Balances
                  </p>
                  <p className="mt-1 text-xl font-semibold tabular-nums text-ink">
                    {formatPkr(summary.accounts.totalBalancePaisa)}
                  </p>
                </Card>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <Card className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs text-ink-muted">Department Payable</p>
                    <p className="mt-1 text-lg font-semibold tabular-nums text-status-pending">
                      {formatPkr(summary.applications.departmentPayablePaisa)}
                    </p>
                  </div>
                  <Link
                    to={PATHS.applications}
                    className="text-xs font-medium text-brand-600 hover:underline"
                  >
                    View
                  </Link>
                </Card>

                <Card className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs text-ink-muted">Outstanding Loans</p>
                    <p className="mt-1 text-lg font-semibold tabular-nums text-ink">
                      {formatPkr(summary.loans.totalOutstandingPaisa)}
                    </p>
                  </div>
                  <Link
                    to={PATHS.loans}
                    className="text-xs font-medium text-brand-600 hover:underline"
                  >
                    View
                  </Link>
                </Card>

                <Card className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs text-ink-muted">
                      Pending Handovers Today
                    </p>
                    <p className="mt-1 text-lg font-semibold tabular-nums text-ink">
                      {summary.accountTransactions.pendingCount} (
                      {formatPkr(
                        summary.accountTransactions.pendingAmountPaisa,
                      )}
                      )
                    </p>
                  </div>
                  <Link
                    to={PATHS.accounts}
                    className="text-xs font-medium text-brand-600 hover:underline"
                  >
                    View
                  </Link>
                </Card>
              </div>
            </div>
          ) : null}
        </>
      )}

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-muted">
          Quick Access
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleLinks.map((item) => (
            <Link key={item.to} to={item.to} className="group block">
              <Card className="h-full transition-colors group-hover:border-brand-500">
                <p className="font-semibold text-ink group-hover:text-brand-600">
                  {item.title}
                </p>
                <p className="mt-1 text-sm text-ink-muted">
                  {item.description}
                </p>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
