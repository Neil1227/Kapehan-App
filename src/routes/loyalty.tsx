import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { TENANTS } from "@/lib/tenants";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { useAuth } from "@/lib/auth-context";
import { campaignService } from "@/services/campaign.service";
import { LiveQrScanner } from "@/components/LiveQrScanner";
import {
  defaultCampaignsByTenant,
  loadCampaignsForTenant,
  saveCampaignsForTenant,
  type Campaign,
} from "@/lib/campaigns";
import {
  QrCode,
  Gift,
  ChevronRight,
  Coffee,
  Sparkles,
  CheckCircle2,
  Scan,
  PartyPopper,
  X,
  ScanLine,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export const Route = createFileRoute("/loyalty")({
  head: () => ({ meta: [{ title: "Digital Loyalty Wallet · Kapéhan" }] }),
  component: () => (
    <ProtectedRoute requiredRole="customer">
      <Loyalty />
    </ProtectedRoute>
  ),
});

const cardColors = [
  "bg-primary text-primary-foreground",
  "bg-clay text-primary-foreground",
  "bg-moss text-primary-foreground",
];

type CustomerCard = {
  tenantId: string;
  cafe: string;
  campaign: Campaign;
  stamps: number;
  total: number;
  color: string;
};

const STAMP_STORAGE_PREFIX = "kapehan.customerStamps.";

function getSavedStamps(tenantId: string, initialDefault: number): number {
  if (typeof localStorage === "undefined") return initialDefault;
  const saved = localStorage.getItem(`${STAMP_STORAGE_PREFIX}${tenantId}`);
  if (saved !== null) {
    const parsed = parseInt(saved, 10);
    return isNaN(parsed) ? initialDefault : parsed;
  }
  return initialDefault;
}

function saveCustomerStamps(tenantId: string, stamps: number) {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(`${STAMP_STORAGE_PREFIX}${tenantId}`, String(stamps));
}

export function Loyalty() {
  const { user } = useAuth();
  const [campaignsByTenant, setCampaignsByTenant] = useState(defaultCampaignsByTenant);
  const [stampsState, setStampsState] = useState<Record<string, number>>({});
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scannerTab, setScannerTab] = useState<"camera" | "test">("camera");
  const [qrInput, setQrInput] = useState("");
  const [scanResult, setScanResult] = useState<{ success: boolean; message: string; cafe?: string } | null>(null);

  // Load campaigns & initialize stamps from storage and services
  useEffect(() => {
    const loadedCampaigns: Record<string, Campaign[]> = {};
    const loadedStamps: Record<string, number> = {};

    TENANTS.forEach((tenant, index) => {
      const cList = loadCampaignsForTenant(tenant.id);
      loadedCampaigns[tenant.id] = cList;
      const initialStamps = index === 0 ? 8 : (index * 3 + 2) % 10;
      loadedStamps[tenant.id] = getSavedStamps(tenant.id, initialStamps);
    });

    setCampaignsByTenant(loadedCampaigns);
    setStampsState(loadedStamps);
  }, []);

  const cards = useMemo<CustomerCard[]>(() => {
    return TENANTS.map((tenant, index) => {
      const campaigns = campaignsByTenant[tenant.id] ?? defaultCampaignsByTenant[tenant.id] ?? [];
      const campaign = campaigns[0];
      const stamps = stampsState[tenant.id] ?? 0;

      return {
        tenantId: tenant.id,
        cafe: tenant.name,
        campaign,
        stamps,
        total: 10,
        color: cardColors[index % cardColors.length],
      };
    }).filter((card): card is CustomerCard => Boolean(card.campaign));
  }, [campaignsByTenant, stampsState]);

  const readyReward = cards.find((card) => card.stamps >= 10) ?? cards.find((card) => card.stamps >= 8) ?? cards[0];

  const handleApplyScanPayload = async (payloadString: string) => {
    try {
      let tenantId = "luma";
      let rewardName = "Free Drink";
      let campaignId = "luma-buy-9";
      let parsed: any = null;

      try {
        parsed = JSON.parse(payloadString);
        if (parsed.tenantId) tenantId = parsed.tenantId;
        if (parsed.reward) rewardName = parsed.reward;
        if (parsed.campaignId) campaignId = parsed.campaignId;
      } catch {
        // Human string fallback
        if (payloadString.toLowerCase().includes("quiet")) {
          tenantId = "quiet";
          campaignId = "quiet-reward-1";
        } else if (payloadString.toLowerCase().includes("slowbrew")) {
          tenantId = "slowbrew";
          campaignId = "slowbrew-reward-1";
        } else {
          tenantId = "luma";
          campaignId = "luma-buy-9";
        }
      }

      const targetTenant = TENANTS.find((t) => t.id === tenantId) ?? TENANTS[0];

      // Record scan in Firestore and local state
      const { nextStamps } = await campaignService.recordStampScan(
        targetTenant.id,
        campaignId,
        user?.uid || "guest-customer",
      );

      setStampsState((prev) => ({ ...prev, [targetTenant.id]: nextStamps }));

      // Reload campaigns
      const updatedCampaigns = loadCampaignsForTenant(targetTenant.id);
      setCampaignsByTenant((prev) => ({ ...prev, [targetTenant.id]: updatedCampaigns }));

      setScanResult({
        success: true,
        cafe: targetTenant.name,
        message: nextStamps >= 10
          ? `🎉 Congratulations! Stamp 10/10 collected at ${targetTenant.name}! Your free reward is ready!`
          : `+1 Stamp added for ${targetTenant.name}! You now have ${nextStamps}/10 stamps.`,
      });
      setQrInput("");
    } catch (e) {
      setScanResult({
        success: false,
        message: "Invalid or unrecognized QR code payload.",
      });
    }
  };

  const handleRedeemReward = async (tenantId: string) => {
    const targetCard = cards.find((c) => c.tenantId === tenantId);
    const campaignId = targetCard?.campaign?.id || `${tenantId}-default`;

    await campaignService.redeemReward(
      tenantId,
      campaignId,
      user?.uid || "guest-customer",
    );

    setStampsState((prev) => ({ ...prev, [tenantId]: 0 }));

    const updatedCampaigns = loadCampaignsForTenant(tenantId);
    setCampaignsByTenant((prev) => ({ ...prev, [tenantId]: updatedCampaigns }));

    const tenantObj = TENANTS.find((t) => t.id === tenantId);
    setScanResult({
      success: true,
      cafe: tenantObj?.name,
      message: `✨ Reward successfully redeemed at ${tenantObj?.name ?? "Café"}! Enjoy your complimentary drink!`,
    });
  };

  return (
    <AppLayout>
      <div className="px-5 pt-6 flex items-center justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground">Your wallet</p>
          <h1 className="font-display text-3xl mt-1">Digital Loyalty</h1>
        </div>
        <button
          type="button"
          onClick={() => {
            setScanResult(null);
            setScannerOpen(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-2 text-xs font-medium text-primary-foreground shadow-lift"
        >
          <Scan className="h-3.5 w-3.5" /> Scan QR
        </button>
      </div>

      {/* QR scanner trigger hero card */}
      <section className="px-5 mt-6">
        <div className="rounded-3xl bg-card shadow-lift p-6 text-center">
          <div className="mx-auto h-40 w-40 rounded-3xl border-2 border-dashed border-primary/40 grid place-items-center relative bg-secondary/50">
            <QrCode className="h-16 w-16 text-primary" strokeWidth={1.5} />
            <span className="absolute top-2 left-2 h-4 w-4 border-t-2 border-l-2 border-primary rounded-tl-md" />
            <span className="absolute top-2 right-2 h-4 w-4 border-t-2 border-r-2 border-primary rounded-tr-md" />
            <span className="absolute bottom-2 left-2 h-4 w-4 border-b-2 border-l-2 border-primary rounded-bl-md" />
            <span className="absolute bottom-2 right-2 h-4 w-4 border-b-2 border-r-2 border-primary rounded-tr-md" />
          </div>
          <p className="font-display text-lg mt-4">Collect stamps at the counter</p>
          <p className="text-xs text-muted-foreground mt-1 max-w-xs mx-auto">
            Scan the counter QR sign generated at any partner café to earn stamps and free coffee.
          </p>
          <button
            type="button"
            onClick={() => {
              setScanResult(null);
              setScannerOpen(true);
            }}
            className="mt-4 inline-flex items-center gap-2 bg-primary text-primary-foreground rounded-full px-6 py-3 text-xs font-medium shadow-lift"
          >
            <ScanLine className="h-4 w-4" /> Open Scanner & Simulate Scan
          </button>
        </div>
      </section>

      {/* Progress / reward banner */}
      {readyReward && (
        <section className="px-5 mt-5">
          <div className="rounded-3xl p-5 bg-gradient-to-br from-accent/30 to-clay/20 border border-border">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-full bg-card grid place-items-center shadow-soft">
                <Gift className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-display text-base leading-tight truncate">
                  {readyReward.campaign?.reward ?? "Free Drink"}
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  at {readyReward.cafe} · {readyReward.stamps}/10 stamps collected
                </p>
              </div>
              {readyReward.stamps >= 10 ? (
                <button
                  type="button"
                  onClick={() => handleRedeemReward(readyReward.tenantId)}
                  className="rounded-full bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground shrink-0 shadow-sm"
                >
                  Redeem
                </button>
              ) : (
                <span className="text-xs font-medium text-primary shrink-0">
                  {10 - readyReward.stamps} left
                </span>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Stamp cards stack */}
      <section className="px-5 mt-6">
        <div className="flex items-end justify-between mb-3">
          <div>
            <h2 className="font-display text-xl">Your stamp cards</h2>
            <p className="text-xs text-muted-foreground">Digital loyalty across Pampanga</p>
          </div>
          <span className="text-xs text-muted-foreground">{cards.length} cafés</span>
        </div>

        <div className="space-y-4">
          {cards.map((c) => (
            <div
              key={`${c.tenantId}-${c.campaign?.id}`}
              className={`rounded-3xl p-5 shadow-lift relative overflow-hidden ${c.color}`}
            >
              <div className="absolute -right-8 -top-10 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
              <div className="flex items-center justify-between">
                <div className="min-w-0">
                  <p className="break-words text-[10px] uppercase tracking-[0.25em] opacity-75 font-semibold">
                    {c.campaign?.name ?? "Loyalty Card"}
                  </p>
                  <p className="font-display text-2xl mt-0.5 break-words">{c.cafe}</p>
                </div>
                <Coffee className="h-6 w-6 opacity-85" />
              </div>

              {/* 10 Stamp Bubbles Grid */}
              <div className="grid grid-cols-5 gap-2 mt-5">
                {Array.from({ length: 10 }).map((_, i) => {
                  const filled = i < c.stamps;
                  const isReward = i === 9;
                  return (
                    <div
                      key={i}
                      className={`aspect-square rounded-2xl border-2 grid place-items-center text-xs font-bold transition-all ${
                        filled
                          ? "bg-cream text-bean border-cream shadow-sm scale-[1.02]"
                          : isReward
                            ? "border-accent text-accent bg-accent/15"
                            : "border-white/20 text-white/40 bg-white/5"
                      }`}
                    >
                      {isReward ? "★ Free" : filled ? "✓" : i + 1}
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 flex items-center justify-between gap-3 text-xs opacity-90">
                <span className="font-semibold">{c.stamps}/{c.total} stamps</span>
                {c.stamps >= 10 ? (
                  <button
                    type="button"
                    onClick={() => handleRedeemReward(c.tenantId)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white text-foreground px-3 py-1 text-xs font-bold shadow-soft hover:bg-cream transition"
                  >
                    <PartyPopper className="h-3.5 w-3.5 text-primary" /> Claim Reward Now
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px]">
                    <Sparkles className="h-3 w-3" /> {10 - c.stamps} more cups for reward
                  </span>
                )}
              </div>

              <div className="mt-3 rounded-2xl bg-white/10 backdrop-blur-sm p-3 text-[11px] leading-relaxed">
                Reward: <strong>{c.campaign?.reward}</strong>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Real-time Scanner & Quick-Test Modal */}
      <Dialog open={scannerOpen} onOpenChange={setScannerOpen}>
        <DialogContent className="max-w-md p-4 sm:p-6">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">Scan Counter QR Code</DialogTitle>
            <DialogDescription>
              Point your camera at the acrylic counter stand sign to collect stamps.
            </DialogDescription>
          </DialogHeader>

          {/* Scanner Mode Tabs */}
          <div className="flex rounded-xl bg-secondary/80 p-1 my-2">
            <button
              type="button"
              onClick={() => setScannerTab("camera")}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                scannerTab === "camera"
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Scan className="h-3.5 w-3.5 inline mr-1 text-primary" /> Live Camera
            </button>
            <button
              type="button"
              onClick={() => setScannerTab("test")}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                scannerTab === "test"
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <QrCode className="h-3.5 w-3.5 inline mr-1 text-primary" /> Test Codes
            </button>
          </div>

          {/* Tab 1: Live Real-Time Camera Scanner */}
          {scannerTab === "camera" && (
            <div className="my-2">
              <LiveQrScanner
                onScanSuccess={(decodedText) => {
                  handleApplyScanPayload(decodedText);
                }}
              />
            </div>
          )}

          {/* Tab 2: Quick Test / Manual Paste */}
          {scannerTab === "test" && (
            <div className="space-y-3 my-2">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Simulate Partner Counter Signs
                </p>
                <div className="grid gap-1.5">
                  {TENANTS.map((tenant) => (
                    <button
                      key={tenant.id}
                      type="button"
                      onClick={() => {
                        handleApplyScanPayload(
                          JSON.stringify({
                            type: "stamp",
                            tenantId: tenant.id,
                            tenantName: tenant.name,
                            reward: "Free Specialty Drink",
                            v: 1,
                          })
                        );
                      }}
                      className="flex items-center justify-between rounded-2xl border border-border/80 bg-card p-2.5 text-left hover:border-primary active:scale-98 transition"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="grid h-8 w-8 place-items-center rounded-xl bg-primary/10 text-primary shrink-0">
                          <Coffee className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-foreground truncate">{tenant.name}</p>
                          <p className="text-[10px] text-muted-foreground truncate">{tenant.area} · Stand Code</p>
                        </div>
                      </div>
                      <span className="rounded-full bg-secondary px-2.5 py-1 text-[10px] font-bold text-primary shrink-0">
                        +1 Stamp
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom / Real QR Payload Input */}
              <div className="rounded-2xl border border-border/80 bg-secondary/40 p-3 space-y-1.5">
                <label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground block">
                  Paste Raw QR Data / JSON
                </label>
                <div className="flex gap-1.5">
                  <input
                    value={qrInput}
                    onChange={(e) => setQrInput(e.target.value)}
                    placeholder="Paste QR payload..."
                    className="flex-1 rounded-xl border border-border/80 bg-card px-2.5 py-1.5 text-xs outline-none focus:ring-2 focus:ring-primary/20"
                  />
                  <button
                    type="button"
                    onClick={() => handleApplyScanPayload(qrInput)}
                    disabled={!qrInput.trim()}
                    className="rounded-xl bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground disabled:opacity-50 active:scale-95 transition"
                  >
                    Scan
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Scan Feedback message */}
          {scanResult && (
            <div
              className={`rounded-2xl p-3.5 flex items-start gap-2.5 my-2 ${
                scanResult.success
                  ? "bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-800"
                  : "bg-red-50 text-red-900 dark:bg-red-950/50 dark:text-red-200 border border-red-300"
              }`}
            >
              {scanResult.success ? (
                <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <X className="h-4.5 w-4.5 text-red-600 shrink-0 mt-0.5" />
              )}
              <div className="text-xs leading-relaxed">
                <p className="font-bold">{scanResult.success ? "Stamp Collected!" : "Scan Failed"}</p>
                <p className="mt-0.5">{scanResult.message}</p>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setScannerOpen(false)}
            className="w-full mt-2 rounded-full border border-border py-2.5 text-xs font-semibold hover:bg-secondary transition"
          >
            Close Scanner
          </button>
        </DialogContent>
      </Dialog>

      <div className="h-6" />
    </AppLayout>
  );
}
