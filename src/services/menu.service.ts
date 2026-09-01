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

export type DrinkTemperature = "hot" | "cold";

export type MenuItem = {
  id?: string;
  name: string;
  price: string;
  category: string;
  sizes?: string[];
  temperatures?: DrinkTemperature[];
  available?: boolean;
  imageUrl?: string;
};

const defaultMenusByTenant: Record<string, MenuItem[]> = {
  kalidad: [
    {
      id: "kalidad-spanish-latte",
      name: "Spanish Latte",
      price: "₱145",
      category: "Signature",
      sizes: ["8oz", "12oz", "16oz"],
      temperatures: ["hot", "cold"],
      available: true,
    },
    {
      id: "kalidad-dirty-matcha",
      name: "Iced Dirty Matcha",
      price: "₱175",
      category: "Signature",
      sizes: ["16oz"],
      temperatures: ["cold"],
      available: true,
    },
    {
      id: "kalidad-white-cold-brew",
      name: "White Cold Brew",
      price: "₱150",
      category: "Cold Brew",
      sizes: ["12oz"],
      temperatures: ["cold"],
      available: true,
    },
    {
      id: "kalidad-flat-white",
      name: "Flat White",
      price: "₱135",
      category: "Espresso",
      sizes: ["8oz", "12oz"],
      temperatures: ["hot"],
      available: true,
    },
    {
      id: "kalidad-pourover-sagada",
      name: "Single-Origin Sagada",
      price: "₱160",
      category: "Filter Coffee",
      sizes: ["12oz"],
      temperatures: ["hot", "cold"],
      available: true,
    },
    {
      id: "kalidad-croissant",
      name: "French Butter Croissant",
      price: "₱120",
      category: "Pastries",
      sizes: ["Regular"],
      temperatures: ["hot"],
      available: true,
    },
    {
      id: "kalidad-pain-chocolat",
      name: "Pain au Chocolat",
      price: "₱135",
      category: "Pastries",
      sizes: ["Regular"],
      temperatures: ["hot"],
      available: true,
    },
  ],
  here: [
    {
      id: "here-sea-salt-latte",
      name: "Sea Salt Cream Latte",
      price: "₱165",
      category: "Signature",
      sizes: ["16oz"],
      temperatures: ["cold"],
      available: true,
    },
    {
      id: "here-einspanner",
      name: "Vienna Einspänner",
      price: "₱160",
      category: "Signature",
      sizes: ["12oz"],
      temperatures: ["cold"],
      available: true,
    },
    {
      id: "here-honey-butter-toast",
      name: "Honey Butter Toast",
      price: "₱185",
      category: "Korean Bakery",
      sizes: ["Thick Slice"],
      temperatures: ["hot"],
      available: true,
    },
    {
      id: "here-injeolmi-croffle",
      name: "Injeolmi Croffle with Vanilla Bean",
      price: "₱195",
      category: "Korean Bakery",
      sizes: ["2 pcs"],
      temperatures: ["hot"],
      available: true,
    },
    {
      id: "here-cold-drip",
      name: "Kyoto Style Cold Drip",
      price: "₱170",
      category: "Coffee",
      sizes: ["12oz"],
      temperatures: ["cold"],
      available: true,
    },
    {
      id: "here-iced-americano",
      name: "Iced Americano",
      price: "₱120",
      category: "Espresso",
      sizes: ["16oz", "20oz"],
      temperatures: ["cold"],
      available: true,
    },
  ],
  amand: [
    {
      id: "amand-ube-einspanner",
      name: "Ube Cloud Einspänner",
      price: "₱180",
      category: "Signature",
      sizes: ["12oz"],
      temperatures: ["cold"],
      available: true,
    },
    {
      id: "amand-pistachio-latte",
      name: "Pistachio Praline Latte",
      price: "₱175",
      category: "Signature",
      sizes: ["12oz", "16oz"],
      temperatures: ["hot", "cold"],
      available: true,
    },
    {
      id: "amand-cheesecake",
      name: "Basque Burnt Cheesecake",
      price: "₱195",
      category: "Artisanal Bakes",
      sizes: ["Slice"],
      temperatures: [],
      available: true,
    },
    {
      id: "amand-truffle-pasta",
      name: "Creamy Truffle Mushroom Pasta",
      price: "₱290",
      category: "Mains",
      sizes: ["Solo"],
      temperatures: ["hot"],
      available: true,
    },
    {
      id: "amand-ceremonial-matcha",
      name: "Ceremonial Uji Matcha Latte",
      price: "₱170",
      category: "Tea Bar",
      sizes: ["12oz", "16oz"],
      temperatures: ["hot", "cold"],
      available: true,
    },
    {
      id: "amand-gesha-brew",
      name: "Panama Gesha Pour-Over",
      price: "₱210",
      category: "Brew Bar",
      sizes: ["12oz"],
      temperatures: ["hot"],
      available: true,
    },
  ],
};

function getDefaultMenu(cafeId: string): MenuItem[] {
  return defaultMenusByTenant[cafeId] || defaultMenusByTenant.kalidad;
}

const MENU_STORAGE_PREFIX = "kapehan.ownerMenu.";

export const menuService = {
  /**
   * Get all menu items for a café
   */
  async getMenuItems(cafeId: string): Promise<MenuItem[]> {
    const fallback = getDefaultMenu(cafeId);
    if (!isFirebaseConfigured()) {
      const saved = localStorage.getItem(`${MENU_STORAGE_PREFIX}${cafeId}`);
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
      const menuCol = collection(db, `cafes/${cafeId}/menus`);
      const snapshot = await getDocs(menuCol);

      if (!snapshot.empty) {
        return snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...(docSnap.data() as Omit<MenuItem, "id">),
        }));
      } else {
        // Seed default menu in Firestore
        for (const item of fallback) {
          await setDoc(doc(db, `cafes/${cafeId}/menus`, item.id || `item-${Date.now()}`), {
            ...item,
            createdAt: serverTimestamp(),
          });
        }
        return fallback;
      }
    } catch (e) {
      console.warn("Firestore getMenuItems error:", e);
      return fallback;
    }
  },

  /**
   * Add new menu item
   */
  async addMenuItem(cafeId: string, item: Omit<MenuItem, "id">): Promise<MenuItem> {
    const newItem: MenuItem = {
      ...item,
      id: `item-${Date.now()}`,
      available: item.available !== undefined ? item.available : true,
    };

    const current = await this.getMenuItems(cafeId);
    const updated = [newItem, ...current];
    localStorage.setItem(`${MENU_STORAGE_PREFIX}${cafeId}`, JSON.stringify(updated));

    if (isFirebaseConfigured()) {
      try {
        await setDoc(doc(db, `cafes/${cafeId}/menus`, newItem.id!), {
          ...newItem,
          createdAt: serverTimestamp(),
        });
      } catch (e) {
        console.warn("Firestore addMenuItem error:", e);
      }
    }

    return newItem;
  },

  /**
   * Update existing menu item
   */
  async updateMenuItem(cafeId: string, itemId: string, data: Partial<MenuItem>): Promise<void> {
    const current = await this.getMenuItems(cafeId);
    const updated = current.map((item) => (item.id === itemId ? { ...item, ...data } : item));
    localStorage.setItem(`${MENU_STORAGE_PREFIX}${cafeId}`, JSON.stringify(updated));

    if (isFirebaseConfigured()) {
      try {
        await setDoc(
          doc(db, `cafes/${cafeId}/menus`, itemId),
          {
            ...data,
            updatedAt: serverTimestamp(),
          },
          { merge: true },
        );
      } catch (e) {
        console.warn("Firestore updateMenuItem error:", e);
      }
    }
  },

  /**
   * Delete menu item
   */
  async deleteMenuItem(cafeId: string, itemId: string): Promise<void> {
    const current = await this.getMenuItems(cafeId);
    const updated = current.filter((item) => item.id !== itemId);
    localStorage.setItem(`${MENU_STORAGE_PREFIX}${cafeId}`, JSON.stringify(updated));

    if (isFirebaseConfigured()) {
      try {
        await deleteDoc(doc(db, `cafes/${cafeId}/menus`, itemId));
      } catch (e) {
        console.warn("Firestore deleteMenuItem error:", e);
      }
    }
  },

  /**
   * Real-time subscription to menu items
   */
  subscribeToMenuItems(cafeId: string, callback: (items: MenuItem[]) => void): () => void {
    if (!isFirebaseConfigured()) {
      callback(getDefaultMenu(cafeId));
      return () => {};
    }

    const menuCol = collection(db, `cafes/${cafeId}/menus`);
    return onSnapshot(
      menuCol,
      (snapshot) => {
        if (!snapshot.empty) {
          const items = snapshot.docs.map((docSnap) => ({
            id: docSnap.id,
            ...(docSnap.data() as Omit<MenuItem, "id">),
          }));
          callback(items);
        } else {
          callback(getDefaultMenu(cafeId));
        }
      },
      (err) => {
        console.warn("Menu subscription error:", err);
        callback(getDefaultMenu(cafeId));
      },
    );
  },
};
