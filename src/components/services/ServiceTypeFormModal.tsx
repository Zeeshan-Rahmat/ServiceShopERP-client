import { useEffect, useState, type FormEvent } from "react";
import { apiFetch, ApiError } from "../../lib/api";
import type {
  ServiceType,
  ServiceTypeMutationResponse,
  ServiceTypePayload,
} from "../../types/serviceType";
import { formatPkr, pkrInputToPaisa } from "../../utils/money";
import { Button, ErrorAlert, Input, Modal } from "../ui";

interface ServiceTypeFormModalProps {
  open: boolean;
  service: ServiceType | null;
  onClose: () => void;
  onSaved: () => void;
}

const paisaToInput = (paisa: number): string =>
  paisa % 100 === 0 ? String(paisa / 100) : (paisa / 100).toFixed(2);

export function ServiceTypeFormModal({
  open,
  service,
  onClose,
  onSaved,
}: ServiceTypeFormModalProps) {
  const isEditing = Boolean(service);

  const [name, setName] = useState("");
  const [category, setCategory] = useState("General");
  const [customerFee, setCustomerFee] = useState("0");
  const [departmentFee, setDepartmentFee] = useState("0");
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setName(service?.name ?? "");
    setCategory(service?.category ?? "General");
    setCustomerFee(
      service ? paisaToInput(service.defaultCustomerFeePaisa) : "0",
    );
    setDepartmentFee(
      service ? paisaToInput(service.defaultDepartmentFeePaisa) : "0",
    );
    setIsActive(service?.isActive ?? true);
  }, [open, service]);

  const parsedCustomerPaisa = pkrInputToPaisa(customerFee);
  const parsedDepartmentPaisa = pkrInputToPaisa(departmentFee);
  const previewCommission =
    parsedCustomerPaisa !== null && parsedDepartmentPaisa !== null
      ? parsedCustomerPaisa - parsedDepartmentPaisa
      : null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (parsedCustomerPaisa === null || parsedDepartmentPaisa === null) {
      setError("Fees must be valid non-negative amounts (up to 2 decimals).");
      return;
    }

    const payload: ServiceTypePayload = {
      name: name.trim(),
      category: category.trim() || "General",
      defaultCustomerFeePaisa: parsedCustomerPaisa,
      defaultDepartmentFeePaisa: parsedDepartmentPaisa,
      ...(isEditing ? { isActive } : {}),
    };

    setSubmitting(true);
    try {
      await apiFetch<ServiceTypeMutationResponse>(
        isEditing ? `/api/services/${service!._id}` : "/api/services",
        {
          method: isEditing ? "PATCH" : "POST",
          body: JSON.stringify(payload),
        },
      );
      onSaved();
      onClose();
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not save service type. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      title={isEditing ? "Edit Service Type" : "Add Service Type"}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <ErrorAlert message={error} onDismiss={() => setError(null)} />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Service Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="CNIC Renewal"
            maxLength={100}
            required
          />
          <Input
            label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="NADRA"
            maxLength={60}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Default Customer Fee (PKR)"
            value={customerFee}
            onChange={(e) => setCustomerFee(e.target.value)}
            placeholder="1500"
            inputMode="decimal"
            required
          />
          <Input
            label="Default Department Fee (PKR)"
            value={departmentFee}
            onChange={(e) => setDepartmentFee(e.target.value)}
            placeholder="1000"
            inputMode="decimal"
            required
          />
        </div>

        {previewCommission !== null && (
          <div className="flex items-center justify-between rounded-lg border border-border bg-canvas px-3 py-2 text-xs">
            <span className="text-ink-muted">Default Shop Commission</span>
            <span
              className={`tabular-nums font-semibold ${
                previewCommission < 0 ? "text-danger" : "text-status-paid"
              }`}
            >
              {formatPkr(previewCommission)}
            </span>
          </div>
        )}

        {isEditing && (
          <label className="flex cursor-pointer items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 rounded border-border accent-brand-600"
            />
            Active (available when creating new applications)
          </label>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            {isEditing ? "Save changes" : "Create service type"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
