import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { TenantHeader } from "@/components/TenantHeader";
import { useTheme } from "@/components/ThemeProvider";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { promoService, type PromoItem } from "@/services/promo.service";
import { Plus, Megaphone, Send } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/owner/promos")({
  head: () => ({ meta: [{ title: "Promos · Kapéhan Owner" }] }),
  component: () => (
    <ProtectedRoute requiredRole="owner">
      <PromosPage />
    </ProtectedRoute>
  ),
});

function PromosPage() {
  const { tenant } = useTheme();
  const [promos, setPromos] = useState<PromoItem[]>([]);
  const [pushDraft, setPushDraft] = useState(
    `"Slow Sunday at ${tenant.name}." Pour-overs ₱99 all afternoon.`,
  );

  useEffect(() => {
    const unsubscribe = promoService.subscribeToPromos(tenant.id, (loaded) => {
      setPromos(loaded);
    });
    return () => unsubscribe();
  }, [tenant.id]);

  const handleSendPush = () => {
    if (!pushDraft.trim()) return;
    toast.success(`Push campaign broadcasted to ${tenant.name} regulars! 📢`);
  };

  const handleAddPromo = async () => {
    const title = prompt("Enter promo headline (e.g. Happy Hour 15% off):");
    if (!title) return;
    const subtitle = prompt("Enter promo schedule (e.g. Daily 3-5 PM):") || "Active now";

    await promoService.createPromo(tenant.id, {
      title,
      subtitle,
      active: true,
      redeemedCount: 0,
    });
    toast.success("New promo published to your digital storefront!");
  };

  return (
    <AppLayout variant="owner">
      <TenantHeader subtitle="Promos & campaigns" />

      <section className="px-5 mt-5">
        <div className="flex items-end justify-between mb-3">
          <h2 className="font-display text-xl">Active promos</h2>
          <button
            type="button"
            onClick={handleAddPromo}
            className="inline-flex items-center gap-1 text-xs bg-primary text-primary-foreground px-3.5 py-1.5 rounded-full active:scale-95 transition"
          >
            <Plus className="h-3 w-3" /> New Promo
          </button>
        </div>
        <div className="space-y-3">
          {promos.map((promo) => (
            <Row
              key={promo.id || promo.title}
              title={promo.title}
              subtitle={promo.subtitle}
              muted={!promo.active}
            />
          ))}
        </div>
      </section>

      <section className="px-5 mt-6 mb-2">
        <div className="rounded-3xl bg-card shadow-soft p-5 border border-border/60">
          <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            <Megaphone className="h-3.5 w-3.5 text-primary" /> Push Campaign Composer
          </div>
          <textarea
            value={pushDraft}
            onChange={(e) => setPushDraft(e.target.value)}
            className="w-full mt-3 bg-secondary/80 rounded-2xl p-3 text-xs sm:text-sm outline-none resize-none border border-border/70 focus:ring-2 focus:ring-primary/20"
            rows={3}
          />
          <div className="mt-3 flex items-center justify-between text-[11px] text-muted-foreground">
            <span>Audience · 1,284 regulars in {tenant.area}</span>
            <button
              type="button"
              onClick={handleSendPush}
              className="inline-flex items-center gap-1 bg-primary text-primary-foreground px-4 py-2 rounded-full text-xs font-semibold active:scale-95 transition shadow-soft"
            >
              <Send className="h-3 w-3" /> Schedule Send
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
    <div className="flex items-center gap-3 bg-card rounded-2xl shadow-soft p-3.5 border border-border/60">
      <div className={`h-2.5 w-2.5 rounded-full ${muted ? "bg-muted-foreground/40" : "bg-emerald-500"}`} />
      <div className="min-w-0 flex-1">
        <p className="text-xs sm:text-sm font-semibold leading-tight truncate">{title}</p>
        <p className="text-[11px] text-muted-foreground mt-0.5 truncate">{subtitle}</p>
      </div>
      <span className="text-[10px] text-muted-foreground font-medium px-2 py-0.5 rounded-full bg-secondary">
        {muted ? "Draft" : "Live"}
      </span>
    </div>
  );
}
