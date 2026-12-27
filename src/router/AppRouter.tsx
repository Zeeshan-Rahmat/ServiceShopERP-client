import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "../components/layout/AppShell";
import { Card } from "../components/ui";
import { PATHS } from "../constants/paths";
import { useAuth } from "../context/AuthContext";
import { CustomersPage } from "../pages/CustomersPage";
import { LoginPage } from "../pages/LoginPage";
import { ProtectedRoute } from "./ProtectedRoute";
import { ServiceTypesPage } from "../pages/ServiceTypesPage";
import { ApplicationsPage } from "../pages/ApplicationsPage";

function ComingSoon({ title }: { title: string }) {
  return (
    <Card>
      <h2 className="text-base font-semibold text-ink">{title}</h2>
      <p className="mt-1 text-sm text-ink-muted">Module UI coming next.</p>
    </Card>
  );
}

function PublicOnlyLogin() {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas text-sm text-ink-muted">
        Checking session...
      </div>
    );
  }
  return user ? <Navigate to={PATHS.dashboard} replace /> : <LoginPage />;
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path={PATHS.login} element={<PublicOnlyLogin />} />

        {/* Protected app shell wraps all register routes once */}
        <Route
          element={
            <ProtectedRoute>
              <AppShell />
            </ProtectedRoute>
          }
        >
          <Route
            path={PATHS.dashboard}
            element={<ComingSoon title="Dashboard" />}
          />
          <Route path={PATHS.customers} element={<CustomersPage />} />
          <Route path={PATHS.serviceTypes} element={<ServiceTypesPage />} />
          <Route path={PATHS.applications} element={<ApplicationsPage />} />
          <Route
            path={PATHS.loans}
            element={<ComingSoon title="Loan Register" />}
          />
          <Route
            path={PATHS.ledger}
            element={<ComingSoon title="Income & Expenses" />}
          />
          <Route
            path={PATHS.accounts}
            element={<ComingSoon title="Accounts & Handover" />}
          />

          {/* Owner-only routes */}
          <Route
            path={PATHS.reports}
            element={
              <ProtectedRoute ownerOnly>
                <ComingSoon title="Reports" />
              </ProtectedRoute>
            }
          />
          <Route
            path={PATHS.employees}
            element={
              <ProtectedRoute ownerOnly>
                <ComingSoon title="Employees" />
              </ProtectedRoute>
            }
          />
        </Route>

        <Route path="*" element={<Navigate to={PATHS.dashboard} replace />} />
      </Routes>
    </BrowserRouter>
  );
}
