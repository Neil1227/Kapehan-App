import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, type Auth } from "firebase/auth";
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  type Firestore,
} from "firebase/firestore";
import { getStorage, type FirebaseStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "",
};

export const isFirebaseConfigured = (): boolean => {
  return Boolean(
    firebaseConfig.apiKey &&
      firebaseConfig.apiKey !== "your_firebase_api_key_here" &&
      firebaseConfig.projectId &&
      firebaseConfig.projectId !== "your_project_id",
  );
};

let app: FirebaseApp;
let auth: Auth;
let db: Firestore;
let storage: FirebaseStorage;

try {
  if (getApps().length > 0) {
    app = getApp();
  } else {
    // If not configured, initialize with safe dummy keys so SDK doesn't throw immediate runtime crashes
    app = initializeApp(
      isFirebaseConfigured()
        ? firebaseConfig
        : {
            apiKey: "AIzaDummyDemoKey1234567890abcdefghij",
            authDomain: "demo-kapehan.firebaseapp.com",
            projectId: "demo-kapehan",
            storageBucket: "demo-kapehan.appspot.com",
            messagingSenderId: "123456789012",
            appId: "1:123456789012:web:abcdef123456",
          },
    );
  }

  auth = getAuth(app);

  // Initialize Firestore with multi-tab offline persistence for PWA capabilities
  try {
    db = initializeFirestore(app, {
      localCache: persistentLocalCache({
        tabManager: persistentMultipleTabManager(),
      }),
    });
  } catch {
    db = getFirestore(app);
  }

  storage = getStorage(app);
} catch (error) {
  console.warn("Firebase initialization warning (falling back to memory handles):", error);
  app = getApps().length > 0 ? getApp() : initializeApp({ apiKey: "demo", projectId: "demo" });
  auth = getAuth(app);
  db = getFirestore(app);
  storage = getStorage(app);
}

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

export { app, auth, db, storage };
