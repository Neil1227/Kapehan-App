import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { QRCodeSVG, QRCodeCanvas } from "qrcode.react";
import { AppLayout } from "@/components/AppLayout";
import { TenantHeader } from "@/components/TenantHeader";
import { useTheme } from "@/components/ThemeProvider";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { campaignService } from "@/services/campaign.service";
import {
  type Campaign,
  defaultCampaignsByTenant,
} from "@/lib/campaigns";
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Coffee,
  Copy,
  Download,
  Gift,
  Layers,
  Palette,
  Plus,
  Printer,
  QrCode,
  RefreshCw,
  Save,
  ScanLine,
  Sliders,
  Sparkles,
  TicketPercent,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export const Route = createFileRoute("/owner/loyalty")({
  head: () => ({ meta: [{ title: "QR Generator & Loyalty · Kapéhan Owner" }] }),
  component: () => (
    <ProtectedRoute requiredRole="owner">
      <OwnerLoyaltyPage />
    </ProtectedRoute>
  ),
});

type CampaignForm = {
  name: string;
  reward: string;
};

type QrMode = "stamp" | "promo" | "menu" | "custom";

const scanBars = [34, 46, 39, 58, 71, 86, 64];
const days = ["M", "T", "W", "T", "F", "S", "S"];

const colorPresets = [
  { label: "Theme", value: "theme" },
  { label: "Espresso", value: "#2C1810" },
  { label: "Midnight", value: "#0F172A" },
  { label: "Matcha", value: "#2D3E2F" },
  { label: "Clay", value: "#964B28" },
];

export function OwnerLoyaltyPage() {
  const { tenant, theme } = useTheme();
  const [campaignsByTenant, setCampaignsByTenant] = useState(defaultCampaignsByTenant);
  const campaigns = campaignsByTenant[tenant.id] ?? defaultCampaignsByTenant.luma;
  const [campaignId, setCampaignId] = useState(campaigns[0]?.id ?? "luma-buy-9");
  const [campaignForm, setCampaignForm] = useState<CampaignForm>({
    name: campaigns[0]?.name ?? "Buy 9 get 1",
    reward: campaigns[0]?.reward ?? "Free Spanish Latte",
  });

  const [qrMode, setQrMode] = useState<QrMode>("stamp");
  const [customText, setCustomText] = useState("");
  const [selectedColor, setSelectedColor] = useState<string>("theme");
  const [bgMode, setBgMode] = useState<"white" | "cream" | "transparent">("white");
  const [includeCenterIcon, setIncludeCenterIcon] = useState(true);
  const [codeVersion, setCodeVersion] = useState(1);
  const [copied, setCopied] = useState(false);
  const [printModalOpen, setPrintModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"config" | "style">("config");

  const canvasRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<HTMLDivElement>(null);

  const activeCampaign = campaigns.find((item) => item.id === campaignId) ?? campaigns[0] ?? {
    id: "default",
    name: "Default Stamp Card",
    reward: "Free Drink",
    scans: 0,
    redeemed: 0,
    color: "bg-primary",
  };

  // Subscribe to real-time Firestore campaigns for active café
  useEffect(() => {
    const unsubscribe = campaignService.subscribeToCampaigns(tenant.id, (loaded) => {
      setCampaignsByTenant((current) => ({
        ...current,
        [tenant.id]: loaded,
      }));
    });
    return () => unsubscribe();
  }, [tenant.id]);

  useEffect(() => {
    const nextCampaign = campaigns[0];
    if (!nextCampaign) return;
    setCampaignId(nextCampaign.id);
    setCampaignForm({ name: nextCampaign.name, reward: nextCampaign.reward });
  }, [tenant.id]);

  useEffect(() => {
    if (activeCampaign) {
      setCampaignForm({ name: activeCampaign.name, reward: activeCampaign.reward });
    }
  }, [activeCampaign.id, activeCampaign.name, activeCampaign.reward]);

  const saveCampaigns = (nextCampaigns: Campaign[]) => {
    setCampaignsByTenant((current) => ({ ...current, [tenant.id]: nextCampaigns }));
    campaignService.saveCampaigns(tenant.id, nextCampaigns);
  };

  const handleSaveCampaign = () => {
    if (!campaignForm.name.trim() || !campaignForm.reward.trim()) return;

    const nextCampaigns = campaigns.map((item) =>
      item.id === activeCampaign.id
        ? {
            ...item,
            name: campaignForm.name.trim(),
            reward: campaignForm.reward.trim(),
          }
        : item,
    );
    saveCampaigns(nextCampaigns);
  };

  const handleAddCampaign = () => {
    const nextNumber = campaigns.length + 1;
    const nextCampaign: Campaign = {
      id: `${tenant.id}-campaign-${Date.now()}`,
      name: `Special reward ${nextNumber}`,
      reward: "Free Specialty Drink",
      scans: 0,
      redeemed: 0,
      color: ["bg-primary", "bg-moss", "bg-clay"][nextNumber % 3],
    };
    saveCampaigns([...campaigns, nextCampaign]);
    setCampaignId(nextCampaign.id);
  };

  // QR Code Payload calculation
  const qrPayload = useMemo(() => {
    const origin = typeof window !== "undefined" ? window.location.origin : "https://kapehan.app";

    if (qrMode === "stamp") {
      return JSON.stringify({
        type: "stamp",
        tenantId: tenant.id,
        tenantName: tenant.name,
        campaignId: activeCampaign.id,
        campaignName: activeCampaign.name,
        reward: activeCampaign.reward,
        v: codeVersion,
        ts: Date.now(),
      });
    }

    if (qrMode === "promo") {
      return JSON.stringify({
        type: "promo",
        tenantId: tenant.id,
        tenantName: tenant.name,
        promo: activeCampaign.reward,
        code: `${tenant.id.toUpperCase()}-PROMO-${codeVersion}`,
      });
    }

    if (qrMode === "menu") {
      return `${origin}/cafe?tenant=${tenant.id}`;
    }

    return customText.trim() || `${origin}/cafe?tenant=${tenant.id}`;
  }, [qrMode, tenant.id, tenant.name, activeCampaign, codeVersion, customText]);

  // Display human label
  const qrHumanLabel = useMemo(() => {
    if (qrMode === "stamp") {
      return `${tenant.name} · ${activeCampaign.name}`;
    }
    if (qrMode === "promo") {
      return `${tenant.name} · Promo Voucher`;
    }
    if (qrMode === "menu") {
      return `${tenant.name} Digital Storefront`;
    }
    return customText ? `Custom: ${customText.slice(0, 20)}...` : "Custom QR Code";
  }, [qrMode, tenant.name, activeCampaign.name, customText]);

  const fgColor = selectedColor === "theme" ? (theme.primary || "#7A4B29") : selectedColor;
  const bgColor = bgMode === "white" ? "#FFFFFF" : bgMode === "cream" ? "#FAF7F2" : "transparent";

  const handleCopyCode = () => {
    navigator.clipboard.writeText(qrPayload);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadPng = () => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current.querySelector("canvas");
    if (!canvas) return;

    const link = document.createElement("a");
    link.download = `${tenant.id}-counter-qr-${qrMode}-v${codeVersion}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const handleDownloadSvg = () => {
    if (!svgRef.current) return;
    const svg = svgRef.current.querySelector("svg");
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const svgBlob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
    const svgUrl = URL.createObjectURL(svgBlob);
    const downloadLink = document.createElement("a");
    downloadLink.href = svgUrl;
    downloadLink.download = `${tenant.id}-counter-qr-${qrMode}-v${codeVersion}.svg`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  };

  const totalScans = campaigns.reduce((total, item) => total + item.scans, 0);
  const totalRedeemed = campaigns.reduce((total, item) => total + item.redeemed, 0);
  const rewardCount = Math.max(0, Math.round(totalRedeemed * 0.35));

  return (
    <AppLayout variant="owner">
      <TenantHeader subtitle="QR Studio & Loyalty" />

      {/* Header Banner */}
      <section className="mt-3 px-4 sm:px-5">
        <div className="overflow-hidden rounded-3xl bg-primary text-primary-foreground shadow-lift">
          <div className="relative p-4 sm:p-5">
            <div className="absolute right-0 top-0 h-28 w-28 rounded-bl-full bg-accent/25" />
            <div className="relative flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-black/20 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.2em]">
                  <Sparkles className="h-3 w-3 text-amber-300" /> Counter QR Studio
                </div>
                <h1 className="mt-1.5 font-display text-xl sm:text-2xl leading-tight">
                  Generate QR Rewards
                </h1>
                <p className="mt-1 text-[11px] sm:text-xs leading-relaxed opacity-85">
                  Print scannable acrylic signs for your counter to issue stamps & promos.
                </p>
              </div>
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-white/15 backdrop-blur">
                <QrCode className="h-5 w-5" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mode Selector Tabs */}
      <section className="mt-3 px-4 sm:px-5">
        <div className="grid grid-cols-4 gap-1 rounded-2xl bg-secondary/80 p-1">
          {[
            { id: "stamp" as const, label: "Loyalty", icon: ScanLine },
            { id: "promo" as const, label: "Promo", icon: TicketPercent },
            { id: "menu" as const, label: "Menu", icon: Coffee },
            { id: "custom" as const, label: "Custom", icon: Layers },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setQrMode(id)}
              className={`flex flex-col items-center justify-center gap-1 rounded-xl py-2 px-1 text-[10px] sm:text-[11px] font-medium transition-all active:scale-95 ${
                qrMode === id
                  ? "bg-card text-foreground shadow-soft"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span className="truncate max-w-full">{label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Main Generator Studio Section */}
      <section className="mt-3 px-4 sm:px-5">
        <div className="rounded-3xl bg-card p-4 sm:p-5 shadow-soft border border-border/60">
          <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-3">
            <div className="min-w-0 flex-1">
              <p className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                Live QR Preview
              </p>
              <h2 className="font-display text-lg truncate mt-0.5">{qrHumanLabel}</h2>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 px-2.5 py-1 text-[10px] font-semibold">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" /> Scannable
            </span>
          </div>

          {/* QR Code Display Card */}
          <div className="mt-4 flex flex-col items-center">
            <div
              className="relative flex flex-col items-center justify-center rounded-3xl border-2 border-border/80 p-4 sm:p-5 shadow-soft transition-colors w-full max-w-[240px]"
              style={{ backgroundColor: bgMode === "cream" ? "#FAF7F2" : bgMode === "white" ? "#FFFFFF" : "var(--card)" }}
            >
              {/* SVG for live display */}
              <div ref={svgRef} className="grid place-items-center w-full aspect-square">
                <QRCodeSVG
                  value={qrPayload}
                  size={160}
                  level="H"
                  fgColor={fgColor}
                  bgColor={bgMode === "transparent" ? "transparent" : bgColor}
                  includeMargin={false}
                  imageSettings={
                    includeCenterIcon
                      ? {
                          src: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='%237A4B29' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M17 8h1a4 4 0 1 1 0 8h-1'/><path d='M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z'/><line x1='6' x2='6' y1='2' y2='4'/><line x1='10' x2='10' y1='2' y2='4'/><line x1='14' x2='14' y1='2' y2='4'/></svg>",
                          height: 28,
                          width: 28,
                          excavate: true,
                        }
                      : undefined
                  }
                />
              </div>

              {/* Hidden canvas for high-res PNG export */}
              <div ref={canvasRef} className="hidden">
                <QRCodeCanvas
                  value={qrPayload}
                  size={1024}
                  level="H"
                  fgColor={fgColor}
                  bgColor={bgMode === "transparent" ? "transparent" : bgColor}
                  includeMargin={true}
                />
              </div>

              <div className="mt-3 text-center w-full">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-foreground truncate">
                  {tenant.name}
                </p>
                <p className="text-[9px] text-muted-foreground mt-0.5 truncate">
                  {tenant.area} · Counter Sign
                </p>
              </div>
            </div>

            {/* Quick Actions Row */}
            <div className="mt-3 flex w-full max-w-[240px] gap-2">
              <button
                type="button"
                onClick={handleCopyCode}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-border/80 bg-secondary/80 py-2 text-xs font-medium active:scale-95 transition hover:bg-secondary"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" /> Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" /> Copy Data
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setCodeVersion((v) => v + 1)}
                className="inline-flex items-center justify-center rounded-xl border border-border/80 bg-secondary/80 px-3 py-2 text-xs font-medium active:scale-95 transition hover:bg-secondary"
                title="Regenerate code version"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Sub-tab Switcher for Settings */}
          <div className="mt-4 flex rounded-xl bg-secondary/60 p-1">
            <button
              type="button"
              onClick={() => setActiveTab("config")}
              className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-all ${
                activeTab === "config" ? "bg-card text-foreground shadow-sm font-semibold" : "text-muted-foreground"
              }`}
            >
              <Sliders className="h-3.5 w-3.5 inline mr-1" />
              {qrMode === "stamp" ? "Campaign" : "Content"}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("style")}
              className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-all ${
                activeTab === "style" ? "bg-card text-foreground shadow-sm font-semibold" : "text-muted-foreground"
              }`}
            >
              <Palette className="h-3.5 w-3.5 inline mr-1" />
              QR Styling
            </button>
          </div>

          {/* Tab Content 1: Campaign / Content Config */}
          {activeTab === "config" && (
            <div className="mt-3 space-y-3">
              {qrMode === "stamp" && (
                <div className="rounded-2xl border border-border/70 bg-background/60 p-3 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Campaign Selection
                    </label>
                    <button
                      type="button"
                      onClick={handleAddCampaign}
                      className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-primary hover:underline"
                    >
                      <Plus className="h-3 w-3" /> New
                    </button>
                  </div>

                  <select
                    value={campaignId}
                    onChange={(e) => setCampaignId(e.target.value)}
                    className="w-full rounded-xl border border-border/80 bg-card px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-primary/20"
                  >
                    {campaigns.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name} ({item.reward})
                      </option>
                    ))}
                  </select>

                  <div className="grid gap-2 pt-1">
                    <input
                      value={campaignForm.name}
                      onChange={(e) => setCampaignForm((c) => ({ ...c, name: e.target.value }))}
                      className="w-full rounded-xl border border-border/80 bg-card px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-primary/20"
                      placeholder="Campaign Title"
                    />
                    <input
                      value={campaignForm.reward}
                      onChange={(e) => setCampaignForm((c) => ({ ...c, reward: e.target.value }))}
                      className="w-full rounded-xl border border-border/80 bg-card px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-primary/20"
                      placeholder="Reward (e.g. Free Spanish Latte)"
                    />
                    <button
                      type="button"
                      onClick={handleSaveCampaign}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-secondary py-2 text-xs font-medium active:scale-95 transition hover:bg-secondary/80"
                    >
                      <Save className="h-3.5 w-3.5" /> Save Changes for {tenant.name}
                    </button>
                  </div>
                </div>
              )}

              {qrMode === "custom" && (
                <div className="rounded-2xl border border-border/70 bg-background/60 p-3 space-y-2">
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground block">
                    Custom URL or Data
                  </label>
                  <textarea
                    value={customText}
                    onChange={(e) => setCustomText(e.target.value)}
                    placeholder="https://instagram.com/yourcafe or Wi-Fi password..."
                    rows={3}
                    className="w-full rounded-xl border border-border/80 bg-card p-2.5 text-xs outline-none focus:ring-2 focus:ring-primary/20 resize-none"
                  />
                </div>
              )}

              {qrMode === "promo" && (
                <div className="rounded-2xl border border-border/70 bg-background/60 p-3 text-xs text-muted-foreground space-y-1">
                  <p className="font-semibold text-foreground">Promo Voucher QR Code</p>
                  <p>Encoded with {tenant.name}'s active promotional campaign reward: <strong className="text-foreground">{activeCampaign.reward}</strong>.</p>
                </div>
              )}

              {qrMode === "menu" && (
                <div className="rounded-2xl border border-border/70 bg-background/60 p-3 text-xs text-muted-foreground space-y-1">
                  <p className="font-semibold text-foreground">Digital Storefront & Table QR</p>
                  <p>Directs customers immediately to your digital menu at <strong className="text-foreground">/cafe?tenant={tenant.id}</strong>.</p>
                </div>
              )}
            </div>
          )}

          {/* Tab Content 2: QR Styling */}
          {activeTab === "style" && (
            <div className="mt-3 rounded-2xl border border-border/70 bg-background/60 p-3 space-y-3">
              <div>
                <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5">
                  Foreground Palette
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {colorPresets.map((preset) => (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() => setSelectedColor(preset.value)}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-medium border transition-all active:scale-95 ${
                        selectedColor === preset.value
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-card text-foreground"
                      }`}
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full border border-black/20"
                        style={{
                          backgroundColor:
                            preset.value === "theme"
                              ? (theme.primary || "#7A4B29")
                              : preset.value,
                        }}
                      />
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <div>
                  <label className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider block mb-1">
                    Background
                  </label>
                  <div className="flex gap-1 rounded-xl bg-secondary/80 p-0.5">
                    {(["white", "cream", "transparent"] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setBgMode(mode)}
                        className={`flex-1 py-1 text-[10px] font-medium rounded-lg capitalize transition-colors ${
                          bgMode === mode ? "bg-card text-foreground shadow-sm font-semibold" : "text-muted-foreground"
                        }`}
                      >
                        {mode === "transparent" ? "Clear" : mode}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider block mb-1">
                    Center Emblem
                  </label>
                  <button
                    type="button"
                    onClick={() => setIncludeCenterIcon((prev) => !prev)}
                    className={`w-full py-1 px-2 rounded-xl text-[10px] font-medium border text-center transition-all ${
                      includeCenterIcon
                        ? "bg-primary/10 border-primary text-primary font-semibold"
                        : "bg-card border-border text-muted-foreground"
                    }`}
                  >
                    {includeCenterIcon ? "✓ Logo Embedded" : "No Logo"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Export Actions Box */}
          <div className="mt-4 space-y-2 border-t border-border/60 pt-3">
            <button
              type="button"
              onClick={() => setPrintModalOpen(true)}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-3 text-xs sm:text-sm font-semibold text-primary-foreground shadow-lift active:scale-95 transition"
            >
              <Printer className="h-4 w-4" /> Print Acrylic Counter Stand
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleDownloadPng}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border/80 bg-secondary/80 py-2.5 text-[11px] font-medium active:scale-95 transition hover:bg-secondary"
              >
                <Download className="h-3.5 w-3.5" /> High-Res PNG
              </button>
              <button
                type="button"
                onClick={handleDownloadSvg}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border/80 bg-secondary/80 py-2.5 text-[11px] font-medium active:scale-95 transition hover:bg-secondary"
              >
                <Download className="h-3.5 w-3.5" /> Vector SVG
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Metrics Row */}
      <section className="mt-3 grid grid-cols-3 gap-2 px-4 sm:px-5">
        <Metric label="Total Scans" value={String(totalScans)} icon={ScanLine} />
        <Metric label="Redeemed" value={String(totalRedeemed)} icon={CheckCircle2} />
        <Metric label="Rewards" value={String(rewardCount)} icon={Gift} />
      </section>

      {/* Scan Activity Chart */}
      <section className="mt-3 px-4 sm:px-5">
        <div className="rounded-3xl bg-card p-4 sm:p-5 shadow-soft border border-border/60">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Weekly Activity</p>
              <p className="mt-0.5 font-display text-xl sm:text-2xl">
                +28% <span className="font-sans text-xs text-accent font-semibold">this week</span>
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-[10px] font-medium text-muted-foreground">
              Live Tracker <ArrowUpRight className="h-3 w-3" />
            </span>
          </div>
          <div className="mt-4 flex h-24 sm:h-28 items-end justify-between gap-1.5 sm:gap-2">
            {scanBars.map((height, index) => (
              <div key={`${days[index]}-${index}`} className="flex flex-1 flex-col items-center gap-1.5">
                <div
                  className={`w-full rounded-t-lg transition-all ${index === 5 ? "bg-primary" : "bg-secondary"}`}
                  style={{ height: `${height}%` }}
                />
                <span className="text-[9px] text-muted-foreground font-medium">{days[index]}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Campaign Performance List */}
      <section className="mt-3 px-4 sm:px-5">
        <div className="rounded-3xl bg-card p-4 sm:p-5 shadow-soft border border-border/60">
          <div className="mb-3 flex items-end justify-between gap-2">
            <div>
              <h2 className="font-display text-lg">Campaign Conversion</h2>
              <p className="text-[11px] text-muted-foreground">Active QR codes for {tenant.name}</p>
            </div>
            <span className="text-[10px] text-muted-foreground">7 Days</span>
          </div>
          <div className="space-y-2.5">
            {campaigns.map((item) => (
              <div key={item.id} className="rounded-2xl border border-border/70 p-3 bg-background/50">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold leading-tight truncate">{item.name}</p>
                    <p className="mt-0.5 text-[10px] text-muted-foreground truncate">
                      {item.reward} · {item.scans} scans
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-secondary px-2 py-0.5 text-[9px] font-bold">
                    {Math.round((item.redeemed / Math.max(1, item.scans)) * 100)}% Conv.
                  </span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary">
                  <div
                    className={`h-full rounded-full ${item.color}`}
                    style={{
                      width: `${Math.min(100, Math.round((item.redeemed / Math.max(1, item.scans)) * 200))}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Printable Acrylic Counter Stand Preview Modal */}
      <Dialog open={printModalOpen} onOpenChange={setPrintModalOpen}>
        <DialogContent className="p-4 sm:p-6">
          <DialogHeader>
            <DialogTitle>Counter Display Stand Sign</DialogTitle>
            <DialogDescription>
              Display this sign at your cashier counter for customers to scan.
            </DialogDescription>
          </DialogHeader>

          {/* Printable Acrylic Sign Container */}
          <div
            id="printable-counter-sign"
            className="my-2 rounded-3xl border-2 border-foreground/15 bg-card p-4 sm:p-5 text-center shadow-lift relative overflow-hidden"
            style={{
              backgroundColor: bgMode === "cream" ? "#FAF7F2" : "#FFFFFF",
              color: "#1E130D",
            }}
          >
            <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary mb-1.5">
              <Coffee className="h-4.5 w-4.5" />
            </div>

            <h3 className="font-display text-xl font-bold tracking-tight text-foreground truncate">
              {tenant.name}
            </h3>
            <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mt-0.5">
              {tenant.area} · Digital Loyalty
            </p>

            <div className="my-4 inline-block rounded-2xl border border-border/80 p-2.5 bg-white shadow-sm">
              <QRCodeSVG
                value={qrPayload}
                size={140}
                level="H"
                fgColor={fgColor}
                bgColor="#FFFFFF"
                includeMargin={false}
              />
            </div>

            <div className="rounded-2xl bg-secondary/80 p-2.5 text-left space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-foreground">
                How to collect your reward:
              </p>
              <ol className="text-[10px] text-muted-foreground space-y-0.5 list-decimal list-inside leading-snug">
                <li>Scan this code with your phone camera</li>
                <li>Earn +1 digital stamp on Kapéhan</li>
                <li>Unlock: <strong className="text-foreground">{activeCampaign.reward}</strong></li>
              </ol>
            </div>
          </div>

          <div className="flex gap-2 mt-2">
            <button
              type="button"
              onClick={() => {
                window.print();
              }}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-primary py-2.5 text-xs font-semibold text-primary-foreground shadow-sm active:scale-95 transition"
            >
              <Printer className="h-3.5 w-3.5" /> Print Stand
            </button>
            <button
              type="button"
              onClick={() => setPrintModalOpen(false)}
              className="rounded-full border border-border px-4 py-2.5 text-xs font-medium"
            >
              Close
            </button>
          </div>
        </DialogContent>
      </Dialog>

      <div className="h-6" />
    </AppLayout>
  );
}

function Metric({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: typeof ScanLine;
}) {
  return (
    <div className="min-w-0 rounded-2xl bg-card p-2.5 sm:p-3 shadow-soft border border-border/50 text-center sm:text-left">
      <div className="mb-1.5 mx-auto sm:mx-0 grid h-7 w-7 place-items-center rounded-full bg-secondary">
        <Icon className="h-3 w-3 text-primary" />
      </div>
      <p className="truncate text-[9px] sm:text-[10px] text-muted-foreground">{label}</p>
      <p className="font-display text-base sm:text-lg leading-tight mt-0.5">{value}</p>
    </div>
  );
}
