import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { TENANTS } from "@/lib/tenants";
import { defaultCampaignsByTenant, loadCampaignsForTenant, type Campaign } from "@/lib/campaigns";
import { QrCode, Gift, ChevronRight, Coffee, Sparkles } from "lucide-react";

export const Route = createFileRoute("/loyalty")({
  head: () => ({ meta: [{ title: "Loyalty · Kapéhan" }] }),
  component: Loyalty,
});

const cardColors = [
  "bg-primary text-primary-foreground",
  "bg-clay text-primary-foreground",
  "bg-moss text-primary-foreground",
];

type CustomerCard = {
  cafe: string;
  campaign: Campaign;
  stamps: number;
  total: number;
  color: string;
};

function Loyalty() {
  const [campaignsByTenant, setCampaignsByTenant] = useState(defaultCampaignsByTenant);

  useEffect(() => {
    setCampaignsByTenant(
      TENANTS.reduce(
        (next, tenant) => ({
          ...next,
          [tenant.id]: loadCampaignsForTenant(tenant.id),
        }),
        {},
      ),
    );
  }, []);

  const cards = useMemo<CustomerCard[]>(
    () =>
      TENANTS.map((tenant, index) => {
        const campaigns = campaignsByTenant[tenant.id] ?? defaultCampaignsByTenant[tenant.id] ?? [];
        const campaign = campaigns[0];
        const stamps = Math.min(9, 3 + ((campaign?.redeemed ?? index * 2) % 7));

        return {
          cafe: tenant.name,
          campaign,
          stamps,
          total: 10,
          color: cardColors[index % cardColors.length],
        };
      }).filter((card): card is CustomerCard => Boolean(card.campaign)),
    [campaignsByTenant],
  );

  const readyReward = cards.find((card) => card.stamps >= 9) ?? cards[0];

  return (
    <AppLayout>
      <div className="px-5 pt-6">
        <p className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground">Your wallet</p>
        <h1 className="font-display text-3xl mt-1">Loyalty</h1>
      </div>

      {/* QR scanner */}
      <section className="px-5 mt-6">
        <div className="rounded-3xl bg-card shadow-lift p-6 text-center">
          <div className="mx-auto h-44 w-44 rounded-3xl border-2 border-dashed border-border grid place-items-center relative bg-secondary/40">
            <QrCode className="h-20 w-20 text-bean" strokeWidth={1.2} />
            <span className="absolute top-2 left-2 h-4 w-4 border-t-2 border-l-2 border-accent rounded-tl-md" />
            <span className="absolute top-2 right-2 h-4 w-4 border-t-2 border-r-2 border-accent rounded-tr-md" />
            <span className="absolute bottom-2 left-2 h-4 w-4 border-b-2 border-l-2 border-accent rounded-bl-md" />
            <span className="absolute bottom-2 right-2 h-4 w-4 border-b-2 border-r-2 border-accent rounded-br-md" />
          </div>
          <p className="font-display text-lg mt-4">Scan to earn a stamp</p>
          <p className="text-xs text-muted-foreground mt-1">Point your camera at the café's QR sign</p>
          <button className="mt-4 inline-flex items-center gap-2 bg-primary text-primary-foreground rounded-full px-5 py-2.5 text-xs font-medium">
            <QrCode className="h-3.5 w-3.5" /> Open scanner
          </button>
        </div>
      </section>

      {/* Progress / reward */}
      <section className="px-5 mt-6">
        <div className="rounded-3xl p-5 bg-gradient-to-br from-accent/30 to-clay/20 border border-border">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-card grid place-items-center"><Gift className="h-4 w-4" /></div>
            <div className="flex-1">
              <p className="font-display text-base leading-tight">
                {readyReward?.campaign.reward ?? "Reward waiting"}
              </p>
              <p className="text-[11px] text-muted-foreground">
                at {readyReward?.cafe ?? "your favorite cafe"}
              </p>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </div>
        </div>
      </section>

      {/* Stamp cards stack */}
      <section className="px-5 mt-6">
        <div className="flex items-end justify-between mb-3">
          <h2 className="font-display text-xl">Your cards</h2>
          <span className="text-xs text-muted-foreground">{cards.length} active</span>
        </div>
        <div className="space-y-3">
          {cards.map((c) => (
            <div
              key={`${c.cafe}-${c.campaign.id}`}
              className={`rounded-3xl p-5 shadow-lift relative overflow-hidden ${c.color}`}
            >
              <div className="absolute -right-8 -top-10 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
              <div className="flex items-center justify-between">
                <div className="min-w-0">
                  <p className="break-words text-[10px] uppercase tracking-[0.25em] opacity-70">
                    {c.campaign.name}
                  </p>
                  <p className="font-display text-xl mt-0.5 break-words">{c.cafe}</p>
                </div>
                <Coffee className="h-5 w-5 opacity-80" />
              </div>
              <div className="grid grid-cols-10 gap-1.5 mt-4">
                {Array.from({ length: 10 }).map((_, i) => (
                  <div
                    key={i}
                    className={`aspect-square rounded-full ${
                      i < c.stamps ? "bg-cream" : i === 9 ? "bg-accent/40 border border-accent" : "bg-white/15"
                    }`}
                  />
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between gap-3 text-[11px] opacity-80">
                <span>{c.stamps}/{c.total} stamps</span>
                {c.stamps >= 9 && (
                  <span className="inline-flex shrink-0 items-center gap-1">
                    <Sparkles className="h-3 w-3" /> Reward ready
                  </span>
                )}
              </div>
              <div className="mt-3 rounded-2xl bg-white/10 p-3 text-[11px] leading-relaxed">
                Reward: {c.campaign.reward}
              </div>
            </div>
          ))}
        </div>
      </section>
      <div className="h-4" />
    </AppLayout>
  );
}
