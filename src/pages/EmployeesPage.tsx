import { useCallback, useEffect, useState } from "react";
import { CreateEmployeeModal } from "../components/employees/CreateEmployeeModal";
import { Badge, Button, Card, ErrorAlert } from "../components/ui";
import { apiFetch, ApiError } from "../lib/api";
import type { AuthUser } from "../types/auth";

export function EmployeesPage() {
  const [employees, setEmployees] = useState<AuthUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const loadEmployees = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{
        success: boolean;
        total: number;
        employees: AuthUser[];
      }>("/api/auth/employees");
      setEmployees(res.employees);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to load employees.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadEmployees();
  }, [loadEmployees]);

  const handleCreated = (employee: AuthUser) => {
    setEmployees((prev) => [employee, ...prev]);
  };

  const handleToggleActive = async (employee: AuthUser) => {
    setTogglingId(employee.id);
    setError(null);
    try {
      const res = await apiFetch<{
        success: boolean;
        message: string;
        user: AuthUser;
      }>(`/api/auth/employees/${employee.id}/toggle-active`, {
        method: "PATCH",
      });

      setEmployees((prev) =>
        prev.map((item) => (item.id === res.user.id ? res.user : item)),
      );
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Failed to update employee status.",
      );
    } finally {
      setTogglingId(null);
    }
  };

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString("en-PK", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-ink">Employees</h1>
          <p className="mt-0.5 text-sm text-ink-muted">
            Create employee accounts and manage shop access.
          </p>
        </div>

        <Button onClick={() => setCreateOpen(true)}>Add Employee</Button>
      </div>

      <ErrorAlert message={error} onDismiss={() => setError(null)} />

      <Card className="p-0 overflow-hidden">
        {loading ? (
          <div className="p-6 text-center text-sm text-ink-muted">
            Loading employees...
          </div>
        ) : employees.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm font-medium text-ink">No employees yet</p>
            <p className="mt-1 text-sm text-ink-muted">
              Add an employee account so staff can use the daily registers.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-canvas text-xs uppercase tracking-wide text-ink-muted">
                  <tr>
                    <th className="px-4 py-3 font-medium">Name</th>
                    <th className="px-4 py-3 font-medium">Email</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Created</th>
                    <th className="px-4 py-3 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {employees.map((employee) => (
                    <tr key={employee.id} className="hover:bg-canvas/50">
                      <td className="px-4 py-3 font-medium text-ink">
                        {employee.name}
                      </td>
                      <td className="px-4 py-3 text-ink-muted">
                        {employee.email}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={employee.isActive ? "paid" : "unpaid"}>
                          {employee.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-ink-muted">
                        {formatDate(employee.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          size="sm"
                          variant={employee.isActive ? "danger" : "secondary"}
                          loading={togglingId === employee.id}
                          onClick={() => handleToggleActive(employee)}
                        >
                          {employee.isActive ? "Deactivate" : "Activate"}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="divide-y divide-border md:hidden">
              {employees.map((employee) => (
                <div key={employee.id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-ink">
                        {employee.name}
                      </p>
                      <p className="truncate text-sm text-ink-muted">
                        {employee.email}
                      </p>
                    </div>
                    <Badge variant={employee.isActive ? "paid" : "unpaid"}>
                      {employee.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-ink-muted">
                      Added {formatDate(employee.createdAt)}
                    </span>
                    <Button
                      size="sm"
                      variant={employee.isActive ? "danger" : "secondary"}
                      loading={togglingId === employee.id}
                      onClick={() => handleToggleActive(employee)}
                    >
                      {employee.isActive ? "Deactivate" : "Activate"}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </Card>

      <CreateEmployeeModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={handleCreated}
      />
    </div>
  );
}
