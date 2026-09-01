import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  onAuthStateChanged,
  type User as FirebaseUser,
} from "firebase/auth";
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";
import { auth, db, googleProvider, isFirebaseConfigured } from "@/lib/firebase";

export type UserRole = "customer" | "owner";

export type AppUser = {
  id: string;
  uid: string;
  email: string;
  name: string;
  displayName: string;
  role: UserRole;
  authMethod: "google" | "manual";
  avatar?: string;
  photoURL?: string;
  cafeName?: string;
  tenantId?: string;
  createdAt: string;
};

const USER_STORAGE_KEY = "kapehan.user";
const TOKEN_STORAGE_KEY = "kapehan.token";

function formatFirebaseAuthError(error: any): Error {
  const code = error?.code || "";
  const msg = error?.message || "";

  if (
    code === "auth/api-key-not-valid" ||
    code === "auth/invalid-api-key" ||
    msg.includes("api-key-not-valid")
  ) {
    return new Error(
      "Firebase API Key error: Make sure Authentication is enabled in Firebase Console (Build > Authentication > Get started > Sign-in method > Enable Email/Password). Also verify that the Identity Toolkit API is enabled.",
    );
  }
  if (code === "auth/operation-not-allowed") {
    return new Error(
      "Sign-in method is disabled. Go to Firebase Console > Authentication > Sign-in method and enable Email/Password and Google.",
    );
  }
  if (code === "auth/email-already-in-use") {
    return new Error("This email is already registered. Please sign in instead.");
  }
  if (
    code === "auth/invalid-credential" ||
    code === "auth/wrong-password" ||
    code === "auth/user-not-found"
  ) {
    return new Error("Invalid email or password. Please double check and try again.");
  }
  if (code === "auth/weak-password") {
    return new Error("Password is too weak. Please use at least 6 characters.");
  }
  if (code === "auth/popup-closed-by-user") {
    return new Error("Google sign-in popup was closed before completing.");
  }
  if (code === "auth/network-request-failed") {
    return new Error("Network error. Please check your internet connection.");
  }

  return error instanceof Error ? error : new Error(msg || "Authentication error occurred.");
}

export const authService = {
  /**
   * Register with Email & Password
   */
  async signUpWithEmail(
    email: string,
    password: string,
    name: string,
    role: UserRole,
    cafeName?: string,
  ): Promise<AppUser> {
    if (!email || !password || !name) {
      throw new Error("Please fill in all required fields.");
    }
    if (password.length < 6) {
      throw new Error("Password must be at least 6 characters long.");
    }

    if (!isFirebaseConfigured()) {
      // Offline fallback mode
      const mockUser: AppUser = {
        id: `mock-user-${Date.now()}`,
        uid: `mock-user-${Date.now()}`,
        email: email.trim().toLowerCase(),
        name: name.trim(),
        displayName: name.trim(),
        role,
        authMethod: "manual",
        cafeName: role === "owner" ? (cafeName?.trim() || "My Café") : undefined,
        tenantId: role === "owner" ? "luma" : undefined,
        createdAt: new Date().toISOString(),
      };
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(mockUser));
      localStorage.setItem(TOKEN_STORAGE_KEY, "dev-mock-token");
      return mockUser;
    }

    try {
      // Firebase Auth flow
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      const fbUser = cred.user;

      await updateProfile(fbUser, { displayName: name });

      const tenantId =
        role === "owner"
          ? cafeName
            ? cafeName.toLowerCase().replace(/[^a-z0-9]/g, "-")
            : "luma"
          : undefined;

      const userProfile: AppUser = {
        id: fbUser.uid,
        uid: fbUser.uid,
        email: fbUser.email || email,
        name: name.trim(),
        displayName: name.trim(),
        role,
        authMethod: "manual",
        avatar: fbUser.photoURL || undefined,
        photoURL: fbUser.photoURL || undefined,
        cafeName: role === "owner" ? (cafeName?.trim() || "My Café") : undefined,
        tenantId,
        createdAt: new Date().toISOString(),
      };

      // Save user profile in Firestore
      try {
        await setDoc(doc(db, "users", fbUser.uid), {
          ...userProfile,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (e) {
        console.warn("Could not write user to Firestore (using auth state):", e);
      }

      const token = await fbUser.getIdToken();
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userProfile));
      localStorage.setItem(TOKEN_STORAGE_KEY, token);

      return userProfile;
    } catch (err: any) {
      throw formatFirebaseAuthError(err);
    }
  },

  /**
   * Sign In with Email & Password
   */
  async signInWithEmail(email: string, password: string): Promise<AppUser> {
    if (!email || !password) {
      throw new Error("Please provide both email and password.");
    }

    if (!isFirebaseConfigured()) {
      // Offline fallback mode
      const saved = localStorage.getItem(USER_STORAGE_KEY);
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          // fallback to generic
        }
      }
      const isOwnerLogin = email.includes("owner") || email.includes("cafe");
      const mockUser: AppUser = {
        id: "mock-user-1",
        uid: "mock-user-1",
        email: email.trim().toLowerCase(),
        name: email.split("@")[0] || "User",
        displayName: email.split("@")[0] || "User",
        role: isOwnerLogin ? "owner" : "customer",
        authMethod: "manual",
        tenantId: isOwnerLogin ? "luma" : undefined,
        createdAt: new Date().toISOString(),
      };
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(mockUser));
      localStorage.setItem(TOKEN_STORAGE_KEY, "dev-mock-token");
      return mockUser;
    }

    try {
      // Firebase Sign In
      const cred = await signInWithEmailAndPassword(auth, email, password);
      const fbUser = cred.user;

      // Fetch user role from Firestore
      let role: UserRole = "customer";
      let tenantId: string | undefined = undefined;
      let cafeName: string | undefined = undefined;

      try {
        const userDoc = await getDoc(doc(db, "users", fbUser.uid));
        if (userDoc.exists()) {
          const data = userDoc.data();
          role = data.role || "customer";
          tenantId = data.tenantId;
          cafeName = data.cafeName;
        }
      } catch (e) {
        console.warn("Firestore fetch error during login:", e);
      }

      const appUser: AppUser = {
        id: fbUser.uid,
        uid: fbUser.uid,
        email: fbUser.email || email,
        name: fbUser.displayName || email.split("@")[0] || "User",
        displayName: fbUser.displayName || email.split("@")[0] || "User",
        role,
        authMethod: "manual",
        avatar: fbUser.photoURL || undefined,
        photoURL: fbUser.photoURL || undefined,
        cafeName,
        tenantId,
        createdAt: new Date().toISOString(),
      };

      const token = await fbUser.getIdToken();
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(appUser));
      localStorage.setItem(TOKEN_STORAGE_KEY, token);

      return appUser;
    } catch (err: any) {
      throw formatFirebaseAuthError(err);
    }
  },

  /**
   * Google OAuth Login / Registration
   */
  async signInWithGoogle(intendedRole: UserRole = "customer"): Promise<AppUser> {
    if (!isFirebaseConfigured()) {
      const mockUser: AppUser = {
        id: `google-mock-${Date.now()}`,
        uid: `google-mock-${Date.now()}`,
        email: "googleuser@gmail.com",
        name: "Google Coffee Lover",
        displayName: "Google Coffee Lover",
        role: intendedRole,
        authMethod: "google",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop",
        tenantId: intendedRole === "owner" ? "luma" : undefined,
        createdAt: new Date().toISOString(),
      };
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(mockUser));
      localStorage.setItem(TOKEN_STORAGE_KEY, "google-mock-token");
      return mockUser;
    }

    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const fbUser = cred.user;

      // Check if user already has a profile in Firestore
      let role = intendedRole;
      let tenantId: string | undefined = undefined;
      let cafeName: string | undefined = undefined;

      try {
        const userRef = doc(db, "users", fbUser.uid);
        const userDoc = await getDoc(userRef);

        if (userDoc.exists()) {
          const existingData = userDoc.data();
          role = existingData.role || intendedRole;
          tenantId = existingData.tenantId;
          cafeName = existingData.cafeName;
        } else {
          // Create new user profile in Firestore
          await setDoc(userRef, {
            uid: fbUser.uid,
            email: fbUser.email,
            displayName: fbUser.displayName || "Google User",
            name: fbUser.displayName || "Google User",
            role: intendedRole,
            authMethod: "google",
            photoURL: fbUser.photoURL,
            tenantId: intendedRole === "owner" ? "luma" : undefined,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (e) {
        console.warn("Firestore error in Google sign-in:", e);
      }

      const appUser: AppUser = {
        id: fbUser.uid,
        uid: fbUser.uid,
        email: fbUser.email || "",
        name: fbUser.displayName || "Google User",
        displayName: fbUser.displayName || "Google User",
        role,
        authMethod: "google",
        avatar: fbUser.photoURL || undefined,
        photoURL: fbUser.photoURL || undefined,
        cafeName,
        tenantId: role === "owner" ? (tenantId || "luma") : undefined,
        createdAt: new Date().toISOString(),
      };

      const token = await fbUser.getIdToken();
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(appUser));
      localStorage.setItem(TOKEN_STORAGE_KEY, token);

      return appUser;
    } catch (err: any) {
      throw formatFirebaseAuthError(err);
    }
  },

  /**
   * Send Password Reset Email
   */
  async resetPassword(email: string): Promise<void> {
    if (!email) throw new Error("Please enter your email address.");
    if (isFirebaseConfigured()) {
      try {
        await sendPasswordResetEmail(auth, email);
      } catch (err: any) {
        throw formatFirebaseAuthError(err);
      }
    }
  },

  /**
   * Sign Out
   */
  async signOut(): Promise<void> {
    try {
      if (isFirebaseConfigured()) {
        await signOut(auth);
      }
    } catch (e) {
      console.warn("Firebase sign-out error:", e);
    } finally {
      localStorage.removeItem(USER_STORAGE_KEY);
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  },

  /**
   * Listen to Firebase Auth state changes
   */
  subscribeToAuthChanges(callback: (user: AppUser | null) => void): () => void {
    if (!isFirebaseConfigured()) {
      const saved = localStorage.getItem(USER_STORAGE_KEY);
      if (saved) {
        try {
          callback(JSON.parse(saved));
        } catch {
          callback(null);
        }
      } else {
        callback(null);
      }
      return () => {};
    }

    return onAuthStateChanged(auth, async (fbUser: FirebaseUser | null) => {
      if (!fbUser) {
        callback(null);
        return;
      }

      try {
        const userDoc = await getDoc(doc(db, "users", fbUser.uid));
        const data = userDoc.exists() ? userDoc.data() : null;

        const role: UserRole = (data?.role as UserRole) || "customer";
        const appUser: AppUser = {
          id: fbUser.uid,
          uid: fbUser.uid,
          email: fbUser.email || "",
          name: data?.name || fbUser.displayName || "User",
          displayName: data?.displayName || fbUser.displayName || "User",
          role,
          authMethod: fbUser.providerData.some((p) => p.providerId === "google.com")
            ? "google"
            : "manual",
          avatar: data?.photoURL || fbUser.photoURL || undefined,
          photoURL: data?.photoURL || fbUser.photoURL || undefined,
          cafeName: data?.cafeName,
          tenantId: data?.tenantId || (role === "owner" ? "luma" : undefined),
          createdAt: data?.createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
        };

        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(appUser));
        callback(appUser);
      } catch (err) {
        console.warn("Failed to fetch user document:", err);
        // Fallback with auth info
        const fallbackUser: AppUser = {
          id: fbUser.uid,
          uid: fbUser.uid,
          email: fbUser.email || "",
          name: fbUser.displayName || "User",
          displayName: fbUser.displayName || "User",
          role: "customer",
          authMethod: "manual",
          createdAt: new Date().toISOString(),
        };
        callback(fallbackUser);
      }
    });
  },

  /**
   * Update Profile in Firestore
   */
  async updateProfile(uid: string, data: Partial<AppUser>): Promise<void> {
    if (isFirebaseConfigured()) {
      const userRef = doc(db, "users", uid);
      await updateDoc(userRef, {
        ...data,
        updatedAt: serverTimestamp(),
      });
    }

    const saved = localStorage.getItem(USER_STORAGE_KEY);
    if (saved) {
      try {
        const current = JSON.parse(saved);
        const updated = { ...current, ...data };
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
    }
  },
};
