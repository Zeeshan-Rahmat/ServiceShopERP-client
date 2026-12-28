import { useEffect, useState, type FormEvent } from "react";
import { apiFetch, ApiError } from "../../lib/api";
import type { Account, AccountsResponse } from "../../types/account";
import type { Expense } from "../../types/ledger";
import { pkrInputToPaisa } from "../../utils/money";
import { Button, ErrorAlert, Input, Modal } from "../ui";

interface AddExpenseModalProps {
  open: boolean;
  expense?: Expense | null;
  onClose: () => void;
  onSaved: () => void;
}

const todayInputValue = (): string => new Date().toISOString().slice(0, 10);
const paisaToInput = (paisa: number): string =>
  paisa % 100 === 0 ? String(paisa / 100) : (paisa / 100).toFixed(2);

export function AddExpenseModal({
  open,
  expense,
  onClose,
  onSaved,
}: AddExpenseModalProps) {
  const isEditing = Boolean(expense);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [accountId, setAccountId] = useState("");
  const [date, setDate] = useState(todayInputValue());

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);

    if (expense) {
      setCategory(expense.category);
      setDescription(expense.description);
      setAmount(paisaToInput(expense.amountPaisa));
      setAccountId(expense.account?._id ?? "");
      setDate(
        expense.date
          ? new Date(expense.date).toISOString().slice(0, 10)
          : todayInputValue(),
      );
    } else {
      setCategory("");
      setDescription("");
      setAmount("");
      setAccountId("");
      setDate(todayInputValue());
    }

    apiFetch<AccountsResponse>("/api/accounts")
      .then((res) => setAccounts(res.accounts.filter((a) => a.isActive)))
      .catch(() => setAccounts([]));
  }, [open, expense]);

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
        isEditing
          ? `/api/ledger/expenses/${expense!._id}`
          : "/api/ledger/expenses",
        {
          method: isEditing ? "PATCH" : "POST",
          body: JSON.stringify({
            category: category.trim(),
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
            ? "Could not update expense."
            : "Could not record expense.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      title={isEditing ? "Edit Expense" : "Add Expense"}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <ErrorAlert message={error} onDismiss={() => setError(null)} />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Utilities, Rent, Printing..."
            maxLength={80}
            required
          />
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
          placeholder="Monthly electricity bill"
          maxLength={200}
          required
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Amount (PKR)"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="2500"
            inputMode="decimal"
            required
          />

          <div className="space-y-1">
            <label
              htmlFor="expense-account"
              className="block text-sm font-medium text-ink"
            >
              Paid From Account (optional)
            </label>
            <select
              id="expense-account"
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
            {isEditing ? "Save changes" : "Save expense"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
