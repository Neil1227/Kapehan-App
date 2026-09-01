import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Coffee, Mail, Lock, User, KeyRound } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { PublicOnlyRoute } from "@/components/PublicOnlyRoute";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export const Route = createFileRoute("/login/customer")({
  head: () => ({
    meta: [
      { title: "Customer Login — Kapéhan" },
      { name: "description", content: "Login to discover cafés, earn loyalty stamps, and more." },
    ],
  }),
  component: () => (
    <PublicOnlyRoute forRole="customer">
      <CustomerLogin />
    </PublicOnlyRoute>
  ),
});

function CustomerLogin() {
  const navigate = useNavigate();
  const { login, register, loginWithGoogle, resetPassword, isLoading } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [formData, setFormData] = useState({ email: "", password: "", name: "" });
  const [error, setError] = useState("");
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetLoading, setResetLoading] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      if (mode === "login") {
        await login(formData.email, formData.password);
      } else {
        await register(formData.email, formData.password, formData.name, "customer");
      }
      navigate({ to: "/home" });
    } catch (err: any) {
      setError(err.message || "Authentication failed. Please check your credentials.");
    }
  };

  const handleGoogleLogin = async () => {
    setError("");
    try {
      await loginWithGoogle("customer");
      navigate({ to: "/home" });
    } catch (err: any) {
      setError(err.message || "Google sign-in was cancelled or failed.");
    }
  };

  const handlePasswordResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail) return;
    try {
      setResetLoading(true);
      await resetPassword(resetEmail);
      setResetDialogOpen(false);
      setResetEmail("");
    } catch (err: any) {
      // toast shown in auth-context
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-gradient-to-br from-secondary/40 to-secondary flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex items-center justify-center mb-6">
          <div className="h-12 w-12 rounded-full bg-primary grid place-items-center shadow-lift">
            <Coffee className="h-6 w-6 text-primary-foreground" />
          </div>
          <h1 className="font-display text-2xl ml-3">Kapéhan</h1>
        </div>

        {/* Card */}
        <div className="bg-card rounded-3xl shadow-lift p-6 sm:p-8 border border-border/60">
          <h2 className="font-display text-2xl mb-1">
            {mode === "login" ? "Welcome back" : "Join Kapéhan"}
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground mb-6">
            {mode === "login"
              ? "Sign in to discover local cafés and earn loyalty stamps"
              : "Create an account to track your digital rewards"}
          </p>

          {error && (
            <div className="mb-4 p-3 rounded-2xl bg-destructive/10 border border-destructive/20 text-xs text-destructive font-medium leading-relaxed">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3.5 mb-5">
            {mode === "register" && (
              <div>
                <label className="text-xs font-semibold text-muted-foreground block mb-1.5">
                  Full Name
                </label>
                <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-input bg-background focus-within:ring-2 focus-within:ring-primary/20">
                  <User className="h-4 w-4 text-muted-foreground shrink-0" />
                  <input
                    type="text"
                    name="name"
                    placeholder="Juan Dela Cruz"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="bg-transparent outline-none flex-1 text-sm placeholder:text-muted-foreground"
                    required
                  />
                </div>
              </div>
            )}

            <div>
              <label className="text-xs font-semibold text-muted-foreground block mb-1.5">
                Email Address
              </label>
              <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-input bg-background focus-within:ring-2 focus-within:ring-primary/20">
                <Mail className="h-4 w-4 text-muted-foreground shrink-0" />
                <input
                  type="email"
                  name="email"
                  placeholder="juan@example.com"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="bg-transparent outline-none flex-1 text-sm placeholder:text-muted-foreground"
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-muted-foreground block">
                  Password
                </label>
                {mode === "login" && (
                  <button
                    type="button"
                    onClick={() => {
                      setResetEmail(formData.email);
                      setResetDialogOpen(true);
                    }}
                    className="text-[11px] text-primary hover:underline font-medium"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-input bg-background focus-within:ring-2 focus-within:ring-primary/20">
                <Lock className="h-4 w-4 text-muted-foreground shrink-0" />
                <input
                  type="password"
                  name="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="bg-transparent outline-none flex-1 text-sm placeholder:text-muted-foreground"
                  required
                  minLength={6}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 bg-primary text-primary-foreground font-semibold py-3 rounded-xl hover:opacity-95 active:scale-95 disabled:opacity-50 transition text-sm shadow-soft"
            >
              {isLoading ? "Signing in..." : mode === "login" ? "Sign In" : "Create Customer Account"}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-border" />
            <span className="text-[11px] uppercase tracking-wider text-muted-foreground">or</span>
            <div className="flex-1 h-px bg-border" />
          </div>

          {/* Google Login */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-input bg-background hover:bg-secondary/60 active:scale-95 disabled:opacity-50 transition text-xs font-semibold"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Continue with Google
          </button>

          {/* Toggle mode */}
          <p className="text-center text-xs text-muted-foreground mt-6">
            {mode === "login" ? "Don't have an account? " : "Already have an account? "}
            <button
              type="button"
              onClick={() => {
                setMode(mode === "login" ? "register" : "login");
                setError("");
              }}
              className="text-primary font-semibold hover:underline"
            >
              {mode === "login" ? "Sign up" : "Sign in"}
            </button>
          </p>

          {/* Switch to Owner Portal */}
          <p className="text-center text-[11px] text-muted-foreground mt-3 border-t border-border/50 pt-3">
            Are you a café owner?{" "}
            <button
              type="button"
              onClick={() => navigate({ to: "/login/owner" })}
              className="text-primary font-semibold hover:underline"
            >
              Go to Owner Portal
            </button>
          </p>
        </div>
      </div>

      {/* Password Reset Modal */}
      <Dialog open={resetDialogOpen} onOpenChange={setResetDialogOpen}>
        <DialogContent className="p-5 sm:p-6">
          <DialogHeader>
            <DialogTitle>Reset Your Password</DialogTitle>
            <DialogDescription>
              Enter your email address and we'll send you a password reset link.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handlePasswordResetSubmit} className="space-y-3 mt-2">
            <div>
              <label className="text-xs font-semibold text-muted-foreground block mb-1">
                Your Email Address
              </label>
              <input
                type="email"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder="juan@example.com"
                className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                required
              />
            </div>
            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                disabled={resetLoading}
                className="flex-1 rounded-xl bg-primary py-2.5 text-xs font-semibold text-primary-foreground active:scale-95 transition"
              >
                {resetLoading ? "Sending..." : "Send Reset Link"}
              </button>
              <button
                type="button"
                onClick={() => setResetDialogOpen(false)}
                className="rounded-xl border border-border px-4 py-2.5 text-xs font-medium"
              >
                Cancel
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
