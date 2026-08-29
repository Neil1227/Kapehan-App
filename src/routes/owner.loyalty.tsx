import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { TenantHeader } from "@/components/TenantHeader";
import { useTheme } from "@/components/ThemeProvider";
import {
  type Campaign,
  defaultCampaignsByTenant,
  loadCampaignsForTenant,
  saveCampaignsForTenant,
} from "@/lib/campaigns";
import {
  ArrowUpRight,
  CheckCircle2,
  Download,
  Gift,
  Plus,
  QrCode,
  RefreshCw,
  Save,
  ScanLine,
  Sparkles,
  TicketPercent,
} from "lucide-react";

export const Route = createFileRoute("/owner/loyalty")({
  head: () => ({ meta: [{ title: "QR Loyalty · Kapéhan Owner" }] }),
  component: OwnerLoyaltyPage,
});

type CampaignForm = {
  name: string;
  reward: string;
};

const scanBars = [34, 46, 39, 58, 71, 86, 64];
const days = ["M", "T", "W", "T", "F", "S", "S"];

function OwnerLoyaltyPage() {
  const { tenant } = useTheme();
  const [campaignsByTenant, setCampaignsByTenant] = useState(defaultCampaignsByTenant);
  const campaigns = campaignsByTenant[tenant.id] ?? defaultCampaignsByTenant.luma;
  const [campaignId, setCampaignId] = useState(campaigns[0].id);
  const [campaignForm, setCampaignForm] = useState<CampaignForm>({
    name: campaigns[0].name,
    reward: campaigns[0].reward,
  });
  const [reward, setReward] = useState("stamp");
  const [codeVersion, setCodeVersion] = useState(1);

  const activeCampaign = campaigns.find((item) => item.id === campaignId) ?? campaigns[0];

  useEffect(() => {
    setCampaignsByTenant((current) => ({
      ...current,
      [tenant.id]: loadCampaignsForTenant(tenant.id),
    }));
  }, [tenant.id]);

  useEffect(() => {
    const nextCampaign = campaigns[0];
    if (!nextCampaign) return;
    setCampaignId(nextCampaign.id);
    setCampaignForm({ name: nextCampaign.name, reward: nextCampaign.reward });
  }, [tenant.id]);

  useEffect(() => {
    setCampaignForm({ name: activeCampaign.name, reward: activeCampaign.reward });
  }, [activeCampaign.id, activeCampaign.name, activeCampaign.reward]);

  const saveCampaigns = (nextCampaigns: Campaign[]) => {
    setCampaignsByTenant((current) => ({ ...current, [tenant.id]: nextCampaigns }));
    saveCampaignsForTenant(tenant.id, nextCampaigns);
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
      name: `New campaign ${nextNumber}`,
      reward: "Custom reward",
      scans: 0,
      redeemed: 0,
      color: ["bg-primary", "bg-moss", "bg-clay"][nextNumber % 3],
    };
    saveCampaigns([...campaigns, nextCampaign]);
    setCampaignId(nextCampaign.id);
  };

  const qrLabel = useMemo(
    () =>
      `${tenant.id.toUpperCase()}-${activeCampaign.name.replaceAll(" ", "-").toUpperCase()}-${codeVersion}`,
    [activeCampaign.name, codeVersion, tenant.id],
  );

  const totalScans = campaigns.reduce((total, item) => total + item.scans, 0);
  const totalRedeemed = campaigns.reduce((total, item) => total + item.redeemed, 0);
  const rewardCount = Math.max(0, Math.round(totalRedeemed * 0.35));

  return (
    <AppLayout variant="owner">
      <TenantHeader subtitle="QR loyalty" />

      <section className="mt-5 px-4 sm:px-5">
        <div className="overflow-hidden rounded-[1.5rem] bg-primary text-primary-foreground shadow-lift sm:rounded-3xl">
          <div className="relative p-5">
            <div className="absolute right-0 top-0 h-28 w-28 rounded-bl-full bg-accent/25" />
            <div className="relative flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-[0.25em] opacity-70">
                  Owner scanner system
                </p>
                <h1 className="mt-2 break-words font-display text-2xl leading-tight">
                  Generate QR rewards
                </h1>
                <p className="mt-2 max-w-[16rem] text-xs leading-relaxed opacity-80">
                  Print one code for the counter, then track scans, stamps, and promo redemptions.
                </p>
              </div>
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-background/15">
                <QrCode className="h-6 w-6" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-4 grid gap-4 px-4 sm:px-5">
        <div className="rounded-[1.5rem] bg-card p-4 shadow-soft sm:rounded-3xl sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
                QR generator
              </p>
              <h2 className="mt-1 font-display text-xl">Counter code</h2>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-2 text-xs font-medium">
              <Sparkles className="h-3.5 w-3.5" /> Live
            </span>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-[0.9fr_1fr]">
            <div className="rounded-3xl border border-border/70 bg-background p-4">
              <MockQr code={qrLabel} />
              <p className="mt-3 break-all text-center text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                {qrLabel}
              </p>
            </div>

            <div className="grid gap-3">
              <label className="grid gap-2 text-sm">
                Campaign
                <select
                  value={campaignId}
                  onChange={(event) => setCampaignId(event.target.value)}
                  className="w-full rounded-2xl border border-border/70 bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
                >
                  {campaigns.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>

              <div className="rounded-2xl border border-border/70 bg-background p-3">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold">Edit campaign</p>
                  <button
                    type="button"
                    onClick={handleAddCampaign}
                    className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-[11px] font-medium"
                  >
                    <Plus className="h-3 w-3" /> New
                  </button>
                </div>
                <div className="grid gap-2">
                  <input
                    value={campaignForm.name}
                    onChange={(event) =>
                      setCampaignForm((current) => ({ ...current, name: event.target.value }))
                    }
                    className="w-full rounded-xl border border-border/70 bg-card px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
                    placeholder="Campaign name"
                  />
                  <input
                    value={campaignForm.reward}
                    onChange={(event) =>
                      setCampaignForm((current) => ({ ...current, reward: event.target.value }))
                    }
                    className="w-full rounded-xl border border-border/70 bg-card px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
                    placeholder="Reward or promo"
                  />
                  <button
                    type="button"
                    onClick={handleSaveCampaign}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-secondary px-4 py-2.5 text-xs font-medium"
                  >
                    <Save className="h-3.5 w-3.5" /> Save for {tenant.name}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 rounded-2xl bg-secondary p-1">
                {[
                  { id: "stamp", label: "Stamp", icon: ScanLine },
                  { id: "promo", label: "Promo", icon: TicketPercent },
                ].map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setReward(id)}
                    className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-medium transition-colors ${
                      reward === id ? "bg-card shadow-soft" : "text-muted-foreground"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" /> {label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setCodeVersion((current) => current + 1)}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-medium text-primary-foreground"
              >
                <RefreshCw className="h-4 w-4" /> Regenerate QR
              </button>
              <button
                type="button"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-secondary px-4 py-3 text-sm font-medium"
              >
                <Download className="h-4 w-4" /> Download counter sign
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-4 grid grid-cols-3 gap-2 px-4 sm:px-5">
        <Metric label="Scans" value={String(totalScans)} icon={ScanLine} />
        <Metric label="Redeemed" value={String(totalRedeemed)} icon={CheckCircle2} />
        <Metric label="Rewards" value={String(rewardCount)} icon={Gift} />
      </section>

      <section className="mt-4 px-4 sm:px-5">
        <div className="rounded-[1.5rem] bg-card p-4 shadow-soft sm:rounded-3xl sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-muted-foreground">Scan activity</p>
              <p className="mt-0.5 font-display text-2xl">
                +28% <span className="font-sans text-xs text-accent">this week</span>
              </p>
            </div>
            <button className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-2 text-xs font-medium">
              Report <ArrowUpRight className="h-3 w-3" />
            </button>
          </div>
          <div className="mt-5 flex h-28 items-end justify-between gap-2">
            {scanBars.map((height, index) => (
              <div key={`${days[index]}-${index}`} className="flex flex-1 flex-col items-center gap-2">
                <div
                  className={`w-full rounded-t-lg ${index === 5 ? "bg-primary" : "bg-secondary"}`}
                  style={{ height: `${height}%` }}
                />
                <span className="text-[10px] text-muted-foreground">{days[index]}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-4 px-4 sm:px-5">
        <div className="rounded-[1.5rem] bg-card p-4 shadow-soft sm:rounded-3xl sm:p-5">
          <div className="mb-3 flex items-end justify-between gap-3">
            <h2 className="font-display text-xl">Promo tracking</h2>
            <span className="text-xs text-muted-foreground">Last 7 days</span>
          </div>
          <div className="space-y-3">
            {campaigns.map((item) => (
              <div key={item.id} className="rounded-2xl border border-border/70 p-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="break-words text-sm font-medium leading-tight">{item.name}</p>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      {item.reward} · {item.scans} scans · {item.redeemed} redeemed
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-secondary px-2 py-1 text-[10px] font-medium">
                    {Math.round((item.redeemed / Math.max(1, item.scans)) * 100)}%
                  </span>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-secondary">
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
      <div className="h-4" />
    </AppLayout>
  );
}

function MockQr({ code }: { code: string }) {
  const cells = useMemo(
    () =>
      Array.from({ length: 49 }, (_, index) => {
        const value = code.charCodeAt(index % code.length) + index * 7;
        return value % 3 !== 0 || [0, 1, 7, 8, 40, 41, 47, 48].includes(index);
      }),
    [code],
  );

  return (
    <div className="mx-auto grid aspect-square w-full max-w-48 grid-cols-7 gap-1 rounded-3xl bg-card p-4 shadow-inner">
      {cells.map((filled, index) => (
        <span
          key={index}
          className={`rounded-[0.35rem] ${filled ? "bg-foreground" : "bg-secondary"}`}
        />
      ))}
    </div>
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
    <div className="min-w-0 rounded-2xl bg-card p-3 shadow-soft">
      <div className="mb-2 grid h-8 w-8 place-items-center rounded-full bg-secondary">
        <Icon className="h-3.5 w-3.5" />
      </div>
      <p className="truncate text-[10px] text-muted-foreground">{label}</p>
      <p className="font-display text-lg leading-tight">{value}</p>
    </div>
  );
}
