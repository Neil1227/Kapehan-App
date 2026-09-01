import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  getDocs,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage, isFirebaseConfigured } from "@/lib/firebase";
import { TENANTS, type Tenant, type TenantTheme } from "@/lib/tenants";

const CAFE_DATA_PREFIX = "kapehan.tenantData.";

export const cafeService = {
  /**
   * Get single café metadata by ID
   */
  async getCafe(cafeId: string): Promise<Tenant> {
    const defaultTenant = TENANTS.find((t) => t.id === cafeId) || TENANTS[0];

    if (!isFirebaseConfigured()) {
      const saved = localStorage.getItem(`${CAFE_DATA_PREFIX}${cafeId}`);
      if (saved) {
        try {
          return { ...defaultTenant, ...JSON.parse(saved) };
        } catch {
          return defaultTenant;
        }
      }
      return defaultTenant;
    }

    try {
      const cafeRef = doc(db, "cafes", cafeId);
      const snapshot = await getDoc(cafeRef);

      if (snapshot.exists()) {
        const data = snapshot.data();
        return {
          id: cafeId,
          name: data.name || defaultTenant.name,
          initial: data.initial || defaultTenant.initial,
          area: data.area || defaultTenant.area,
          location: data.location || defaultTenant.location,
          address: data.address || defaultTenant.address,
          logo: data.logo || defaultTenant.logo,
          theme: data.theme || defaultTenant.theme,
        };
      } else {
        // Seed default tenant in Firestore
        await setDoc(cafeRef, {
          ...defaultTenant,
          createdAt: serverTimestamp(),
        });
        return defaultTenant;
      }
    } catch (e) {
      console.warn("Could not fetch café from Firestore, using default:", e);
      return defaultTenant;
    }
  },

  /**
   * Get all partner cafés
   */
  async getAllCafes(): Promise<Tenant[]> {
    if (!isFirebaseConfigured()) {
      return TENANTS.map((t) => {
        const saved = localStorage.getItem(`${CAFE_DATA_PREFIX}${t.id}`);
        if (saved) {
          try {
            return { ...t, ...JSON.parse(saved) };
          } catch {
            return t;
          }
        }
        return t;
      });
    }

    try {
      const cafesCollection = collection(db, "cafes");
      const snapshot = await getDocs(cafesCollection);

      if (!snapshot.empty) {
        return snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          const defaultTenant = TENANTS.find((t) => t.id === docSnap.id) || TENANTS[0];
          return {
            id: docSnap.id,
            name: data.name || defaultTenant.name,
            initial: data.initial || defaultTenant.initial,
            area: data.area || defaultTenant.area,
            location: data.location || defaultTenant.location,
            address: data.address || defaultTenant.address,
            logo: data.logo || defaultTenant.logo,
            theme: data.theme || defaultTenant.theme,
          };
        });
      }
    } catch (e) {
      console.warn("Could not fetch all cafes from Firestore:", e);
    }

    return TENANTS;
  },

  /**
   * Update Café Profile / Metadata
   */
  async updateCafe(
    cafeId: string,
    data: Partial<Pick<Tenant, "name" | "area" | "location" | "address" | "logo">>,
  ): Promise<void> {
    // Local storage sync
    const saved = localStorage.getItem(`${CAFE_DATA_PREFIX}${cafeId}`);
    const current = saved ? JSON.parse(saved) : {};
    const updated = { ...current, ...data };
    localStorage.setItem(`${CAFE_DATA_PREFIX}${cafeId}`, JSON.stringify(updated));

    if (isFirebaseConfigured()) {
      try {
        const cafeRef = doc(db, "cafes", cafeId);
        await setDoc(
          cafeRef,
          {
            ...data,
            updatedAt: serverTimestamp(),
          },
          { merge: true },
        );
      } catch (e) {
        console.warn("Firestore updateCafe failed:", e);
      }
    }
  },

  /**
   * Update Café Storefront Theme
   */
  async updateCafeTheme(cafeId: string, theme: TenantTheme): Promise<void> {
    localStorage.setItem(`kapehan.theme.${cafeId}`, JSON.stringify(theme));

    if (isFirebaseConfigured()) {
      try {
        const cafeRef = doc(db, "cafes", cafeId);
        await setDoc(
          cafeRef,
          {
            theme,
            updatedAt: serverTimestamp(),
          },
          { merge: true },
        );
      } catch (e) {
        console.warn("Firestore updateCafeTheme failed:", e);
      }
    }
  },

  /**
   * Upload Café Logo / Image to Firebase Storage
   */
  async uploadCafeLogo(cafeId: string, file: File): Promise<string> {
    if (!isFirebaseConfigured()) {
      // Fallback: create base64 or object URL
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.readAsDataURL(file);
      });
    }

    try {
      const storageRef = ref(storage, `cafes/${cafeId}/logo_${Date.now()}_${file.name}`);
      const uploadResult = await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(uploadResult.ref);

      await this.updateCafe(cafeId, { logo: downloadURL });
      return downloadURL;
    } catch (e) {
      console.warn("Storage upload failed, falling back to data URL:", e);
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.readAsDataURL(file);
      });
    }
  },

  /**
   * Real-time subscription to café document
   */
  subscribeToCafe(cafeId: string, callback: (tenant: Tenant) => void): () => void {
    const defaultTenant = TENANTS.find((t) => t.id === cafeId) || TENANTS[0];

    if (!isFirebaseConfigured()) {
      callback(defaultTenant);
      return () => {};
    }

    const cafeRef = doc(db, "cafes", cafeId);
    return onSnapshot(
      cafeRef,
      (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          callback({
            id: cafeId,
            name: data.name || defaultTenant.name,
            initial: data.initial || defaultTenant.initial,
            area: data.area || defaultTenant.area,
            location: data.location || defaultTenant.location,
            address: data.address || defaultTenant.address,
            logo: data.logo || defaultTenant.logo,
            theme: data.theme || defaultTenant.theme,
          });
        } else {
          callback(defaultTenant);
        }
      },
      (error) => {
        console.warn(`Error subscribing to cafe ${cafeId}:`, error);
        callback(defaultTenant);
      },
    );
  },
};
