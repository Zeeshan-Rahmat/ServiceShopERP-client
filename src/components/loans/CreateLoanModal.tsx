import { useEffect, useState, type FormEvent } from "react";
import { apiFetch, ApiError } from "../../lib/api";
import type { Account, AccountsResponse } from "../../types/account";
import type { Customer, CustomersResponse } from "../../types/customer";
import { formatCnic } from "../../utils/cnic";
import { pkrInputToPaisa } from "../../utils/money";
import { Button, ErrorAlert, Input, Modal } from "../ui";

interface CreateLoanModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}

const todayInputValue = (): string => new Date().toISOString().slice(0, 10);

export function CreateLoanModal({
  open,
  onClose,
  onCreated,
}: CreateLoanModalProps) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(false);

  const [customerId, setCustomerId] = useState("");
  const [amount, setAmount] = useState("");
  const [accountId, setAccountId] = useState("");
  const [loanDate, setLoanDate] = useState(todayInputValue());

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;

    setError(null);
    setCustomerId("");
    setAmount("");
    setAccountId("");
    setLoanDate(todayInputValue());

    setLoadingOptions(true);
    Promise.all([
      apiFetch<CustomersResponse>("/api/customers?limit=100"),
      apiFetch<AccountsResponse>("/api/accounts"),
    ])
      .then(([custRes, accRes]) => {
        setCustomers(custRes.customers);
        setAccounts(accRes.accounts.filter((a) => a.isActive));
      })
      .catch((err) => {
        setError(
          err instanceof ApiError
            ? err.message
            : "Could not load customers or accounts.",
        );
      })
      .finally(() => setLoadingOptions(false));
  }, [open]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!customerId) {
      setError("Please select a customer.");
      return;
    }

    const originalAmountPaisa = pkrInputToPaisa(amount);
    if (originalAmountPaisa === null || originalAmountPaisa <= 0) {
      setError("Loan amount must be greater than zero.");
      return;
    }

    setSubmitting(true);
    try {
      await apiFetch("/api/loans", {
        method: "POST",
        body: JSON.stringify({
          customerId,
          originalAmountPaisa,
          accountId: accountId || undefined,
          loanDate: loanDate || undefined,
        }),
      });
      onCreated();
      onClose();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Could not record loan.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open={open} title="Record Customer Loan" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <ErrorAlert message={error} onDismiss={() => setError(null)} />

        {loadingOptions ? (
          <p className="text-sm text-ink-muted">Loading customers...</p>
        ) : (
          <>
            <div className="space-y-1">
              <label
                htmlFor="loan-customer"
                className="block text-sm font-medium text-ink"
              >
                Customer
              </label>
              <select
                id="loan-customer"
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                required
                className="block w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              >
                <option value="">Select customer...</option>
                {customers.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name} ({formatCnic(c.cnic)})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Loan Amount (PKR)"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="3000"
                inputMode="decimal"
                required
              />
              <Input
                label="Loan Date"
                type="date"
                value={loanDate}
                onChange={(e) => setLoanDate(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="loan-account"
                className="block text-sm font-medium text-ink"
              >
                Paid From Account (optional)
              </label>
              <select
                id="loan-account"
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

            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="secondary"
                onClick={onClose}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button type="submit" loading={submitting}>
                Record loan
              </Button>
            </div>
          </>
        )}
      </form>
    </Modal>
  );
}
