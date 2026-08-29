import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type User = {
  id: string;
  email: string;
  name: string;
  role: "customer" | "owner";
  authMethod: "google" | "manual";
  avatar?: string;
  createdAt: string;
};

type AuthCtx = {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    email: string,
    password: string,
    name: string,
    role: "customer" | "owner",
  ) => Promise<void>;
  loginWithGoogle: (googleUser: any, role: "customer" | "owner") => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Hydrate from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem("kapehan.user");
    const savedToken = localStorage.getItem("kapehan.token");

    if (savedUser && savedToken) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        console.error("Failed to parse saved user", e);
        localStorage.removeItem("kapehan.user");
        localStorage.removeItem("kapehan.token");
      }
    }

    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    try {
      setIsLoading(true);

      // TODO: Call backend endpoint POST /api/auth/login
      // For now, mock the response
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        throw new Error("Login failed");
      }

      const data = await response.json();
      const newUser: User = {
        id: data.user.id,
        email: data.user.email,
        name: data.user.name,
        role: data.user.role,
        authMethod: "manual",
        avatar: data.user.avatar,
        createdAt: data.user.createdAt,
      };

      setUser(newUser);
      localStorage.setItem("kapehan.user", JSON.stringify(newUser));
      localStorage.setItem("kapehan.token", data.token);
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (
    email: string,
    password: string,
    name: string,
    role: "customer" | "owner",
  ) => {
    try {
      setIsLoading(true);

      // TODO: Call backend endpoint POST /api/auth/register
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, name, role }),
      });

      if (!response.ok) {
        throw new Error("Registration failed");
      }

      const data = await response.json();
      const newUser: User = {
        id: data.user.id,
        email: data.user.email,
        name: data.user.name,
        role: data.user.role,
        authMethod: "manual",
        avatar: data.user.avatar,
        createdAt: data.user.createdAt,
      };

      setUser(newUser);
      localStorage.setItem("kapehan.user", JSON.stringify(newUser));
      localStorage.setItem("kapehan.token", data.token);
    } catch (error) {
      console.error("Registration error:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithGoogle = async (googleUser: any, role: "customer" | "owner") => {
    try {
      setIsLoading(true);

      // TODO: Call backend endpoint POST /api/auth/google
      // Send Google credential to backend for verification
      const response = await fetch("/api/auth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idToken: googleUser.credential, // Google's JWT token
          role,
        }),
      });

      if (!response.ok) {
        throw new Error("Google login failed");
      }

      const data = await response.json();
      const newUser: User = {
        id: data.user.id,
        email: data.user.email,
        name: data.user.name,
        role: data.user.role,
        authMethod: "google",
        avatar: data.user.avatar,
        createdAt: data.user.createdAt,
      };

      setUser(newUser);
      localStorage.setItem("kapehan.user", JSON.stringify(newUser));
      localStorage.setItem("kapehan.token", data.token);
    } catch (error) {
      console.error("Google login error:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("kapehan.user");
    localStorage.removeItem("kapehan.token");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        loginWithGoogle,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
