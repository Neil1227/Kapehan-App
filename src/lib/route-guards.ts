import { redirect } from "@tanstack/react-router";
import type { User } from "./auth-context";

/**
 * Route guard: Protect routes that require authentication
 * Use in route's beforeLoad handler
 */
export async function protectRoute(user: User | null, targetRole?: "customer" | "owner") {
  if (!user) {
    // Redirect to appropriate login page
    const loginUrl = targetRole === "owner" ? "/login/owner" : "/login/customer";
    throw redirect({ to: loginUrl });
  }

  // If role is specified, check if user has the correct role
  if (targetRole && user.role !== targetRole) {
    // Redirect to their appropriate dashboard
    const dashboardUrl = user.role === "owner" ? "/owner" : "/home";
    throw redirect({ to: dashboardUrl });
  }
}

/**
 * Route guard: Protect public routes (redirect if already logged in)
 * Use on login/registration pages
 */
export async function protectPublicRoute(user: User | null) {
  if (user) {
    // Redirect to appropriate dashboard based on role
    throw redirect({ to: user.role === "owner" ? "/owner" : "/home" });
  }
}

/**
 * Route guard: Only allow specific role
 */
export async function requireRole(user: User | null, requiredRole: "customer" | "owner") {
  if (!user) {
    throw redirect({ to: requiredRole === "owner" ? "/login/owner" : "/login/customer" });
  }

  if (user.role !== requiredRole) {
    throw redirect({ to: requiredRole === "owner" ? "/owner" : "/home" });
  }
}
