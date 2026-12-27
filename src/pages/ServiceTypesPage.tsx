import { useCallback, useEffect, useState } from "react";
import { ServiceTypeFormModal } from "../components/services/ServiceTypeFormModal";
import { Badge, Button, Card, ErrorAlert } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { apiFetch, ApiError } from "../lib/api";
import type {
  ServiceType,
  ServiceTypeMutationResponse,
  ServiceTypesResponse,
} from "../types/serviceType";
import { formatPkr } from "../utils/money";

export function ServiceTypesPage() {
  const { isOwner } = useAuth();

  const [services, setServices] = useState<ServiceType[]>([]);
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeOnly, setActiveOnly] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<ServiceType | null>(
    null,
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(searchInput.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchServices = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.set("search", searchQuery);
      if (activeOnly) params.set("activeOnly", "true");

      const query = params.toString();
      const res = await apiFetch<ServiceTypesResponse>(
        `/api/services${query ? `?${query}` : ""}`,
      );
      setServices(res.services);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to load service types.",
      );
    } finally {
      setLoading(false);
    }
  }, [searchQuery, activeOnly]);

  useEffect(() => {
    void fetchServices();
  }, [fetchServices]);

  const openCreate = () => {
    setEditingService(null);
    setModalOpen(true);
  };

  const openEdit = (service: ServiceType) => {
    setEditingService(service);
    setModalOpen(true);
  };

  const handleToggleActive = async (service: ServiceType) => {
    setError(null);
    setTogglingId(service._id);
    try {
      await apiFetch<ServiceTypeMutationResponse>(
        `/api/services/${service._id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ isActive: !service.isActive }),
        },
      );
      void fetchServices();
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not update service status.",
      );
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative w-full sm:max-w-xs">
            <svg
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search service name..."
              className="w-full rounded-lg border border-border bg-surface py-2 pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted/70 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-sm text-ink-muted">
            <input
              type="checkbox"
              checked={activeOnly}
              onChange={(e) => setActiveOnly(e.target.checked)}
              className="h-4 w-4 rounded border-border accent-brand-600"
            />
            Active only
          </label>
        </div>

        {isOwner && <Button onClick={openCreate}>+ Add Service Type</Button>}
      </div>

      <ErrorAlert message={error} onDismiss={() => setError(null)} />

      <Card className="p-0 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-ink-muted">
            Loading service types...
          </div>
        ) : services.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm font-medium text-ink">
              No service types found
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              {searchQuery || activeOnly
                ? "Try clearing your filters."
                : isOwner
                  ? "Add service types like CNIC Renewal, FRC, or CRC."
                  : "No service types have been configured yet."}
            </p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-canvas text-xs font-medium uppercase tracking-wide text-ink-muted">
                  <tr>
                    <th className="px-4 py-3">Service</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3 text-right">Customer Fee</th>
                    <th className="px-4 py-3 text-right">Dept. Fee</th>
                    <th className="px-4 py-3 text-right">Commission</th>
                    <th className="px-4 py-3">Status</th>
                    {isOwner && (
                      <th className="px-4 py-3 text-right">Actions</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {services.map((s) => {
                    const commission =
                      s.defaultCustomerFeePaisa - s.defaultDepartmentFeePaisa;
                    return (
                      <tr
                        key={s._id}
                        className="transition-colors hover:bg-canvas/60"
                      >
                        <td className="px-4 py-3 font-medium text-ink">
                          {s.name}
                        </td>
                        <td className="px-4 py-3 text-ink-muted">
                          {s.category || "General"}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums text-ink">
                          {formatPkr(s.defaultCustomerFeePaisa)}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums text-ink-muted">
                          {formatPkr(s.defaultDepartmentFeePaisa)}
                        </td>
                        <td
                          className={`px-4 py-3 text-right tabular-nums font-medium ${
                            commission < 0 ? "text-danger" : "text-status-paid"
                          }`}
                        >
                          {formatPkr(commission)}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={s.isActive ? "paid" : "neutral"}>
                            {s.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </td>
                        {isOwner && (
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex gap-2">
                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => openEdit(s)}
                              >
                                Edit
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                loading={togglingId === s._id}
                                onClick={() => void handleToggleActive(s)}
                              >
                                {s.isActive ? "Disable" : "Enable"}
                              </Button>
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <ul className="divide-y divide-border md:hidden">
              {services.map((s) => {
                const commission =
                  s.defaultCustomerFeePaisa - s.defaultDepartmentFeePaisa;
                return (
                  <li key={s._id} className="space-y-2 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-ink">
                          {s.name}
                        </p>
                        <p className="text-xs text-ink-muted">
                          {s.category || "General"}
                        </p>
                      </div>
                      <Badge variant={s.isActive ? "paid" : "neutral"}>
                        {s.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-3 gap-2 rounded-lg bg-canvas p-2.5 text-xs">
                      <div>
                        <p className="text-ink-muted">Customer</p>
                        <p className="tabular-nums font-medium text-ink">
                          {formatPkr(s.defaultCustomerFeePaisa)}
                        </p>
                      </div>
                      <div>
                        <p className="text-ink-muted">Dept.</p>
                        <p className="tabular-nums font-medium text-ink">
                          {formatPkr(s.defaultDepartmentFeePaisa)}
                        </p>
                      </div>
                      <div>
                        <p className="text-ink-muted">Comm.</p>
                        <p
                          className={`tabular-nums font-semibold ${
                            commission < 0 ? "text-danger" : "text-status-paid"
                          }`}
                        >
                          {formatPkr(commission)}
                        </p>
                      </div>
                    </div>

                    {isOwner && (
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          loading={togglingId === s._id}
                          onClick={() => void handleToggleActive(s)}
                        >
                          {s.isActive ? "Disable" : "Enable"}
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => openEdit(s)}
                        >
                          Edit
                        </Button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </Card>

      {isOwner && (
        <ServiceTypeFormModal
          open={modalOpen}
          service={editingService}
          onClose={() => setModalOpen(false)}
          onSaved={() => void fetchServices()}
        />
      )}
    </div>
  );
}
