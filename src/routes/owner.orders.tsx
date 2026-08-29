import { createFileRoute } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import { TenantHeader } from "@/components/TenantHeader";
import { Clock, CheckCircle2, Coffee } from "lucide-react";

export const Route = createFileRoute("/owner/orders")({
  head: () => ({ meta: [{ title: "Orders · Kapéhan Owner" }] }),
  component: OrdersPage,
});

const queue = [
  { id: "K-1042", name: "Ana R.", item: "Spanish Latte · 12oz, oat", time: "2 min", status: "new" },
  { id: "K-1041", name: "Mark D.", item: "Hojicha Matcha · 16oz", time: "5 min", status: "brewing" },
  { id: "K-1040", name: "Jen P.", item: "Salted Caramel · 12oz", time: "9 min", status: "ready" },
  { id: "K-1039", name: "Carlo S.", item: "Pour-over Sidamo", time: "14 min", status: "ready" },
];

const tone: Record<string, string> = {
  new: "bg-accent/25 text-accent-foreground",
  brewing: "bg-secondary text-foreground",
  ready: "bg-primary text-primary-foreground",
};

function OrdersPage() {
  return (
    <AppLayout variant="owner">
      <TenantHeader subtitle="Order queue" />

      <section className="px-5 mt-5 grid grid-cols-3 gap-3">
        <Mini label="New" value="3" />
        <Mini label="Brewing" value="2" />
        <Mini label="Ready" value="4" />
      </section>

      <section className="px-5 mt-5 space-y-3">
        {queue.map((o) => (
          <div key={o.id} className="rounded-2xl bg-card shadow-soft p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-secondary grid place-items-center">
              <Coffee className="h-4 w-4" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium leading-tight">{o.name}</p>
                <span className="text-[10px] text-muted-foreground">#{o.id}</span>
              </div>
              <p className="text-[11px] text-muted-foreground mt-0.5 truncate">{o.item}</p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full ${tone[o.status]}`}>
                {o.status}
              </span>
              <span className="text-[10px] text-muted-foreground inline-flex items-center gap-0.5">
                <Clock className="h-3 w-3" /> {o.time}
              </span>
            </div>
          </div>
        ))}
      </section>

      <section className="px-5 mt-6">
        <button className="w-full rounded-full bg-primary text-primary-foreground text-sm py-3 inline-flex items-center justify-center gap-2 shadow-lift">
          <CheckCircle2 className="h-4 w-4" /> Mark next ready
        </button>
      </section>
      <div className="h-4" />
    </AppLayout>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-card shadow-soft p-3 text-center">
      <p className="font-display text-xl leading-tight">{value}</p>
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground mt-0.5">{label}</p>
    </div>
  );
}
