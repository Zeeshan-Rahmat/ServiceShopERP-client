import { useEffect, useState, type FormEvent } from "react";
import { apiFetch, ApiError } from "../../lib/api";
import type { Customer, CustomersResponse } from "../../types/customer";
import type {
  ServiceType,
  ServiceTypesResponse,
} from "../../types/serviceType";
import { formatCnic } from "../../utils/cnic";
import { formatPkr, pkrInputToPaisa } from "../../utils/money";
import { Button, ErrorAlert, Input, Modal } from "../ui";

interface CreateApplicationModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}

const paisaToInput = (paisa: number): string =>
  paisa % 100 === 0 ? String(paisa / 100) : (paisa / 100).toFixed(2);

const todayInputValue = (): string => new Date().toISOString().slice(0, 10);

export function CreateApplicationModal({
  open,
  onClose,
  onCreated,
}: CreateApplicationModalProps) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [services, setServices] = useState<ServiceType[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(false);

  const [customerId, setCustomerId] = useState("");
  const [serviceId, setServiceId] = useState("");
  const [appName, setAppName] = useState("");
  const [email, setEmail] = useState("");
  const [trackingId, setTrackingId] = useState("");
  const [date, setDate] = useState(todayInputValue());
  const [customerFee, setCustomerFee] = useState("0");
  const [departmentFee, setDepartmentFee] = useState("0");
  const [paymentStatus, setPaymentStatus] = useState<"unpaid" | "pending">(
    "unpaid",
  );
  const [notes, setNotes] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;

    setError(null);
    setCustomerId("");
    setServiceId("");
    setAppName("");
    setEmail("");
    setTrackingId("");
    setDate(todayInputValue());
    setCustomerFee("0");
    setDepartmentFee("0");
    setPaymentStatus("unpaid");
    setNotes("");

    setLoadingOptions(true);
    Promise.all([
      apiFetch<CustomersResponse>("/api/customers?limit=100"),
      apiFetch<ServiceTypesResponse>("/api/services?activeOnly=true"),
    ])
      .then(([custRes, svcRes]) => {
        setCustomers(custRes.customers);
        setServices(svcRes.services);
      })
      .catch((err) => {
        setError(
          err instanceof ApiError
            ? err.message
            : "Could not load customers or services.",
        );
      })
      .finally(() => setLoadingOptions(false));
  }, [open]);

  const handleServiceChange = (id: string) => {
    setServiceId(id);
    const picked = services.find((s) => s._id === id);
    if (picked) {
      setCustomerFee(paisaToInput(picked.defaultCustomerFeePaisa));
      setDepartmentFee(paisaToInput(picked.defaultDepartmentFeePaisa));
    }
  };

  const parsedCustomerPaisa = pkrInputToPaisa(customerFee);
  const parsedDepartmentPaisa = pkrInputToPaisa(departmentFee);
  const previewCommission =
    parsedCustomerPaisa !== null && parsedDepartmentPaisa !== null
      ? parsedCustomerPaisa - parsedDepartmentPaisa
      : null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!customerId || !serviceId) {
      setError("Please select both a customer and a service type.");
      return;
    }

    if (parsedCustomerPaisa === null || parsedDepartmentPaisa === null) {
      setError("Fees must be valid non-negative amounts.");
      return;
    }

    setSubmitting(true);
    try {
      await apiFetch("/api/applications", {
        method: "POST",
        body: JSON.stringify({
          customerId,
          serviceId,
          appName: appName.trim() || undefined,
          email: email.trim() || undefined,
          trackingId: trackingId.trim() || undefined,
          date: date || undefined,
          notes: notes.trim() || undefined,
          customerFeePaisa: parsedCustomerPaisa,
          departmentFeePaisa: parsedDepartmentPaisa,
          paymentStatus,
        }),
      });
      onCreated();
      onClose();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Could not create application.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      title="New Service Application"
      onClose={onClose}
      maxWidthClass="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <ErrorAlert message={error} onDismiss={() => setError(null)} />

        {loadingOptions ? (
          <p className="text-sm text-ink-muted">
            Loading customers & services...
          </p>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <label
                  htmlFor="app-customer"
                  className="block text-sm font-medium text-ink"
                >
                  Customer
                </label>
                <select
                  id="app-customer"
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

              <div className="space-y-1">
                <label
                  htmlFor="app-service"
                  className="block text-sm font-medium text-ink"
                >
                  Service Type
                </label>
                <select
                  id="app-service"
                  value={serviceId}
                  onChange={(e) => handleServiceChange(e.target.value)}
                  required
                  className="block w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                >
                  <option value="">Select service...</option>
                  {services.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Tracking ID (optional)"
                value={trackingId}
                onChange={(e) => setTrackingId(e.target.value)}
                placeholder="TRK-12345"
                maxLength={100}
              />
              <Input
                label="App / Platform (optional)"
                value={appName}
                onChange={(e) => setAppName(e.target.value)}
                placeholder="Pak Identity"
                maxLength={100}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Application Email (optional)"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="applicant@example.com"
              />
              <Input
                label="Date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Input
                label="Customer Fee (PKR)"
                value={customerFee}
                onChange={(e) => setCustomerFee(e.target.value)}
                inputMode="decimal"
                required
              />
              <Input
                label="Dept. Fee (PKR)"
                value={departmentFee}
                onChange={(e) => setDepartmentFee(e.target.value)}
                inputMode="decimal"
                required
              />
              <div className="space-y-1">
                <label
                  htmlFor="app-status"
                  className="block text-sm font-medium text-ink"
                >
                  Initial Status
                </label>
                <select
                  id="app-status"
                  value={paymentStatus}
                  onChange={(e) =>
                    setPaymentStatus(e.target.value as "unpaid" | "pending")
                  }
                  className="block w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                >
                  <option value="unpaid">Unpaid</option>
                  <option value="pending">Pending</option>
                </select>
              </div>
            </div>

            {previewCommission !== null && (
              <div className="flex items-center justify-between rounded-lg border border-border bg-canvas px-3 py-2 text-xs">
                <span className="text-ink-muted">Shop Commission</span>
                <span
                  className={`tabular-nums font-semibold ${
                    previewCommission < 0 ? "text-danger" : "text-status-paid"
                  }`}
                >
                  {formatPkr(previewCommission)}
                </span>
              </div>
            )}

            <div className="space-y-1">
              <label
                htmlFor="app-notes"
                className="block text-sm font-medium text-ink"
              >
                Notes (optional)
              </label>
              <textarea
                id="app-notes"
                rows={2}
                maxLength={500}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any remarks (do not store portal passwords)"
                className="block w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-muted/70 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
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
                Create application
              </Button>
            </div>
          </>
        )}
      </form>
    </Modal>
  );
}
