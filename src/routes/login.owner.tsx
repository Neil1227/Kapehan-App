import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Store, Mail, Lock, User } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/login/owner")({
  head: () => ({
    meta: [
      { title: "Owner Login — Kapéhan" },
      { name: "description", content: "Access your café dashboard and manage your business." },
    ],
  }),
  component: OwnerLogin,
});

function OwnerLogin() {
  const navigate = useNavigate();
  const { login, register, loginWithGoogle, isLoading } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [formData, setFormData] = useState({ email: "", password: "", name: "", caféName: "" });
  const [error, setError] = useState("");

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
        await register(formData.email, formData.password, formData.name, "owner");
      }
      navigate({ to: "/owner" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    }
  };

  const handleGoogleLogin = async () => {
    setError("Google login coming soon");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary/40 to-secondary flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex items-center justify-center mb-8">
          <div className="h-12 w-12 rounded-full bg-primary grid place-items-center">
            <Store className="h-6 w-6 text-primary-foreground" />
          </div>
          <h1 className="font-display text-2xl ml-3">Kapéhan</h1>
        </div>

        {/* Card */}
        <div className="bg-card rounded-3xl shadow-lift p-8">
          <h2 className="font-display text-2xl mb-2">
            {mode === "login" ? "Owner Portal" : "Register Your Café"}
          </h2>
          <p className="text-sm text-muted-foreground mb-6">
            {mode === "login"
              ? "Manage your café, menus, promos, and orders"
              : "Set up your café dashboard and start managing"}
          </p>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-sm text-red-600">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4 mb-6">
            {mode === "register" && (
              <>
                <div>
                  <label className="text-xs font-medium text-muted-foreground block mb-2">
                    Your Name
                  </label>
                  <div className="flex items-center gap-3 px-4 py-2.5 rounded-lg border border-input bg-background">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <input
                      type="text"
                      name="name"
                      placeholder="Your full name"
                      value={formData.name}
                      onChange={handleInputChange}
                      className="bg-transparent outline-none flex-1 text-sm"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-muted-foreground block mb-2">
                    Café Name
                  </label>
                  <div className="flex items-center gap-3 px-4 py-2.5 rounded-lg border border-input bg-background">
                    <Store className="h-4 w-4 text-muted-foreground" />
                    <input
                      type="text"
                      name="caféName"
                      placeholder="Your café name"
                      value={formData.caféName}
                      onChange={handleInputChange}
                      className="bg-transparent outline-none flex-1 text-sm"
                      required
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-2">
                Email Address
              </label>
              <div className="flex items-center gap-3 px-4 py-2.5 rounded-lg border border-input bg-background">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <input
                  type="email"
                  name="email"
                  placeholder="you@café.com"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="bg-transparent outline-none flex-1 text-sm"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-2">
                Password
              </label>
              <div className="flex items-center gap-3 px-4 py-2.5 rounded-lg border border-input bg-background">
                <Lock className="h-4 w-4 text-muted-foreground" />
                <input
                  type="password"
                  name="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="bg-transparent outline-none flex-1 text-sm"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 bg-primary text-primary-foreground font-medium py-2.5 rounded-lg hover:bg-primary/90 disabled:opacity-50 transition-colors text-sm"
            >
              {isLoading ? "Loading..." : mode === "login" ? "Sign In" : "Create Account"}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-border" />
            <span className="text-xs text-muted-foreground">or continue with</span>
            <div className="flex-1 h-px bg-border" />
          </div>

          {/* Google Login */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-input bg-background hover:bg-secondary/50 disabled:opacity-50 transition-colors text-sm font-medium"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="currentColor"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="currentColor"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="currentColor"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Sign in with Google
          </button>

          {/* Toggle mode */}
          <p className="text-center text-xs text-muted-foreground mt-6">
            {mode === "login" ? "New to Kapéhan? " : "Already registered? "}
            <button
              type="button"
              onClick={() => {
                setMode(mode === "login" ? "register" : "login");
                setError("");
              }}
              className="text-primary font-medium hover:underline"
            >
              {mode === "login" ? "Register your café" : "Sign in"}
            </button>
          </p>

          {/* Back to landing */}
          <p className="text-center text-xs text-muted-foreground mt-4">
            <button
              type="button"
              onClick={() => navigate({ to: "/" })}
              className="text-primary font-medium hover:underline"
            >
              Back to home
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
