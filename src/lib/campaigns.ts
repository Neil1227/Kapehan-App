export type Campaign = {
  id: string;
  name: string;
  reward: string;
  scans: number;
  redeemed: number;
  color: string;
};

export const defaultCampaignsByTenant: Record<string, Campaign[]> = {
  luma: [
    {
      id: "luma-buy-9",
      name: "Buy 9 get 1",
      reward: "Free Spanish Latte",
      scans: 428,
      redeemed: 74,
      color: "bg-primary",
    },
    {
      id: "luma-student",
      name: "Student hour",
      reward: "20% off iced drinks",
      scans: 312,
      redeemed: 96,
      color: "bg-moss",
    },
    {
      id: "luma-rainy",
      name: "Rainy day ₱99",
      reward: "₱99 pour-over",
      scans: 184,
      redeemed: 42,
      color: "bg-clay",
    },
  ],
  quiet: [
    {
      id: "quiet-study",
      name: "Study streak",
      reward: "Free cold brew",
      scans: 268,
      redeemed: 58,
      color: "bg-primary",
    },
    {
      id: "quiet-late",
      name: "Late night refill",
      reward: "Half-price refill",
      scans: 196,
      redeemed: 51,
      color: "bg-moss",
    },
    {
      id: "quiet-pastry",
      name: "Pastry pair",
      reward: "Free cookie add-on",
      scans: 144,
      redeemed: 37,
      color: "bg-clay",
    },
  ],
  slowbrew: [
    {
      id: "slowbrew-beans",
      name: "Bean club",
      reward: "10% off retail beans",
      scans: 351,
      redeemed: 83,
      color: "bg-primary",
    },
    {
      id: "slowbrew-workshop",
      name: "Workshop pass",
      reward: "Free tasting slot",
      scans: 126,
      redeemed: 34,
      color: "bg-moss",
    },
    {
      id: "slowbrew-filter",
      name: "Filter Friday",
      reward: "₱120 hand brew",
      scans: 208,
      redeemed: 49,
      color: "bg-clay",
    },
  ],
};

export const campaignStorageKey = (tenantId: string) => `kapehan.ownerCampaigns.${tenantId}`;

export function loadCampaignsForTenant(tenantId: string) {
  const defaults = defaultCampaignsByTenant[tenantId] ?? defaultCampaignsByTenant.luma;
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
