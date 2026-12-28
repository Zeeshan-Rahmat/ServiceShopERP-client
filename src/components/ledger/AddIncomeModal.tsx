import { useEffect, useState, type FormEvent } from "react";
import { apiFetch, ApiError } from "../../lib/api";
import type { Account, AccountsResponse } from "../../types/account";
import type { IncomeEntry, IncomeSource } from "../../types/ledger";
import { pkrInputToPaisa } from "../../utils/money";
import { Button, ErrorAlert, Input, Modal } from "../ui";

interface AddIncomeModalProps {
  open: boolean;
  entry?: IncomeEntry | null;
  onClose: () => void;
  onSaved: () => void;
}

const todayInputValue = (): string => new Date().toISOString().slice(0, 10);
const paisaToInput = (paisa: number): string =>
  paisa % 100 === 0 ? String(paisa / 100) : (paisa / 100).toFixed(2);

export function AddIncomeModal({
  open,
  entry,
  onClose,
  onSaved,
}: AddIncomeModalProps) {
  const isEditing = Boolean(entry);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [source, setSource] = useState<IncomeSource>("commission");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [accountId, setAccountId] = useState("");
  const [date, setDate] = useState(todayInputValue());

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);

    if (entry) {
      setSource(entry.source);
      setDescription(entry.description);
      setAmount(paisaToInput(entry.amountPaisa));
      setAccountId(entry.account?._id ?? "");
      setDate(
        entry.date
          ? new Date(entry.date).toISOString().slice(0, 10)
          : todayInputValue(),
      );
    } else {
      setSource("commission");
      setDescription("");
      setAmount("");
      setAccountId("");
      setDate(todayInputValue());
    }

    apiFetch<AccountsResponse>("/api/accounts")
      .then((res) => setAccounts(res.accounts.filter((a) => a.isActive)))
      .catch(() => setAccounts([]));
  }, [open, entry]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const amountPaisa = pkrInputToPaisa(amount);
    if (amountPaisa === null || amountPaisa <= 0) {
      setError("Amount must be greater than zero.");
      return;
    }

    setSubmitting(true);
    try {
      await apiFetch(
        isEditing ? `/api/ledger/income/${entry!._id}` : "/api/ledger/income",
        {
          method: isEditing ? "PATCH" : "POST",
          body: JSON.stringify({
            source,
            description: description.trim(),
            amountPaisa,
            accountId: isEditing ? accountId : accountId || undefined,
            date: date || undefined,
          }),
        },
      );
      onSaved();
      onClose();
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : isEditing
            ? "Could not update income."
            : "Could not record income.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      title={isEditing ? "Edit Income Entry" : "Add Income Entry"}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <ErrorAlert message={error} onDismiss={() => setError(null)} />

        <div className="rounded-lg border border-border bg-canvas px-3 py-2 text-xs text-ink-muted">
          Record only shop commission or other income—not the full customer fee
          collected for a department.
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <label
              htmlFor="income-source"
              className="block text-sm font-medium text-ink"
            >
              Source
            </label>
            <select
              id="income-source"
              value={source}
              onChange={(e) => setSource(e.target.value as IncomeSource)}
              className="block w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            >
              <option value="commission">Commission</option>
              <option value="other">Other Income</option>
            </select>
          </div>

          <Input
            label="Date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>

        <Input
          label="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="CNIC renewal commission"
          maxLength={200}
          required
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Amount (PKR)"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="500"
            inputMode="decimal"
            required
          />

          <div className="space-y-1">
            <label
              htmlFor="income-account"
              className="block text-sm font-medium text-ink"
            >
              Account (optional)
            </label>
            <select
              id="income-account"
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
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            {isEditing ? "Save changes" : "Save income"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
