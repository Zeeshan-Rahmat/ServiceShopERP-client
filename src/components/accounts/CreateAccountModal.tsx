import { useEffect, useState, type FormEvent } from "react";
import { apiFetch, ApiError } from "../../lib/api";
import type { Account, AccountType } from "../../types/account";
import { pkrInputToPaisa } from "../../utils/money";
import { Button, ErrorAlert, Input, Modal } from "../ui";

interface CreateAccountModalProps {
  open: boolean;
  account?: Account | null;
  onClose: () => void;
  onSaved: () => void;
}

const paisaToInput = (paisa: number): string =>
  paisa % 100 === 0 ? String(paisa / 100) : (paisa / 100).toFixed(2);

export function CreateAccountModal({
  open,
  account,
  onClose,
  onSaved,
}: CreateAccountModalProps) {
  const isEditing = Boolean(account);
  const [name, setName] = useState("");
  const [type, setType] = useState<AccountType>("wallet");
  const [balance, setBalance] = useState("0");
  const [accountNumber, setAccountNumber] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (account) {
      setName(account.name);
      setType(account.type);
      setBalance(paisaToInput(account.currentBalancePaisa));
      setAccountNumber(account.accountNumber ?? "");
      setNotes(account.notes ?? "");
    } else {
      setName("");
      setType("wallet");
      setBalance("0");
      setAccountNumber("");
      setNotes("");
    }
  }, [open, account]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const balancePaisa = pkrInputToPaisa(balance);
    if (balancePaisa === null) {
      setError("Balance must be a valid non-negative amount.");
      return;
    }

    setSubmitting(true);
    try {
      if (isEditing) {
        await apiFetch(`/api/accounts/${account!._id}`, {
          method: "PATCH",
          body: JSON.stringify({
            name: name.trim(),
            type,
            currentBalancePaisa: balancePaisa,
            accountNumber: accountNumber.trim(),
            notes: notes.trim(),
          }),
        });
      } else {
        await apiFetch("/api/accounts", {
          method: "POST",
          body: JSON.stringify({
            name: name.trim(),
            type,
            openingBalancePaisa: balancePaisa,
            accountNumber: accountNumber.trim() || undefined,
            notes: notes.trim() || undefined,
          }),
        });
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : isEditing
            ? "Could not update account."
            : "Could not create account.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      title={isEditing ? "Edit Account" : "Add Account"}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <ErrorAlert message={error} onDismiss={() => setError(null)} />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Account Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Easypaisa"
            maxLength={80}
            required
          />

          <div className="space-y-1">
            <label
              htmlFor="account-type"
              className="block text-sm font-medium text-ink"
            >
              Type
            </label>
            <select
              id="account-type"
              value={type}
              onChange={(e) => setType(e.target.value as AccountType)}
              className="block w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            >
              <option value="cash">Cash</option>
              <option value="wallet">Wallet</option>
              <option value="service_account">Service Account</option>
              <option value="bank">Bank</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label={
              isEditing ? "Current Balance (PKR)" : "Opening Balance (PKR)"
            }
            value={balance}
            onChange={(e) => setBalance(e.target.value)}
            inputMode="decimal"
            hint={
              isEditing ? "Also updates today's balance snapshot." : undefined
            }
            required
          />
          <Input
            label="Account Number (optional)"
            value={accountNumber}
            onChange={(e) => setAccountNumber(e.target.value)}
            placeholder="0300-1234567"
            maxLength={60}
          />
        </div>

        <Input
          label="Notes (optional)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Branch or account remarks"
          maxLength={300}
        />

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            {isEditing ? "Save changes" : "Create account"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
