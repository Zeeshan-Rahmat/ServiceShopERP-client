import { useEffect, useState, type FormEvent } from "react";
import { apiFetch, ApiError } from "../../lib/api";
import type { Account } from "../../types/account";
import { pkrInputToPaisa } from "../../utils/money";
import { Button, ErrorAlert, Input, Modal } from "../ui";

interface CreateTransactionModalProps {
  open: boolean;
  account: Account | null;
  onClose: () => void;
  onCreated: () => void;
}

export function CreateTransactionModal({
  open,
  account,
  onClose,
  onCreated,
}: CreateTransactionModalProps) {
  const [senderName, setSenderName] = useState("");
  const [senderAccountNumber, setSenderAccountNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setSenderName("");
    setSenderAccountNumber("");
    setAmount("");
    setNotes("");
  }, [open]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!account) return;
    setError(null);

    const amountPaisa = pkrInputToPaisa(amount);
    if (amountPaisa === null || amountPaisa <= 0) {
      setError("Amount must be greater than zero.");
      return;
    }

    setSubmitting(true);
    try {
      await apiFetch(`/api/accounts/${account._id}/transactions`, {
        method: "POST",
        body: JSON.stringify({
          senderName: senderName.trim(),
          senderAccountNumber: senderAccountNumber.trim(),
          amountPaisa,
          notes: notes.trim() || undefined,
        }),
      });
      onCreated();
      onClose();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Could not record transaction.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      title={`Record Incoming Funds${account ? ` — ${account.name}` : ""}`}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <ErrorAlert message={error} onDismiss={() => setError(null)} />

        <div className="rounded-lg border border-border bg-canvas px-3 py-2 text-xs text-ink-muted">
          Money held for a customer cash handover (starts as{" "}
          <strong>pending</strong>). This is not shop income.
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Sender Name"
            value={senderName}
            onChange={(e) => setSenderName(e.target.value)}
            placeholder="Bilal"
            maxLength={100}
            required
          />
          <Input
            label="Sender Account / Phone"
            value={senderAccountNumber}
            onChange={(e) => setSenderAccountNumber(e.target.value)}
            placeholder="03001234567"
            maxLength={60}
            required
          />
        </div>

        <Input
          label="Amount (PKR)"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="10000"
          inputMode="decimal"
          required
        />

        <Input
          label="Notes (optional)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Receiver name or remarks"
          maxLength={300}
        />

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            Record as pending
          </Button>
        </div>
      </form>
    </Modal>
  );
}
