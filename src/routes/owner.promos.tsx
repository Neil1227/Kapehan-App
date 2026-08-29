import { createFileRoute } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import { TenantHeader } from "@/components/TenantHeader";
import { Plus, Megaphone } from "lucide-react";

export const Route = createFileRoute("/owner/promos")({
  head: () => ({ meta: [{ title: "Promos · Kapéhan Owner" }] }),
  component: PromosPage,
});

function PromosPage() {
  return (
    <AppLayout variant="owner">
      <TenantHeader subtitle="Promos & campaigns" />

      <section className="px-5 mt-5">
        <div className="flex items-end justify-between mb-3">
          <h2 className="font-display text-xl">Active promos</h2>
          <button className="inline-flex items-center gap-1 text-xs bg-primary text-primary-foreground px-3 py-1.5 rounded-full">
            <Plus className="h-3 w-3" /> New
          </button>
        </div>
        <div className="space-y-3">
          <Row title="Buy 1 Get 1 · Spanish Latte" subtitle="Ends Sunday · 312 redeemed" />
          <Row title="Student Hour · 20% off" subtitle="Daily 2–5 PM · 480 redeemed" muted />
          <Row title="Rainy day pour-over · ₱99" subtitle="Scheduled · sends on rain alerts" muted />
        </div>
      </section>

      <section className="px-5 mt-6 mb-2">
        <div className="rounded-3xl bg-card shadow-soft p-5">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Megaphone className="h-3.5 w-3.5" /> Push campaign composer
          </div>
          <textarea
            defaultValue={`"Slow Sunday at Luma." Pour-overs ₱99 all afternoon.`}
            className="w-full mt-3 bg-secondary rounded-2xl p-3 text-sm outline-none resize-none"
            rows={3}
          />
          <div className="mt-3 flex items-center justify-between text-[11px] text-muted-foreground">
            <span>Audience · 1,284 regulars</span>
            <button className="bg-primary text-primary-foreground px-4 py-2 rounded-full text-xs font-medium">
              Schedule send
            </button>
          </div>
        </div>
      </section>
      <div className="h-4" />
    </AppLayout>
  );
}

function Row({ title, subtitle, muted }: { title: string; subtitle: string; muted?: boolean }) {
  return (
    <div className="flex items-center gap-3 bg-card rounded-2xl shadow-soft p-3.5">
      <div className={`h-2 w-2 rounded-full ${muted ? "bg-muted-foreground/40" : "bg-accent"}`} />
      <div className="flex-1">
        <p className="text-sm font-medium leading-tight">{title}</p>
        <p className="text-[11px] text-muted-foreground mt-0.5">{subtitle}</p>
      </div>
      <button className="text-[11px] text-muted-foreground">Edit</button>
    </div>
  );
}
