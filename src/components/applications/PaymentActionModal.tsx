import { useEffect, useState, type FormEvent } from "react";
import { apiFetch, ApiError } from "../../lib/api";
import type { Account, AccountsResponse } from "../../types/account";
import type { Application } from "../../types/application";
import { pkrInputToPaisa } from "../../utils/money";
import { Button, ErrorAlert, Input, Modal } from "../ui";

export type PaymentActionMode = "receive" | "pay-department";

interface PaymentActionModalProps {
  open: boolean;
  mode: PaymentActionMode;
  application: Application | null;
  onClose: () => void;
  onSaved: () => void;
}

const paisaToInput = (paisa: number): string =>
  paisa % 100 === 0 ? String(paisa / 100) : (paisa / 100).toFixed(2);

const todayInputValue = (): string => new Date().toISOString().slice(0, 10);

export function PaymentActionModal({
  open,
  mode,
  application,
  onClose,
  onSaved,
}: PaymentActionModalProps) {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [accountId, setAccountId] = useState("");
  const [amount, setAmount] = useState("0");
  const [paidAt, setPaidAt] = useState(todayInputValue());
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isReceive = mode === "receive";

  useEffect(() => {
    if (!open || !application) return;
    setError(null);
    setAccountId("");
    setPaidAt(todayInputValue());
    setAmount(
      paisaToInput(
        isReceive
          ? application.customerFeePaisa
          : application.departmentFeePaisa,
      ),
    );

    apiFetch<AccountsResponse>("/api/accounts")
      .then((res) => setAccounts(res.accounts.filter((a) => a.isActive)))
      .catch(() => setAccounts([]));
  }, [open, application, isReceive]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!application) return;
    setError(null);

    const amountPaisa = pkrInputToPaisa(amount);
    if (amountPaisa === null) {
      setError("Enter a valid non-negative amount.");
      return;
    }

    const endpoint = isReceive
      ? `/api/applications/${application._id}/receive-payment`
      : `/api/applications/${application._id}/pay-department`;

    setSubmitting(true);
    try {
      await apiFetch(endpoint, {
        method: "PATCH",
        body: JSON.stringify({
          amountPaisa,
          accountId: accountId || undefined,
          paidAt: paidAt || undefined,
        }),
      });
      onSaved();
      onClose();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Could not record payment.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      title={isReceive ? "Receive Customer Payment" : "Pay Department"}
      onClose={onClose}
      maxWidthClass="max-w-md"
    >
      {application && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="rounded-lg border border-border bg-canvas px-3 py-2 text-xs">
            <p className="font-medium text-ink">
              {application.customer.name} — {application.service.name}
            </p>
            {application.trackingId && (
              <p className="text-ink-muted">
                Tracking: {application.trackingId}
              </p>
            )}
          </div>

          <ErrorAlert message={error} onDismiss={() => setError(null)} />

          <Input
            label="Amount (PKR)"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            inputMode="decimal"
            required
          />

          <div className="space-y-1">
            <label
              htmlFor="payment-account"
              className="block text-sm font-medium text-ink"
            >
              Account (optional)
            </label>
            <select
              id="payment-account"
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
            <p className="text-xs text-ink-muted">
              Account balances are updated manually each day.
            </p>
          </div>

          <Input
            label="Payment Date"
            type="date"
            value={paidAt}
            onChange={(e) => setPaidAt(e.target.value)}
            required
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={onClose} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              {isReceive ? "Confirm receipt" : "Confirm dept. payment"}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
