import {
  doc,
  setDoc,
  deleteDoc,
  collection,
  getDocs,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { db, isFirebaseConfigured } from "@/lib/firebase";

export type PromoItem = {
  id?: string;
  title: string;
  subtitle: string;
  details?: string;
  active: boolean;
  audience?: string;
  redeemedCount?: number;
  createdAt?: string;
};

const defaultPromosByTenant: Record<string, PromoItem[]> = {
  kalidad: [
    {
      id: "kalidad-bogo",
      title: "Buy 1 Get 1 · Spanish Latte",
      subtitle: "Ends Sunday · 482 redeemed",
      details: "Valid on all 12oz and 16oz hot or iced Spanish Lattes at Kalidad Angeles.",
      active: true,
      redeemedCount: 482,
    },
    {
      id: "kalidad-student",
      title: "Student Hour · 20% off",
      subtitle: "Daily 2–5 PM · 312 redeemed",
      details: "Show valid student ID to claim 20% discount on all espresso bar drinks.",
      active: true,
      redeemedCount: 312,
    },
    {
      id: "kalidad-rainy",
      title: "Rainy Day Sagada Pour-Over · ₱99",
      subtitle: "Active on rain alerts in Angeles",
      details: "Single-origin Sagada pour-overs all afternoon during rainy days.",
      active: false,
      redeemedCount: 94,
    },
  ],
  here: [
    {
      id: "here-croffle-pair",
      title: "Croffle + Iced Americano · ₱250",
      subtitle: "All Day Combo · 395 redeemed",
      details: "Pair any specialty croffle with a 16oz iced Americano at Here Café Clark.",
      active: true,
      redeemedCount: 395,
    },
    {
      id: "here-study-refill",
      title: "Study Pass · ₱50 Refill",
      subtitle: "Daily · 268 redeemed",
      details: "Study 3+ hours and enjoy unlimited brewed refills for only ₱50.",
      active: true,
      redeemedCount: 268,
    },
    {
      id: "here-night-owl",
      title: "Night Owl Special · 15% off",
      subtitle: "Daily 8 PM–Midnight · 210 redeemed",
      details: "15% off all bakery items and cold brew drinks after 8 PM.",
      active: true,
      redeemedCount: 210,
    },
  ],
  amand: [
    {
      id: "amand-garden-bogo",
      title: "Buy 1 Get 1 · Ube Cloud Einspänner",
      subtitle: "Weekend Special · 430 redeemed",
      details: "Available in the garden courtyard all weekend for Kapéhan members.",
      active: true,
      redeemedCount: 430,
    },
    {
      id: "amand-cheesecake-combo",
      title: "Basque Cheesecake + Pour-Over · ₱299",
      subtitle: "Daily 1–6 PM · 285 redeemed",
      details: "Slice of house-made Basque burnt cheesecake paired with guest filter coffee.",
      active: true,
      redeemedCount: 285,
    },
    {
      id: "amand-beans",
      title: "Bean Club · 15% off Whole Beans",
      subtitle: "Active · 175 redeemed",
      details: "15% discount on all 250g retail single-origin coffee beans.",
      active: true,
      redeemedCount: 175,
    },
  ],
};

function getDefaultPromos(cafeId: string): PromoItem[] {
  return defaultPromosByTenant[cafeId] || defaultPromosByTenant.kalidad;
}

const PROMO_STORAGE_PREFIX = "kapehan.ownerPromos.";

export const promoService = {
  /**
   * Get promos for a café
   */
  async getPromos(cafeId: string): Promise<PromoItem[]> {
    const fallback = getDefaultPromos(cafeId);
    if (!isFirebaseConfigured()) {
      const saved = localStorage.getItem(`${PROMO_STORAGE_PREFIX}${cafeId}`);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          return Array.isArray(parsed) && parsed.length > 0 ? parsed : fallback;
        } catch {
          return fallback;
        }
      }
      return fallback;
    }

    try {
      const promoCol = collection(db, `cafes/${cafeId}/promos`);
      const snapshot = await getDocs(promoCol);

      if (!snapshot.empty) {
        return snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...(docSnap.data() as Omit<PromoItem, "id">),
        }));
      } else {
        // Seed default promos in Firestore
        for (const item of fallback) {
          await setDoc(doc(db, `cafes/${cafeId}/promos`, item.id || `promo-${Date.now()}`), {
            ...item,
            createdAt: serverTimestamp(),
          });
        }
        return fallback;
      }
    } catch (e) {
      console.warn("Firestore getPromos error:", e);
      return fallback;
    }
  },

  /**
   * Create new promo
   */
  async createPromo(cafeId: string, promo: Omit<PromoItem, "id">): Promise<PromoItem> {
    const newPromo: PromoItem = {
      ...promo,
      id: `promo-${Date.now()}`,
      active: promo.active !== undefined ? promo.active : true,
      redeemedCount: 0,
      createdAt: new Date().toISOString(),
    };

    const current = await this.getPromos(cafeId);
    const updated = [newPromo, ...current];
    localStorage.setItem(`${PROMO_STORAGE_PREFIX}${cafeId}`, JSON.stringify(updated));

    if (isFirebaseConfigured()) {
      try {
        await setDoc(doc(db, `cafes/${cafeId}/promos`, newPromo.id!), {
          ...newPromo,
          createdAt: serverTimestamp(),
        });
      } catch (e) {
        console.warn("Firestore createPromo error:", e);
      }
    }

    return newPromo;
  },

  /**
   * Update promo
   */
  async updatePromo(cafeId: string, promoId: string, data: Partial<PromoItem>): Promise<void> {
    const current = await this.getPromos(cafeId);
    const updated = current.map((item) => (item.id === promoId ? { ...item, ...data } : item));
    localStorage.setItem(`${PROMO_STORAGE_PREFIX}${cafeId}`, JSON.stringify(updated));

    if (isFirebaseConfigured()) {
      try {
        await setDoc(
          doc(db, `cafes/${cafeId}/promos`, promoId),
          {
            ...data,
            updatedAt: serverTimestamp(),
          },
          { merge: true },
        );
      } catch (e) {
        console.warn("Firestore updatePromo error:", e);
      }
    }
  },

  /**
   * Delete promo
   */
  async deletePromo(cafeId: string, promoId: string): Promise<void> {
    const current = await this.getPromos(cafeId);
    const updated = current.filter((item) => item.id !== promoId);
    localStorage.setItem(`${PROMO_STORAGE_PREFIX}${cafeId}`, JSON.stringify(updated));

    if (isFirebaseConfigured()) {
      try {
        await deleteDoc(doc(db, `cafes/${cafeId}/promos`, promoId));
      } catch (e) {
        console.warn("Firestore deletePromo error:", e);
      }
    }
  },

  /**
   * Real-time subscription to promos
   */
  subscribeToPromos(cafeId: string, callback: (promos: PromoItem[]) => void): () => void {
    if (!isFirebaseConfigured()) {
      callback(getDefaultPromos(cafeId));
      return () => {};
    }

    const promoCol = collection(db, `cafes/${cafeId}/promos`);
    return onSnapshot(
      promoCol,
      (snapshot) => {
        if (!snapshot.empty) {
          const items = snapshot.docs.map((docSnap) => ({
            id: docSnap.id,
            ...(docSnap.data() as Omit<PromoItem, "id">),
          }));
          callback(items);
        } else {
          callback(getDefaultPromos(cafeId));
        }
      },
      (err) => {
        console.warn("Promos subscription error:", err);
        callback(getDefaultPromos(cafeId));
      },
    );
  },
};
