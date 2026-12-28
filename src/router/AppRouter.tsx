import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "../components/layout/AppShell";
import { PATHS } from "../constants/paths";
import { useAuth } from "../context/AuthContext";
import { CustomersPage } from "../pages/CustomersPage";
import { LoginPage } from "../pages/LoginPage";
import { ProtectedRoute } from "./ProtectedRoute";
import { ServiceTypesPage } from "../pages/ServiceTypesPage";
import { ApplicationsPage } from "../pages/ApplicationsPage";
import { LoansPage } from "../pages/LoansPage";
import { LedgerPage } from "../pages/LedgerPage";
import { AccountsPage } from "../pages/AccountsPage";
import { EmployeesPage } from "../pages/EmployeesPage";
import { ReportsPage } from "../pages/ReportsPage";
import { DashboardPage } from "../pages/DashboardPage";
import { HandoversPage } from "../pages/HandoversPage";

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
          <Route path={PATHS.dashboard} element={<DashboardPage />} />
          <Route path={PATHS.customers} element={<CustomersPage />} />
          <Route path={PATHS.serviceTypes} element={<ServiceTypesPage />} />
          <Route path={PATHS.applications} element={<ApplicationsPage />} />
          <Route path={PATHS.loans} element={<LoansPage />} />
          <Route path={PATHS.ledger} element={<LedgerPage />} />
          <Route path={PATHS.accounts} element={<AccountsPage />} />
          <Route path={PATHS.handovers} element={<HandoversPage />} />

          {/* Owner-only routes */}
          <Route
            path={PATHS.reports}
            element={
              <ProtectedRoute ownerOnly>
                <ReportsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path={PATHS.employees}
            element={
              <ProtectedRoute ownerOnly>
                <EmployeesPage />
              </ProtectedRoute>
            }
          />
        </Route>

        <Route path="*" element={<Navigate to={PATHS.dashboard} replace />} />
      </Routes>
    </BrowserRouter>
  );
}
