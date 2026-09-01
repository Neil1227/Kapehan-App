import { ReactNode } from "react";
import { Navigate } from "@tanstack/react-router";
import { useAuth, type UserRole } from "@/lib/auth-context";
import { Coffee } from "lucide-react";

export function PublicOnlyRoute({
  children,
  forRole,
}: {
  children: ReactNode;
  forRole?: UserRole;
}) {
  const { user, isLoading, isAuthenticated, role } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-[100dvh] w-full bg-background flex flex-col items-center justify-center p-6 text-center">
        <Coffee className="h-8 w-8 text-primary animate-pulse" />
      </div>
    );
  }

  // Only auto-redirect if already logged in with the MATCHING role
  if (isAuthenticated && user) {
    if (forRole) {
      if (role === forRole) {
        return <Navigate to={forRole === "owner" ? "/owner" : "/home"} replace />;
      }
      // If role does not match (e.g. logged in as owner visiting /login/customer), let them see the login form
      return <>{children}</>;
    }

    const destination = role === "owner" ? "/owner" : "/home";
    return <Navigate to={destination} replace />;
  }

  return <>{children}</>;
}
