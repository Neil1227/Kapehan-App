export type Campaign = {
  id: string;
  name: string;
  reward: string;
  scans: number;
  redeemed: number;
  color: string;
};

export const defaultCampaignsByTenant: Record<string, Campaign[]> = {
  kalidad: [
    {
      id: "kalidad-buy-9",
      name: "Buy 9 Get 1 Free",
      reward: "Free Spanish Latte",
      scans: 482,
      redeemed: 89,
      color: "bg-primary",
    },
    {
      id: "kalidad-student",
      name: "Student Hour Stamp",
      reward: "20% off any iced brew",
      scans: 312,
      redeemed: 96,
      color: "bg-moss",
    },
    {
      id: "kalidad-croissant",
      name: "Pastry Pair Perk",
      reward: "Free Butter Croissant",
      scans: 194,
      redeemed: 45,
      color: "bg-clay",
    },
  ],
  here: [
    {
      id: "here-study-streak",
      name: "Clark Study Pass",
      reward: "Free Sea Salt Einspänner",
      scans: 395,
      redeemed: 72,
      color: "bg-primary",
    },
    {
      id: "here-croffle",
      name: "Croffle Club",
      reward: "Free Injeolmi Croffle",
      scans: 268,
      redeemed: 58,
      color: "bg-moss",
    },
    {
      id: "here-night-owl",
      name: "Late Night Refill",
      reward: "₱50 Americano refill",
      scans: 210,
      redeemed: 53,
      color: "bg-clay",
    },
  ],
  amand: [
    {
      id: "amand-garden-pass",
      name: "Garden Loyalty Passport",
      reward: "Free Ube Cloud Einspänner",
      scans: 430,
      redeemed: 94,
      color: "bg-primary",
    },
    {
      id: "amand-cheesecake",
      name: "Cheesecake Craver",
      reward: "Free Slice of Basque Cheesecake",
      scans: 285,
      redeemed: 67,
      color: "bg-moss",
    },
    {
      id: "amand-pourover",
      name: "Pour-over Friday",
      reward: "₱120 Single-Origin Brew",
      scans: 175,
      redeemed: 41,
      color: "bg-clay",
    },
  ],
};

export const campaignStorageKey = (tenantId: string) => `kapehan.ownerCampaigns.${tenantId}`;

export function loadCampaignsForTenant(tenantId: string) {
  const defaults = defaultCampaignsByTenant[tenantId] ?? defaultCampaignsByTenant.kalidad;
  if (typeof localStorage === "undefined") return defaults;

  const savedCampaigns = localStorage.getItem(campaignStorageKey(tenantId));
  if (!savedCampaigns) return defaults;

  try {
    const parsed = JSON.parse(savedCampaigns) as Campaign[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : defaults;
  } catch {
    return defaults;
  }
}

export function saveCampaignsForTenant(tenantId: string, campaigns: Campaign[]) {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(campaignStorageKey(tenantId), JSON.stringify(campaigns));
}
