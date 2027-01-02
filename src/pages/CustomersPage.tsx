import { useCallback, useEffect, useState } from "react";
import { CustomerFormModal } from "../components/customers/CustomerFormModal";
import { Button, Card, ErrorAlert } from "../components/ui";
import { apiFetch, ApiError } from "../lib/api";
import type { Customer, CustomersResponse } from "../types/customer";
import { formatCnic } from "../utils/cnic";
import { formatPhone } from "../utils/phone";

const PAGE_LIMIT = 20;

export function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);

  // Debounce search so typing doesn't spam the API
  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      setSearchQuery(searchInput.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(PAGE_LIMIT),
      });
      if (searchQuery) params.set("search", searchQuery);

      const res = await apiFetch<CustomersResponse>(
        `/api/customers?${params.toString()}`,
      );
      setCustomers(res.customers);
      setTotal(res.total);
      setPages(res.pages);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to load customers.",
      );
    } finally {
      setLoading(false);
    }
  }, [page, searchQuery]);

  useEffect(() => {
    void fetchCustomers();
  }, [fetchCustomers]);

  const openCreate = () => {
    setEditingCustomer(null);
    setModalOpen(true);
  };

  const openEdit = (customer: Customer) => {
    setEditingCustomer(customer);
    setModalOpen(true);
  };

  const handleSaved = () => {
    void fetchCustomers();
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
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
            placeholder="Search name, phone, or CNIC..."
            className="w-full rounded-lg border border-border bg-surface py-2 pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted/70 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </div>

        <Button onClick={openCreate}>+ Add Customer</Button>
      </div>

      <ErrorAlert message={error} onDismiss={() => setError(null)} />

      {/* List */}
      <Card className="p-0 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-ink-muted">
            Loading customers...
          </div>
        ) : customers.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm font-medium text-ink">No customers found</p>
            <p className="mt-1 text-xs text-ink-muted">
              {searchQuery
                ? "Try a different name, phone, or CNIC."
                : "Add your first customer to start recording services."}
            </p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-canvas text-xs font-medium uppercase tracking-wide text-ink-muted">
                  <tr>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Father / Husband Name</th>
                    <th className="px-4 py-3">CNIC</th>
                    <th className="px-4 py-3">Phone</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {customers.map((c) => (
                    <tr
                      key={c._id}
                      className="transition-colors hover:bg-canvas/60"
                    >
                      <td className="px-4 py-3 font-medium text-ink">
                        <div>{c.name}</div>
                        {c.email && (
                          <div className="text-xs font-normal text-ink-muted">
                            {c.email}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-ink-muted">
                        {c.fatherName}
                      </td>
                      <td className="px-4 py-3 tabular-nums text-ink">
                        {formatCnic(c.cnic)}
                      </td>
                      <td className="px-4 py-3 tabular-nums text-ink-muted">
                        {formatPhone(c.phone)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => openEdit(c)}
                        >
                          Edit
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <ul className="divide-y divide-border md:hidden">
              {customers.map((c) => (
                <li
                  key={c._id}
                  className="flex items-start justify-between gap-3 p-4"
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className="truncate text-sm font-semibold text-ink">
                      {c.name}
                    </p>
                    <p className="text-xs text-ink-muted">
                      S/O or W/O {c.fatherName}
                    </p>
                    <p className="tabular-nums text-xs text-ink">
                      {formatCnic(c.cnic)}
                    </p>
                    <p className="tabular-nums text-xs text-ink-muted">
                      {formatPhone(c.phone)}
                    </p>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => openEdit(c)}
                  >
                    Edit
                  </Button>
                </li>
              ))}
            </ul>
          </>
        )}

        {/* Pagination footer */}
        {!loading && total > 0 && (
          <div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs text-ink-muted">
            <span>
              {total} customer{total === 1 ? "" : "s"} · Page {page} of {pages}
            </span>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={page >= pages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </Card>

      <CustomerFormModal
        open={modalOpen}
        customer={editingCustomer}
        onClose={() => setModalOpen(false)}
        onSaved={handleSaved}
      />
    </div>
  );
}
