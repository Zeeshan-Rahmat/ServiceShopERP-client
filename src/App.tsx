import { useState } from "react";
import { AppShell } from "./components/layout/AppShell";
import { NAV_ITEMS, type PageKey } from "./components/layout/navItems";
import { Card } from "./components/ui";
import { useAuth } from "./context/AuthContext";
import { LoginPage } from "./pages/LoginPage";

export default function App() {
  const { user, isOwner, loading } = useAuth();
  const [activePage, setActivePage] = useState<PageKey>("dashboard");

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas text-sm text-ink-muted">
        Checking session...
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  const currentLabel =
    NAV_ITEMS.find((item) => item.key === activePage)?.label ?? "Dashboard";

  const blocked =
    !isOwner && (activePage === "reports" || activePage === "employees");

  return (
    <AppShell activePage={activePage} onNavigate={setActivePage}>
      <Card>
        <h2 className="text-base font-semibold text-ink">
          {blocked ? "Access restricted" : currentLabel}
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          {blocked
            ? "Only the owner can view this module."
            : "Module UI coming next."}
        </p>
      </Card>
    </AppShell>
  );
}
