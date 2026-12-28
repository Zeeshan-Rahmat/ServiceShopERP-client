import { useCallback, useEffect, useState } from "react";
import { AddExpenseModal } from "../components/ledger/AddExpenseModal";
import { AddIncomeModal } from "../components/ledger/AddIncomeModal";
import { Badge, Button, Card, ErrorAlert } from "../components/ui";
import { apiFetch, ApiError } from "../lib/api";
import type {
  Expense,
  ExpenseListResponse,
  IncomeEntry,
  IncomeListResponse,
} from "../types/ledger";
import { formatPkr } from "../utils/money";

type LedgerTab = "income" | "expenses";

const formatDate = (iso: string): string =>
  new Date(iso).toLocaleDateString("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export function LedgerPage() {
  const [tab, setTab] = useState<LedgerTab>("income");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [incomeEntries, setIncomeEntries] = useState<IncomeEntry[]>([]);
  const [totalIncomePaisa, setTotalIncomePaisa] = useState(0);

  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [totalExpensePaisa, setTotalExpensePaisa] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [incomeModalOpen, setIncomeModalOpen] = useState(false);
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [editingIncome, setEditingIncome] = useState<IncomeEntry | null>(null);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  const fetchLedger = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (fromDate) params.set("from", fromDate);
      if (toDate) params.set("to", toDate);
      const query = params.toString() ? `?${params.toString()}` : "";

      const [incRes, expRes] = await Promise.all([
        apiFetch<IncomeListResponse>(`/api/ledger/income${query}`),
        apiFetch<ExpenseListResponse>(`/api/ledger/expenses${query}`),
      ]);

      setIncomeEntries(incRes.entries);
      setTotalIncomePaisa(incRes.totalIncomePaisa);
      setExpenses(expRes.expenses);
      setTotalExpensePaisa(expRes.totalExpensePaisa);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Failed to load income and expenses.",
      );
    } finally {
      setLoading(false);
    }
  }, [fromDate, toDate]);

  useEffect(() => {
    void fetchLedger();
  }, [fetchLedger]);

  const netPaisa = totalIncomePaisa - totalExpensePaisa;

  return (
    <div className="space-y-4">
      {/* Summary KPIs */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Card className="px-4 py-3">
          <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">
            Total Income
          </p>
          <p className="mt-0.5 tabular-nums text-2xl font-semibold text-status-paid">
            {formatPkr(totalIncomePaisa)}
          </p>
        </Card>
        <Card className="px-4 py-3">
          <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">
            Total Expenses
          </p>
          <p className="mt-0.5 tabular-nums text-2xl font-semibold text-danger">
            {formatPkr(totalExpensePaisa)}
          </p>
        </Card>
        <Card className="px-4 py-3">
          <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">
            Net Cashflow
          </p>
          <p
            className={`mt-0.5 tabular-nums text-2xl font-semibold ${
              netPaisa < 0 ? "text-danger" : "text-ink"
            }`}
          >
            {formatPkr(netPaisa)}
          </p>
        </Card>
      </div>

      {/* Filters & actions */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-wrap items-end gap-2">
          <div>
            <label
              htmlFor="ledger-from"
              className="mb-1 block text-xs text-ink-muted"
            >
              From
            </label>
            <input
              id="ledger-from"
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="rounded-lg border border-border bg-surface px-3 py-1.5 text-sm text-ink focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>
          <div>
            <label
              htmlFor="ledger-to"
              className="mb-1 block text-xs text-ink-muted"
            >
              To
            </label>
            <input
              id="ledger-to"
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="rounded-lg border border-border bg-surface px-3 py-1.5 text-sm text-ink focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>
          {(fromDate || toDate) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setFromDate("");
                setToDate("");
              }}
            >
              Clear
            </Button>
          )}
        </div>

        <div className="flex gap-2">
          <Button
            variant="secondary"
            onClick={() => {
              setEditingExpense(null);
              setExpenseModalOpen(true);
            }}
          >
            + Add Expense
          </Button>
          <Button
            onClick={() => {
              setEditingIncome(null);
              setIncomeModalOpen(true);
            }}
          >
            + Add Income
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-border">
        <button
          type="button"
          onClick={() => setTab("income")}
          className={`cursor-pointer border-b-2 px-3 py-2 text-sm font-medium transition-colors ${
            tab === "income"
              ? "border-brand-600 text-brand-700 dark:text-blue-300"
              : "border-transparent text-ink-muted hover:text-ink"
          }`}
        >
          Income ({incomeEntries.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("expenses")}
          className={`cursor-pointer border-b-2 px-3 py-2 text-sm font-medium transition-colors ${
            tab === "expenses"
              ? "border-brand-600 text-brand-700 dark:text-blue-300"
              : "border-transparent text-ink-muted hover:text-ink"
          }`}
        >
          Expenses ({expenses.length})
        </button>
      </div>

      <ErrorAlert message={error} onDismiss={() => setError(null)} />

      <Card className="overflow-hidden p-0">
        {loading ? (
          <div className="p-8 text-center text-sm text-ink-muted">
            Loading entries...
          </div>
        ) : tab === "income" ? (
          incomeEntries.length === 0 ? (
            <div className="p-8 text-center text-sm text-ink-muted">
              No income entries found for this range.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-canvas text-xs font-medium uppercase tracking-wide text-ink-muted">
                  <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Source</th>
                    <th className="px-4 py-3">Description</th>
                    <th className="px-4 py-3">Account</th>
                    <th className="px-4 py-3 text-right">Amount</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {incomeEntries.map((item) => (
                    <tr key={item._id} className="hover:bg-canvas/60">
                      <td className="px-4 py-3 text-xs text-ink-muted whitespace-nowrap">
                        {formatDate(item.date)}
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={
                            item.source === "commission" ? "paid" : "received"
                          }
                        >
                          {item.source}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-ink">
                        <p>{item.description}</p>
                        {item.application?.trackingId && (
                          <p className="text-xs text-ink-muted">
                            App: {item.application.trackingId}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-ink-muted">
                        {item.account?.name || "—"}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums font-medium text-status-paid whitespace-nowrap">
                        {formatPkr(item.amountPaisa)}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => {
                            setEditingIncome(item);
                            setIncomeModalOpen(true);
                          }}
                        >
                          Edit
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : expenses.length === 0 ? (
          <div className="p-8 text-center text-sm text-ink-muted">
            No expenses found for this range.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-canvas text-xs font-medium uppercase tracking-wide text-ink-muted">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3">Account</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {expenses.map((item) => (
                  <tr key={item._id} className="hover:bg-canvas/60">
                    <td className="px-4 py-3 text-xs text-ink-muted whitespace-nowrap">
                      {formatDate(item.date)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="neutral">{item.category}</Badge>
                    </td>
                    <td className="px-4 py-3 text-ink">{item.description}</td>
                    <td className="px-4 py-3 text-xs text-ink-muted">
                      {item.account?.name || "—"}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums font-medium text-danger whitespace-nowrap">
                      {formatPkr(item.amountPaisa)}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setEditingExpense(item);
                          setExpenseModalOpen(true);
                        }}
                      >
                        Edit
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <AddIncomeModal
        open={incomeModalOpen}
        entry={editingIncome}
        onClose={() => {
          setIncomeModalOpen(false);
          setEditingIncome(null);
        }}
        onSaved={() => void fetchLedger()}
      />
      <AddExpenseModal
        open={expenseModalOpen}
        expense={editingExpense}
        onClose={() => {
          setExpenseModalOpen(false);
          setEditingExpense(null);
        }}
        onSaved={() => void fetchLedger()}
      />
    </div>
  );
}
