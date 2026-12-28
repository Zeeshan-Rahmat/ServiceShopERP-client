import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CreateAccountModal } from "../components/accounts/CreateAccountModal";
import { UpdateDailyBalanceModal } from "../components/accounts/UpdateDailyBalanceModal";
import { Badge, Button, Card, ErrorAlert } from "../components/ui";
import { PATHS } from "../constants/paths";
import { useAuth } from "../context/AuthContext";
import { apiFetch, ApiError } from "../lib/api";
import type {
  Account,
  AccountsResponse,
  AccountType,
  BalanceHistoryResponse,
} from "../types/account";
import { formatPkr } from "../utils/money";

const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  cash: "Cash",
  wallet: "Wallet",
  service_account: "Service Account",
  bank: "Bank",
  other: "Other",
};

const formatDateHeader = (dateKey: string): string => {
  const [y, m, d] = dateKey.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  const isSameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  const short = date.toLocaleDateString("en-PK", {
    day: "numeric",
    month: "short",
  });
  if (isSameDay(date, today)) return `Today (${short})`;
  if (isSameDay(date, yesterday)) return `Yesterday (${short})`;
  return short;
};

export function AccountsPage() {
  const { isOwner } = useAuth();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [totalBalancePaisa, setTotalBalancePaisa] = useState(0);
  const [history, setHistory] = useState<BalanceHistoryResponse | null>(null);
  const [days, setDays] = useState(7);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [balanceAccount, setBalanceAccount] = useState<Account | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [accRes, histRes] = await Promise.all([
        apiFetch<AccountsResponse>("/api/accounts"),
        apiFetch<BalanceHistoryResponse>(
          `/api/accounts/balance-history?days=${days}`,
        ),
      ]);
      setAccounts(accRes.accounts);
      setTotalBalancePaisa(accRes.totalBalancePaisa);
      setHistory(histRes);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Failed to load accounts and balance history.",
      );
    } finally {
      setLoading(false);
    }
  }, [days]);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-ink">Accounts</h1>
          <p className="mt-0.5 text-sm text-ink-muted">
            Manual balances and day-by-day reconciliation history. Total:{" "}
            <span className="font-semibold tabular-nums text-ink">
              {formatPkr(totalBalancePaisa)}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link to={PATHS.handovers}>
            <Button variant="secondary">Open Handovers</Button>
          </Link>
          {isOwner && (
            <Button
              onClick={() => {
                setEditingAccount(null);
                setAccountModalOpen(true);
              }}
            >
              + Add Account
            </Button>
          )}
        </div>
      </div>

      <ErrorAlert message={error} onDismiss={() => setError(null)} />

      {/* Account cards */}
      {loading && accounts.length === 0 ? (
        <Card>
          <p className="py-6 text-center text-sm text-ink-muted">
            Loading accounts...
          </p>
        </Card>
      ) : accounts.length === 0 ? (
        <Card>
          <p className="py-6 text-center text-sm text-ink-muted">
            No active accounts yet.
          </p>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {accounts.map((acc) => (
            <Card key={acc._id} className="flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="truncate font-semibold text-ink">
                      {acc.name}
                    </h2>
                    {acc.accountNumber && (
                      <p className="truncate text-xs tabular-nums text-ink-muted">
                        {acc.accountNumber}
                      </p>
                    )}
                  </div>
                  <Badge variant="neutral">
                    {ACCOUNT_TYPE_LABELS[acc.type]}
                  </Badge>
                </div>

                <p className="mt-3 text-2xl font-semibold tabular-nums text-ink">
                  {formatPkr(acc.currentBalancePaisa)}
                </p>
                {acc.notes && (
                  <p className="mt-1 text-xs text-ink-muted">{acc.notes}</p>
                )}
              </div>

              <div className="flex gap-2 border-t border-border pt-3">
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => setBalanceAccount(acc)}
                >
                  Update Balance
                </Button>
                {isOwner && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setEditingAccount(acc);
                      setAccountModalOpen(true);
                    }}
                  >
                    Edit
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Side-by-side Daily Balance History */}
      <Card className="overflow-hidden p-0">
        <div className="flex flex-col gap-3 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-ink">
              Daily Balance History (Side-by-Side)
            </h2>
            <p className="text-xs text-ink-muted">
              Compare today&apos;s manual balances against previous days for
              reconciliation.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {[7, 14, 30].map((d) => (
              <Button
                key={d}
                size="sm"
                variant={days === d ? "primary" : "secondary"}
                onClick={() => setDays(d)}
              >
                {d}d
              </Button>
            ))}
          </div>
        </div>

        {!history || history.rows.length === 0 ? (
          <p className="p-6 text-center text-sm text-ink-muted">
            No balance history recorded yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-canvas text-xs font-medium uppercase tracking-wide text-ink-muted">
                <tr>
                  <th className="sticky left-0 z-10 bg-canvas px-4 py-3">
                    Account
                  </th>
                  <th className="px-4 py-3 text-right whitespace-nowrap">
                    Diff vs Prev
                  </th>
                  {history.dateKeys.map((key) => (
                    <th
                      key={key}
                      className="px-4 py-3 text-right whitespace-nowrap"
                    >
                      {formatDateHeader(key)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {history.rows.map((row) => (
                  <tr key={row.accountId} className="hover:bg-canvas/50">
                    <td className="sticky left-0 z-10 bg-surface px-4 py-3 font-medium text-ink whitespace-nowrap">
                      {row.name}
                    </td>
                    <td
                      className={`px-4 py-3 text-right tabular-nums text-xs font-medium whitespace-nowrap ${
                        row.diffFromPrevPaisa === null ||
                        row.diffFromPrevPaisa === 0
                          ? "text-ink-muted"
                          : row.diffFromPrevPaisa > 0
                            ? "text-status-paid"
                            : "text-danger"
                      }`}
                    >
                      {row.diffFromPrevPaisa === null
                        ? "—"
                        : row.diffFromPrevPaisa > 0
                          ? `+${formatPkr(row.diffFromPrevPaisa)}`
                          : formatPkr(row.diffFromPrevPaisa)}
                    </td>
                    {history.dateKeys.map((key) => {
                      const val = row.balances[key];
                      return (
                        <td
                          key={key}
                          className="px-4 py-3 text-right tabular-nums text-ink whitespace-nowrap"
                        >
                          {val !== null ? formatPkr(val) : "—"}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t border-border bg-canvas font-semibold">
                <tr>
                  <td className="sticky left-0 z-10 bg-canvas px-4 py-3 text-ink">
                    Total (recorded)
                  </td>
                  <td className="px-4 py-3 text-right text-ink-muted">—</td>
                  {history.dateKeys.map((key) => (
                    <td
                      key={key}
                      className="px-4 py-3 text-right tabular-nums text-ink whitespace-nowrap"
                    >
                      {formatPkr(history.totalsByDate[key] ?? 0)}
                    </td>
                  ))}
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </Card>

      <CreateAccountModal
        open={accountModalOpen}
        account={editingAccount}
        onClose={() => {
          setAccountModalOpen(false);
          setEditingAccount(null);
        }}
        onSaved={() => void fetchData()}
      />

      <UpdateDailyBalanceModal
        open={Boolean(balanceAccount)}
        account={balanceAccount}
        onClose={() => setBalanceAccount(null)}
        onSaved={() => void fetchData()}
      />
    </div>
  );
}
