import { useEffect, useState, type FormEvent } from "react";
import { apiFetch, ApiError } from "../../lib/api";
import type { AccountTransaction } from "../../types/account";
import { formatCnic, isValidCnic, normalizeCnic } from "../../utils/cnic";
import { formatPkr } from "../../utils/money";
import { Button, ErrorAlert, Input, Modal } from "../ui";

interface MarkPaidModalProps {
  open: boolean;
  accountId: string;
  transaction: AccountTransaction | null;
  onClose: () => void;
  onPaid: () => void;
}

export function MarkPaidModal({
  open,
  accountId,
  transaction,
  onClose,
  onPaid,
}: MarkPaidModalProps) {
  const [customerName, setCustomerName] = useState("");
  const [customerCnic, setCustomerCnic] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open || !transaction) return;
    setError(null);
    setCustomerName("");
    setCustomerCnic("");
    setNotes(transaction.notes ?? "");
  }, [open, transaction]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!transaction) return;
    setError(null);

    if (!customerName.trim()) {
      setError("Customer name is required.");
      return;
    }

    const digits = normalizeCnic(customerCnic);
    if (digits && !isValidCnic(customerCnic)) {
      setError("If provided, CNIC must be exactly 13 digits.");
      return;
    }

    setSubmitting(true);
    try {
      await apiFetch(
        `/api/accounts/${accountId}/transactions/${transaction._id}/pay`,
        {
          method: "PATCH",
          body: JSON.stringify({
            customerName: customerName.trim(),
            customerCnic: digits || undefined,
            notes: notes.trim() || undefined,
          }),
        },
      );
      onPaid();
      onClose();
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not mark transaction as paid.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      title="Mark Paid to Customer"
      onClose={onClose}
      maxWidthClass="max-w-md"
    >
      {transaction && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="rounded-lg border border-border bg-canvas px-3 py-2 text-xs">
            <p className="font-medium text-ink">
              {formatPkr(transaction.amountPaisa)} from {transaction.senderName}
            </p>
            <p className="tabular-nums text-ink-muted">
              Sender account: {transaction.senderAccountNumber}
            </p>
          </div>

          <ErrorAlert message={error} onDismiss={() => setError(null)} />

          <Input
            label="Handed To (Customer Name)"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Ahmad Khan"
            maxLength={100}
            required
          />

          <Input
            label="Customer CNIC (optional)"
            value={customerCnic}
            onChange={(e) => setCustomerCnic(formatCnic(e.target.value))}
            placeholder="12345-1234567-1"
            inputMode="numeric"
          />

          <Input
            label="Notes (optional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            maxLength={300}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={onClose} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Confirm handover
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
