import { ReactNode } from "react";
import { Navigate } from "@tanstack/react-router";
import { useAuth, type UserRole } from "@/lib/auth-context";
import { Coffee, Sparkles } from "lucide-react";

export function ProtectedRoute({
  children,
  requiredRole,
  fallbackUrl,
}: {
  children: ReactNode;
  requiredRole?: UserRole;
  fallbackUrl?: string;
}) {
  const { user, isLoading, isAuthenticated, role } = useAuth();

  // 1. Loading splash — Prevents UI flash during auth token & profile resolution
  if (isLoading) {
    return (
      <div className="min-h-[100dvh] w-full bg-background flex flex-col items-center justify-center p-6 text-center">
        <div className="relative">
          <div className="h-16 w-16 rounded-full bg-primary/10 grid place-items-center animate-pulse">
            <Coffee className="h-8 w-8 text-primary animate-bounce" />
          </div>
          <Sparkles className="h-4 w-4 text-accent absolute -top-1 -right-1 animate-spin" />
        </div>
        <h2 className="font-display text-xl mt-4">Brewing your session...</h2>
        <p className="text-xs text-muted-foreground mt-1 max-w-xs">
          Checking your Kapéhan credentials
        </p>
      </div>
    );
  }

  // 2. Unauthenticated — Redirect to appropriate login
  if (!isAuthenticated || !user) {
    const targetLogin =
      fallbackUrl || (requiredRole === "owner" ? "/login/owner" : "/login/customer");
    return <Navigate to={targetLogin} replace />;
  }

  // 3. Role verification — Prevent customers accessing owner routes and vice versa
  if (requiredRole && role !== requiredRole) {
    const redirectDashboard = role === "owner" ? "/owner" : "/home";
    return <Navigate to={redirectDashboard} replace />;
  }

  return <>{children}</>;
}
