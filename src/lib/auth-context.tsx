import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
  useCallback,
} from "react";
import {
  authService,
  type AppUser,
  type UserRole,
} from "@/services/auth.service";
import { toast } from "sonner";

export type { AppUser as User, UserRole };

type AuthCtx = {
  user: AppUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  role: UserRole | null;
  isOwner: boolean;
  isCustomer: boolean;
  login: (email: string, password: string) => Promise<AppUser>;
  register: (
    email: string,
    password: string,
    name: string,
    role: UserRole,
    cafeName?: string,
  ) => Promise<AppUser>;
  loginWithGoogle: (role?: UserRole) => Promise<AppUser>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateUserProfile: (data: Partial<AppUser>) => Promise<void>;
};

const AuthContext = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Subscribe to Firebase Auth state on mount
  useEffect(() => {
    let isMounted = true;

    const unsubscribe = authService.subscribeToAuthChanges((currentUser) => {
      if (isMounted) {
        setUser(currentUser);
        setIsLoading(false);
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<AppUser> => {
    try {
      setIsLoading(true);
      const appUser = await authService.signInWithEmail(email, password);
      setUser(appUser);
      toast.success(`Welcome back, ${appUser.name || "friend"}! ☕`);
      return appUser;
    } catch (error: any) {
      const message = error.message || "Failed to sign in. Please check your credentials.";
      toast.error(message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const register = useCallback(
    async (
      email: string,
      password: string,
      name: string,
      role: UserRole,
      cafeName?: string,
    ): Promise<AppUser> => {
      try {
        setIsLoading(true);
        const appUser = await authService.signUpWithEmail(email, password, name, role, cafeName);
        setUser(appUser);
        toast.success(
          role === "owner"
            ? `Welcome to Kapéhan Owner Console, ${appUser.name}! 🎉`
            : `Welcome to Kapéhan, ${appUser.name}! ☕`,
        );
        return appUser;
      } catch (error: any) {
        const message = error.message || "Registration failed. Please try again.";
        toast.error(message);
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const loginWithGoogle = useCallback(
    async (role: UserRole = "customer"): Promise<AppUser> => {
      try {
        setIsLoading(true);
        const appUser = await authService.signInWithGoogle(role);
        setUser(appUser);
        toast.success(`Signed in as ${appUser.name} via Google 🌟`);
        return appUser;
      } catch (error: any) {
        const message = error.message || "Google sign-in failed. Please try again.";
        toast.error(message);
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const logout = useCallback(async (): Promise<void> => {
    try {
      await authService.signOut();
      setUser(null);
      toast.info("You have signed out.");
    } catch (error: any) {
      toast.error("Error signing out.");
    }
  }, []);

  const resetPassword = useCallback(async (email: string): Promise<void> => {
    try {
      await authService.resetPassword(email);
      toast.success(`Password reset email sent to ${email}. Check your inbox!`);
    } catch (error: any) {
      toast.error(error.message || "Failed to send password reset email.");
      throw error;
    }
  }, []);

  const updateUserProfile = useCallback(
    async (data: Partial<AppUser>): Promise<void> => {
      if (!user) return;
      try {
        await authService.updateProfile(user.uid, data);
        setUser((prev) => (prev ? { ...prev, ...data } : null));
        toast.success("Profile updated successfully.");
      } catch (error: any) {
        toast.error("Failed to update profile.");
        throw error;
      }
    },
    [user],
  );

  const role = user?.role || null;
  const isOwner = role === "owner";
  const isCustomer = role === "customer";
  const isAuthenticated = Boolean(user);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated,
        role,
        isOwner,
        isCustomer,
        login,
        register,
        loginWithGoogle,
        logout,
        resetPassword,
        updateUserProfile,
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
