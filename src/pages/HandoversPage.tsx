import { useCallback, useEffect, useState } from "react";
import { CreateTransactionModal } from "../components/accounts/CreateTransactionModal";
import { MarkPaidModal } from "../components/accounts/MarkPaidModal";
import { Badge, Button, Card, ErrorAlert } from "../components/ui";
import { apiFetch, ApiError } from "../lib/api";
import type {
  Account,
  AccountsResponse,
  AccountTransaction,
  AllAccountTransactionsResponse,
  HandoverTransaction,
} from "../types/account";
import { formatCnic } from "../utils/cnic";
import { formatPkr } from "../utils/money";

const formatDateTime = (iso: string): string =>
  new Date(iso).toLocaleString("en-PK", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

export function HandoversPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<HandoverTransaction[]>([]);
  const [statusFilter, setStatusFilter] = useState<
    "all" | "pending" | "paid_to_customer"
  >("all");
  const [accountFilter, setAccountFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedAccountForNew, setSelectedAccountForNew] =
    useState<Account | null>(null);
  const [payingTx, setPayingTx] = useState<HandoverTransaction | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (accountFilter) params.set("accountId", accountFilter);
      const query = params.toString() ? `?${params.toString()}` : "";

      const [accRes, txRes] = await Promise.all([
        apiFetch<AccountsResponse>("/api/accounts"),
        apiFetch<AllAccountTransactionsResponse>(
          `/api/accounts/transactions${query}`,
        ),
      ]);
      setAccounts(accRes.accounts);
      setTransactions(txRes.transactions);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to load handovers.",
      );
    } finally {
      setLoading(false);
    }
  }, [statusFilter, accountFilter]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleOpenNew = () => {
    const preselected =
      accounts.find((a) => a._id === accountFilter) ?? accounts[0] ?? null;
    if (!preselected) {
      setError("Create an account first before recording a handover.");
      return;
    }
    setSelectedAccountForNew(preselected);
  };

  const pendingTotalPaisa = transactions
    .filter((tx) => tx.status === "pending")
    .reduce((sum, tx) => sum + tx.amountPaisa, 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-ink">Handovers</h1>
          <p className="mt-0.5 text-sm text-ink-muted">
            Sender-to-customer funds held in shop accounts (not shop income).
            Pending in view:{" "}
            <span className="font-semibold tabular-nums text-status-pending">
              {formatPkr(pendingTotalPaisa)}
            </span>
          </p>
        </div>

        <Button onClick={handleOpenNew}>+ Record Incoming Funds</Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <select
          aria-label="Filter by account"
          value={accountFilter}
          onChange={(e) => setAccountFilter(e.target.value)}
          className="rounded-lg border border-border bg-surface px-3 py-1.5 text-sm text-ink focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
        >
          <option value="">All Accounts</option>
          {accounts.map((a) => (
            <option key={a._id} value={a._id}>
              {a.name}
            </option>
          ))}
        </select>

        <div className="flex gap-1.5">
          {(
            [
              ["all", "All"],
              ["pending", "Pending"],
              ["paid_to_customer", "Paid"],
            ] as const
          ).map(([val, label]) => (
            <Button
              key={val}
              size="sm"
              variant={statusFilter === val ? "primary" : "secondary"}
              onClick={() => setStatusFilter(val)}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>

      <ErrorAlert message={error} onDismiss={() => setError(null)} />

      <Card className="overflow-hidden p-0">
        {loading ? (
          <p className="p-8 text-center text-sm text-ink-muted">
            Loading handovers...
          </p>
        ) : transactions.length === 0 ? (
          <p className="p-8 text-center text-sm text-ink-muted">
            No handover transactions found for this filter.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-canvas text-xs font-medium uppercase tracking-wide text-ink-muted">
                <tr>
                  <th className="px-4 py-3">Received</th>
                  <th className="px-4 py-3">Account</th>
                  <th className="px-4 py-3">Sender</th>
                  <th className="px-4 py-3">Handed To</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {transactions.map((tx) => (
                  <tr key={tx._id} className="hover:bg-canvas/50">
                    <td className="px-4 py-3 text-xs text-ink-muted whitespace-nowrap">
                      {formatDateTime(tx.receivedAt)}
                    </td>
                    <td className="px-4 py-3 font-medium text-ink whitespace-nowrap">
                      {tx.account?.name ?? "—"}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-ink">{tx.senderName}</p>
                      <p className="text-xs tabular-nums text-ink-muted">
                        {tx.senderAccountNumber}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      {tx.customerName ? (
                        <>
                          <p className="text-ink">{tx.customerName}</p>
                          {tx.customerCnic && (
                            <p className="text-xs tabular-nums text-ink-muted">
                              {formatCnic(tx.customerCnic)}
                            </p>
                          )}
                        </>
                      ) : (
                        <span className="text-xs text-ink-muted">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <Badge
                        variant={
                          tx.status === "paid_to_customer" ? "paid" : "pending"
                        }
                      >
                        {tx.status === "paid_to_customer" ? "Paid" : "Pending"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right font-medium tabular-nums text-ink whitespace-nowrap">
                      {formatPkr(tx.amountPaisa)}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      {tx.status === "pending" ? (
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => setPayingTx(tx)}
                        >
                          Mark Paid
                        </Button>
                      ) : (
                        <span className="text-xs text-ink-muted">
                          {tx.paidAt ? formatDateTime(tx.paidAt) : "Completed"}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <CreateTransactionModal
        open={Boolean(selectedAccountForNew)}
        account={selectedAccountForNew}
        onClose={() => setSelectedAccountForNew(null)}
        onCreated={() => void loadData()}
      />

      <MarkPaidModal
        open={Boolean(payingTx)}
        accountId={payingTx?.account?._id ?? ""}
        transaction={
          payingTx
            ? ({
                ...payingTx,
                account: payingTx.account._id,
              } as AccountTransaction)
            : null
        }
        onClose={() => setPayingTx(null)}
        onPaid={() => void loadData()}
      />
    </div>
  );
}
