import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  getDocs,
  onSnapshot,
  increment,
  serverTimestamp,
} from "firebase/firestore";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import {
  type Campaign,
  defaultCampaignsByTenant,
  loadCampaignsForTenant,
  saveCampaignsForTenant,
} from "@/lib/campaigns";

export type CustomerStampWallet = {
  customerId: string;
  cafeId: string;
  stamps: number;
  total: number;
  lastScannedAt?: string;
};

const STAMP_STORAGE_PREFIX = "kapehan.customerStamps.";

export const campaignService = {
  /**
   * Get all campaigns for a specific café
   */
  async getCampaigns(cafeId: string): Promise<Campaign[]> {
    const defaultList = defaultCampaignsByTenant[cafeId] ?? defaultCampaignsByTenant.luma;

    if (!isFirebaseConfigured()) {
      return loadCampaignsForTenant(cafeId);
    }

    try {
      const campaignsCol = collection(db, `cafes/${cafeId}/campaigns`);
      const snapshot = await getDocs(campaignsCol);

      if (!snapshot.empty) {
        return snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            name: data.name,
            reward: data.reward,
            scans: data.scans || 0,
            redeemed: data.redeemed || 0,
            color: data.color || "bg-primary",
          };
        });
      } else {
        // Seed default campaigns in Firestore
        for (const camp of defaultList) {
          await setDoc(doc(db, `cafes/${cafeId}/campaigns`, camp.id), {
            ...camp,
            createdAt: serverTimestamp(),
          });
        }
        return defaultList;
      }
    } catch (e) {
      console.warn("Could not fetch campaigns from Firestore:", e);
      return loadCampaignsForTenant(cafeId);
    }
  },

  /**
   * Save / Sync campaigns for a café
   */
  async saveCampaigns(cafeId: string, campaigns: Campaign[]): Promise<void> {
    saveCampaignsForTenant(cafeId, campaigns);

    if (isFirebaseConfigured()) {
      try {
        for (const camp of campaigns) {
          const campRef = doc(db, `cafes/${cafeId}/campaigns`, camp.id);
          await setDoc(
            campRef,
            {
              ...camp,
              updatedAt: serverTimestamp(),
            },
            { merge: true },
          );
        }
      } catch (e) {
        console.warn("Firestore saveCampaigns error:", e);
      }
    }
  },

  /**
   * Record a QR Stamp Scan
   * Increments campaign scans and gives customer a stamp
   */
  async recordStampScan(
    cafeId: string,
    campaignId: string,
    customerId: string = "guest-customer",
  ): Promise<{ nextStamps: number; isRewardReady: boolean }> {
    // 1. Update local state
    const saved = localStorage.getItem(`${STAMP_STORAGE_PREFIX}${cafeId}`);
    const currentStamps = saved ? parseInt(saved, 10) : 0;
    const nextStamps = Math.min(10, currentStamps + 1);
    localStorage.setItem(`${STAMP_STORAGE_PREFIX}${cafeId}`, String(nextStamps));

    // 2. Update owner local campaigns
    const localCampaigns = loadCampaignsForTenant(cafeId);
    const updated = localCampaigns.map((c) =>
      c.id === campaignId ? { ...c, scans: c.scans + 1 } : c,
    );
    saveCampaignsForTenant(cafeId, updated);

    // 3. Firestore update
    if (isFirebaseConfigured()) {
      try {
        // Increment scan count on campaign
        const campRef = doc(db, `cafes/${cafeId}/campaigns`, campaignId);
        await updateDoc(campRef, {
          scans: increment(1),
          updatedAt: serverTimestamp(),
        }).catch(async () => {
          // If doc doesn't exist yet, create with initial scan
          await setDoc(
            campRef,
            {
              id: campaignId,
              name: "Loyalty Campaign",
              reward: "Free Specialty Drink",
              scans: 1,
              redeemed: 0,
              color: "bg-primary",
              createdAt: serverTimestamp(),
            },
            { merge: true },
          );
        });

        // Record customer stamp wallet in Firestore
        const stampWalletRef = doc(db, "customer_stamps", `${customerId}_${cafeId}`);
        await setDoc(
          stampWalletRef,
          {
            customerId,
            cafeId,
            stamps: nextStamps,
            total: 10,
            lastScannedAt: serverTimestamp(),
          },
          { merge: true },
        );
      } catch (e) {
        console.warn("Firestore recordStampScan error:", e);
      }
    }

    return {
      nextStamps,
      isRewardReady: nextStamps >= 10,
    };
  },

  /**
   * Redeem a Campaign Reward
   * Resets customer stamps and increments campaign redemptions
   */
  async redeemReward(
    cafeId: string,
    campaignId: string,
    customerId: string = "guest-customer",
  ): Promise<void> {
    // 1. Reset local customer stamps
    localStorage.setItem(`${STAMP_STORAGE_PREFIX}${cafeId}`, "0");

    // 2. Increment local campaign redemptions
    const localCampaigns = loadCampaignsForTenant(cafeId);
    const updated = localCampaigns.map((c) =>
      c.id === campaignId ? { ...c, redeemed: c.redeemed + 1 } : c,
    );
    saveCampaignsForTenant(cafeId, updated);

    // 3. Firestore update
    if (isFirebaseConfigured()) {
      try {
        const campRef = doc(db, `cafes/${cafeId}/campaigns`, campaignId);
        await updateDoc(campRef, {
          redeemed: increment(1),
          updatedAt: serverTimestamp(),
        });

        const stampWalletRef = doc(db, "customer_stamps", `${customerId}_${cafeId}`);
        await setDoc(
          stampWalletRef,
          {
            stamps: 0,
            lastRedeemedAt: serverTimestamp(),
          },
          { merge: true },
        );
      } catch (e) {
        console.warn("Firestore redeemReward error:", e);
      }
    }
  },

  /**
   * Get Customer Stamps for a café
   */
  async getCustomerStamps(customerId: string, cafeId: string): Promise<number> {
    const saved = localStorage.getItem(`${STAMP_STORAGE_PREFIX}${cafeId}`);
    if (saved !== null) {
      return parseInt(saved, 10) || 0;
    }

    if (isFirebaseConfigured()) {
      try {
        const stampRef = doc(db, "customer_stamps", `${customerId}_${cafeId}`);
        const snap = await getDoc(stampRef);
        if (snap.exists()) {
          return snap.data().stamps || 0;
        }
      } catch (e) {
        console.warn("Firestore getCustomerStamps error:", e);
      }
    }

    return 0;
  },

  /**
   * Real-time subscription to a café's campaigns
   */
  subscribeToCampaigns(cafeId: string, callback: (campaigns: Campaign[]) => void): () => void {
    if (!isFirebaseConfigured()) {
      callback(loadCampaignsForTenant(cafeId));
      return () => {};
    }

    const campaignsCol = collection(db, `cafes/${cafeId}/campaigns`);
    return onSnapshot(
      campaignsCol,
      (snapshot) => {
        if (!snapshot.empty) {
          const list: Campaign[] = snapshot.docs.map((docSnap) => {
            const data = docSnap.data();
            return {
              id: docSnap.id,
              name: data.name,
              reward: data.reward,
              scans: data.scans || 0,
              redeemed: data.redeemed || 0,
              color: data.color || "bg-primary",
            };
          });
          callback(list);
        } else {
          callback(loadCampaignsForTenant(cafeId));
        }
      },
      (err) => {
        console.warn("Campaigns subscription error:", err);
        callback(loadCampaignsForTenant(cafeId));
      },
    );
  },
};
