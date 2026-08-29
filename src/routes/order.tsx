import { createFileRoute, Link } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import { ArrowLeft, Minus, Plus, Clock } from "lucide-react";
import latte from "@/assets/drink-latte.jpg";

export const Route = createFileRoute("/order")({
  head: () => ({ meta: [{ title: "Pre-order · Kapéhan" }] }),
  component: Order,
});

const sizes = ["Short", "Tall", "Grande"];
const milks = ["Whole", "Oat", "Almond", "Soy"];
const times = ["Now", "+15m", "+30m", "+45m"];

function Order() {
  return (
    <AppLayout>
      <div className="px-5 pt-6 flex items-center gap-3">
        <Link to="/cafe" className="h-10 w-10 rounded-full bg-secondary grid place-items-center" aria-label="Back">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <p className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground">Pre-order</p>
          <h1 className="font-display text-2xl leading-tight">Café Luma</h1>
        </div>
      </div>

      <section className="px-5 mt-5">
        <div className="rounded-3xl bg-card shadow-soft overflow-hidden">
          <img src={latte} alt="Spanish Latte" className="h-44 w-full object-cover" width={800} height={800} />
          <div className="p-5">
            <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Signature</p>
            <h2 className="font-display text-2xl mt-1">Spanish Latte</h2>
            <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
              Double shot of espresso, condensed milk, and steamed whole milk. Served hot or iced.
            </p>
          </div>
        </div>
      </section>

      {/* Customize */}
      <section className="px-5 mt-5 space-y-4">
        <div>
          <p className="text-xs font-medium mb-2">Size</p>
          <div className="grid grid-cols-3 gap-2">
            {sizes.map((s, i) => (
              <button key={s} className={`py-2.5 rounded-full text-xs font-medium border ${
                i === 1 ? "bg-primary text-primary-foreground border-primary" : "border-border bg-card"
              }`}>{s}</button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-xs font-medium mb-2">Milk</p>
          <div className="flex gap-2 flex-wrap">
            {milks.map((m, i) => (
              <button key={m} className={`px-4 py-2 rounded-full text-xs border ${
                i === 1 ? "bg-accent/30 border-accent" : "border-border bg-card"
              }`}>{m}</button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-xs font-medium mb-2 flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> Pickup time</p>
          <div className="grid grid-cols-4 gap-2">
            {times.map((t, i) => (
              <button key={t} className={`py-2.5 rounded-2xl text-xs font-medium border ${
                i === 1 ? "bg-primary text-primary-foreground border-primary" : "border-border bg-card"
              }`}>{t}</button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between bg-card rounded-2xl shadow-soft p-3">
          <p className="text-sm font-medium">Quantity</p>
          <div className="flex items-center gap-3">
            <button className="h-8 w-8 rounded-full bg-secondary grid place-items-center" aria-label="Decrease"><Minus className="h-3.5 w-3.5" /></button>
            <span className="font-display text-lg w-4 text-center">2</span>
            <button className="h-8 w-8 rounded-full bg-primary text-primary-foreground grid place-items-center" aria-label="Increase"><Plus className="h-3.5 w-3.5" /></button>
          </div>
        </div>
      </section>

      {/* Summary */}
      <section className="px-5 mt-5">
        <div className="rounded-3xl bg-secondary p-5">
          <div className="space-y-2 text-sm">
            <Row label="Spanish Latte × 2" value="₱290" />
            <Row label="Oat milk" value="₱20" />
            <Row label="Service fee" value="₱8" muted />
            <div className="border-t border-border my-2" />
            <Row label="Total" value="₱318" bold />
          </div>
        </div>
      </section>

      {/* Payment + checkout */}
      <section className="px-5 mt-5">
        <p className="text-xs font-medium mb-2">Pay with</p>
        <div className="grid grid-cols-2 gap-2 mb-4">
          <button className="rounded-2xl border-2 border-primary bg-card p-3 text-left">
            <p className="text-[10px] text-muted-foreground">E-wallet</p>
            <p className="font-display text-base mt-0.5">GCash</p>
          </button>
          <button className="rounded-2xl border border-border bg-card p-3 text-left">
            <p className="text-[10px] text-muted-foreground">E-wallet</p>
            <p className="font-display text-base mt-0.5">Maya</p>
          </button>
        </div>
        <button className="w-full bg-primary text-primary-foreground rounded-full py-4 text-sm font-medium shadow-lift">
          Place order · ₱318
        </button>
      </section>
      <div className="h-4" />
    </AppLayout>
  );
}

function Row({ label, value, bold, muted }: { label: string; value: string; bold?: boolean; muted?: boolean }) {
  return (
    <div className={`flex items-center justify-between ${bold ? "font-display text-lg" : ""} ${muted ? "text-muted-foreground text-xs" : ""}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
