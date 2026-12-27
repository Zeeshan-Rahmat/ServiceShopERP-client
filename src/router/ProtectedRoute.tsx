import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { Card } from "../components/ui";
import { PATHS } from "../constants/paths";
import { useAuth } from "../context/AuthContext";

interface ProtectedRouteProps {
  children: ReactNode;
  ownerOnly?: boolean;
}

export function ProtectedRoute({
  children,
  ownerOnly = false,
}: ProtectedRouteProps) {
  const { user, isOwner, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas text-sm text-ink-muted">
        Checking session...
      </div>
    );
  }

  if (!user) {
    return <Navigate to={PATHS.login} replace />;
  }

  if (ownerOnly && !isOwner) {
    return (
      <Card>
        <h2 className="text-base font-semibold text-ink">Access restricted</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Only the owner can view this module.
        </p>
      </Card>
    );
  }

  return <>{children}</>;
}
