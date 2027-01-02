import { useEffect, useState, type FormEvent } from "react";
import { apiFetch, ApiError } from "../../lib/api";
import type {
  Customer,
  CustomerMutationResponse,
  CustomerPayload,
} from "../../types/customer";
import { formatCnic, isValidCnic, normalizeCnic } from "../../utils/cnic";
import { Button, ErrorAlert, Input, Modal } from "../ui";
import { formatPhone, isValidPhone, normalizePhone } from "../../utils/phone";

interface CustomerFormModalProps {
  open: boolean;
  customer: Customer | null;
  onClose: () => void;
  onSaved: (customer: Customer) => void;
}

export function CustomerFormModal({
  open,
  customer,
  onClose,
  onSaved,
}: CustomerFormModalProps) {
  const isEditing = Boolean(customer);

  const [name, setName] = useState("");
  const [fatherName, setFatherName] = useState("");
  const [cnic, setCnic] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setName(customer?.name ?? "");
    setFatherName(customer?.fatherName ?? "");
    setCnic(customer ? formatCnic(customer.cnic) : "");
    setPhone(customer?.phone ?? "");
    setEmail(customer?.email ?? "");
    setAddress(customer?.address ?? "");
  }, [open, customer]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isValidCnic(cnic)) {
      setError("CNIC must be exactly 13 digits.");
      return;
    }

    if (!isValidPhone(phone)) {
      setError("Phone number must be exactly 11 digits.");
      return;
    }

    const payload: CustomerPayload = {
      name: name.trim(),
      fatherName: fatherName.trim(),
      cnic: normalizeCnic(cnic),
      phone: normalizePhone(phone),
      email: email.trim() || undefined,
      address: address.trim() || undefined,
    };

    setSubmitting(true);
    try {
      const res = await apiFetch<CustomerMutationResponse>(
        isEditing ? `/api/customers/${customer!._id}` : "/api/customers",
        {
          method: isEditing ? "PATCH" : "POST",
          body: JSON.stringify(payload),
        },
      );
      onSaved(res.customer);
      onClose();
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not save customer. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      title={isEditing ? "Edit Customer" : "Add Customer"}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <ErrorAlert message={error} onDismiss={() => setError(null)} />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ahmad Khan"
            maxLength={100}
            required
          />
          <Input
            label="Father / Husband Name"
            value={fatherName}
            onChange={(e) => setFatherName(e.target.value)}
            placeholder="Muhammad Khan"
            maxLength={100}
            required
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="CNIC"
            value={cnic}
            onChange={(e) => setCnic(formatCnic(e.target.value))}
            placeholder="12345-1234567-1"
            inputMode="numeric"
            hint="13 digits (dashes added automatically)"
            required
          />
          <Input
            label="Phone"
            value={phone}
            onChange={(e) => setPhone(formatPhone(e.target.value))}
            placeholder="0300-1234567"
            inputMode="numeric"
            hint="11 digits (dash added automatically)"
            required
          />
        </div>

        <Input
          label="Email (optional)"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="customer@example.com"
        />

        <div className="space-y-1">
          <label
            htmlFor="customer-address"
            className="block text-sm font-medium text-ink"
          >
            Address (optional)
          </label>
          <textarea
            id="customer-address"
            rows={2}
            maxLength={300}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Mohalla / street / city"
            className="block w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-muted/70 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            {isEditing ? "Save changes" : "Create customer"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
