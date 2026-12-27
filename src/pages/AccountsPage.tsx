import { useCallback, useEffect, useState } from "react";
import { CreateAccountModal } from "../components/accounts/CreateAccountModal";
import { CreateTransactionModal } from "../components/accounts/CreateTransactionModal";
import { MarkPaidModal } from "../components/accounts/MarkPaidModal";
import { Badge, Button, Card, ErrorAlert } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { apiFetch, ApiError } from "../lib/api";
import type {
  Account,
  AccountsResponse,
  AccountTransaction,
  AccountTransactionStatus,
  AccountTransactionsResponse,
} from "../types/account";
import { formatCnic } from "../utils/cnic";
import { formatPkr } from "../utils/money";

const STATUS_FILTERS: {
  value: "" | AccountTransactionStatus;
  label: string;
}[] = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "paid_to_customer", label: "Paid to Customer" },
];

const formatDateTime = (iso: string): string =>
  new Date(iso).toLocaleString("en-PK", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

export function AccountsPage() {
  const { isOwner } = useAuth();

  const [accounts, setAccounts] = useState<Account[]>([]);
  const [totalBalancePaisa, setTotalBalancePaisa] = useState(0);
  const [selectedAccountId, setSelectedAccountId] = useState<string>("");

  const [transactions, setTransactions] = useState<AccountTransaction[]>([]);
  const [statusFilter, setStatusFilter] = useState<
    "" | AccountTransactionStatus
  >("");

  const [loadingAccounts, setLoadingAccounts] = useState(true);
  const [loadingTx, setLoadingTx] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [createAccountOpen, setCreateAccountOpen] = useState(false);
  const [createTxOpen, setCreateTxOpen] = useState(false);
  const [payingTx, setPayingTx] = useState<AccountTransaction | null>(null);

  const fetchAccounts = useCallback(async () => {
    setLoadingAccounts(true);
    setError(null);
    try {
      const res = await apiFetch<AccountsResponse>("/api/accounts");
      setAccounts(res.accounts);
      setTotalBalancePaisa(res.totalBalancePaisa);
      setSelectedAccountId((prev) =>
        prev && res.accounts.some((a) => a._id === prev)
          ? prev
          : (res.accounts[0]?._id ?? ""),
      );
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to load accounts.",
      );
    } finally {
      setLoadingAccounts(false);
    }
  }, []);

  const fetchTransactions = useCallback(async () => {
    if (!selectedAccountId) {
      setTransactions([]);
      return;
    }
    setLoadingTx(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.set("status", statusFilter);
      const query = params.toString() ? `?${params.toString()}` : "";

      const res = await apiFetch<AccountTransactionsResponse>(
        `/api/accounts/${selectedAccountId}/transactions${query}`,
      );
      setTransactions(res.transactions);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to load transactions.",
      );
    } finally {
      setLoadingTx(false);
    }
  }, [selectedAccountId, statusFilter]);

  useEffect(() => {
    void fetchAccounts();
  }, [fetchAccounts]);

  useEffect(() => {
    void fetchTransactions();
  }, [fetchTransactions]);

  const selectedAccount =
    accounts.find((a) => a._id === selectedAccountId) ?? null;

  return (
    <div className="space-y-5">
      {/* Top bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Card className="px-4 py-3 sm:min-w-64">
          <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">
            Total Recorded Balance
          </p>
          <p className="mt-0.5 tabular-nums text-2xl font-semibold text-ink">
            {formatPkr(totalBalancePaisa)}
          </p>
        </Card>

        {isOwner && (
          <Button onClick={() => setCreateAccountOpen(true)}>
            + Add Account
          </Button>
        )}
      </div>

      <ErrorAlert message={error} onDismiss={() => setError(null)} />

      {/* Accounts grid */}
      {loadingAccounts ? (
        <Card className="text-center text-sm text-ink-muted">
          Loading accounts...
        </Card>
      ) : accounts.length === 0 ? (
        <Card className="text-center">
          <p className="text-sm font-medium text-ink">No accounts configured</p>
          <p className="mt-1 text-xs text-ink-muted">
            {isOwner
              ? "Add Cash, Easypaisa, JazzCash, or Bank accounts."
              : "Ask the owner to add shop accounts."}
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {accounts.map((acc) => {
            const selected = acc._id === selectedAccountId;
            return (
              <button
                key={acc._id}
                type="button"
                onClick={() => setSelectedAccountId(acc._id)}
                className={`cursor-pointer rounded-xl border p-4 text-left transition-colors ${
                  selected
                    ? "border-brand-500 bg-brand-50/50 dark:bg-brand-500/10"
                    : "border-border bg-surface hover:bg-canvas"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="truncate text-sm font-semibold text-ink">
                    {acc.name}
                  </p>
                  <Badge variant={selected ? "received" : "neutral"}>
                    {acc.type.replace("_", " ")}
                  </Badge>
                </div>
                <p className="mt-2 tabular-nums text-lg font-semibold text-ink">
                  {formatPkr(acc.currentBalancePaisa)}
                </p>
                {acc.accountNumber && (
                  <p className="mt-0.5 truncate tabular-nums text-xs text-ink-muted">
                    {acc.accountNumber}
                  </p>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Selected account's handover transactions */}
      {selectedAccount && (
        <div className="space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-ink">
                Sender-to-Customer Handover — {selectedAccount.name}
              </h2>
              <p className="text-xs text-ink-muted">
                Track incoming funds held for customers until cash is handed
                over.
              </p>
            </div>
            <Button onClick={() => setCreateTxOpen(true)}>
              + Record Incoming
            </Button>
          </div>

          <div className="flex flex-wrap gap-2">
            {STATUS_FILTERS.map((f) => {
              const active = statusFilter === f.value;
              return (
                <button
                  key={f.label}
                  type="button"
                  onClick={() => setStatusFilter(f.value)}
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

          <Card className="overflow-hidden p-0">
            {loadingTx ? (
              <div className="p-8 text-center text-sm text-ink-muted">
                Loading transactions...
              </div>
            ) : transactions.length === 0 ? (
              <div className="p-8 text-center text-sm text-ink-muted">
                No handover transactions found for this account.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-border bg-canvas text-xs font-medium uppercase tracking-wide text-ink-muted">
                    <tr>
                      <th className="px-4 py-3">Sender</th>
                      <th className="px-4 py-3">Received</th>
                      <th className="px-4 py-3 text-right">Amount</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Handed To</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {transactions.map((tx) => (
                      <tr key={tx._id} className="hover:bg-canvas/60">
                        <td className="px-4 py-3">
                          <p className="font-medium text-ink">
                            {tx.senderName}
                          </p>
                          <p className="tabular-nums text-xs text-ink-muted">
                            {tx.senderAccountNumber}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-xs text-ink-muted whitespace-nowrap">
                          {formatDateTime(tx.receivedAt)}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums font-medium text-ink whitespace-nowrap">
                          {formatPkr(tx.amountPaisa)}
                        </td>
                        <td className="px-4 py-3">
                          <Badge
                            variant={
                              tx.status === "paid_to_customer"
                                ? "paid"
                                : "pending"
                            }
                          >
                            {tx.status === "paid_to_customer"
                              ? "Paid"
                              : "Pending"}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-xs">
                          {tx.customerName ? (
                            <>
                              <p className="font-medium text-ink">
                                {tx.customerName}
                              </p>
                              {tx.customerCnic && (
                                <p className="tabular-nums text-ink-muted">
                                  {formatCnic(tx.customerCnic)}
                                </p>
                              )}
                            </>
                          ) : (
                            <span className="text-ink-muted">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          {tx.status === "pending" && (
                            <Button size="sm" onClick={() => setPayingTx(tx)}>
                              Mark Paid
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      )}

      {isOwner && (
        <CreateAccountModal
          open={createAccountOpen}
          onClose={() => setCreateAccountOpen(false)}
          onCreated={() => void fetchAccounts()}
        />
      )}

      <CreateTransactionModal
        open={createTxOpen}
        account={selectedAccount}
        onClose={() => setCreateTxOpen(false)}
        onCreated={() => void fetchTransactions()}
      />

      <MarkPaidModal
        open={Boolean(payingTx)}
        accountId={selectedAccountId}
        transaction={payingTx}
        onClose={() => setPayingTx(null)}
        onPaid={() => void fetchTransactions()}
      />
    </div>
  );
}
