import { useEffect, useState, type FormEvent } from "react";
import { apiFetch, ApiError } from "../../lib/api";
import type { AccountType } from "../../types/account";
import { pkrInputToPaisa } from "../../utils/money";
import { Button, ErrorAlert, Input, Modal } from "../ui";

interface CreateAccountModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}

export function CreateAccountModal({
  open,
  onClose,
  onCreated,
}: CreateAccountModalProps) {
  const [name, setName] = useState("");
  const [type, setType] = useState<AccountType>("wallet");
  const [openingBalance, setOpeningBalance] = useState("0");
  const [accountNumber, setAccountNumber] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setName("");
    setType("wallet");
    setOpeningBalance("0");
    setAccountNumber("");
    setNotes("");
  }, [open]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const openingBalancePaisa = pkrInputToPaisa(openingBalance);
    if (openingBalancePaisa === null) {
      setError("Opening balance must be a valid non-negative amount.");
      return;
    }

    setSubmitting(true);
    try {
      await apiFetch("/api/accounts", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          type,
          openingBalancePaisa,
          accountNumber: accountNumber.trim() || undefined,
          notes: notes.trim() || undefined,
        }),
      });
      onCreated();
      onClose();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Could not create account.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open={open} title="Add Account" onClose={onClose}>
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
            label="Opening Balance (PKR)"
            value={openingBalance}
            onChange={(e) => setOpeningBalance(e.target.value)}
            inputMode="decimal"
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
            Create account
          </Button>
        </div>
      </form>
    </Modal>
  );
}
