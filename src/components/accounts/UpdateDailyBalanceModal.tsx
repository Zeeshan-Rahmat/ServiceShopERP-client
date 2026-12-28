import { useEffect, useState, type FormEvent } from "react";
import { apiFetch, ApiError } from "../../lib/api";
import type { Account } from "../../types/account";
import { pkrInputToPaisa } from "../../utils/money";
import { Button, ErrorAlert, Input, Modal } from "../ui";

interface UpdateDailyBalanceModalProps {
  open: boolean;
  account: Account | null;
  onClose: () => void;
  onSaved: () => void;
}

const getTodayKey = (): string => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const paisaToInput = (paisa: number): string =>
  paisa % 100 === 0 ? String(paisa / 100) : (paisa / 100).toFixed(2);

export function UpdateDailyBalanceModal({
  open,
  account,
  onClose,
  onSaved,
}: UpdateDailyBalanceModalProps) {
  const [dateKey, setDateKey] = useState(getTodayKey());
  const [balance, setBalance] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open || !account) return;
    setError(null);
    setDateKey(getTodayKey());
    setBalance(paisaToInput(account.currentBalancePaisa));
    setNotes("");
  }, [open, account]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!account) return;
    setError(null);

    const balancePaisa = pkrInputToPaisa(balance);
    if (balancePaisa === null) {
      setError("Balance must be a valid non-negative amount.");
      return;
    }

    setSubmitting(true);
    try {
      await apiFetch(`/api/accounts/${account._id}/balances`, {
        method: "PUT",
        body: JSON.stringify({
          dateKey,
          balancePaisa,
          notes: notes.trim() || undefined,
        }),
      });
      onSaved();
      onClose();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Could not record balance.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      title={`Update Balance${account ? ` — ${account.name}` : ""}`}
      onClose={onClose}
      maxWidthClass="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <ErrorAlert message={error} onDismiss={() => setError(null)} />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Date"
            type="date"
            value={dateKey}
            onChange={(e) => setDateKey(e.target.value)}
            required
          />
          <Input
            label="Balance (PKR)"
            value={balance}
            onChange={(e) => setBalance(e.target.value)}
            inputMode="decimal"
            required
          />
        </div>

        <Input
          label="Notes (optional)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="End-of-day cash count"
          maxLength={200}
        />

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            Save balance
          </Button>
        </div>
      </form>
    </Modal>
  );
}
