import { createFileRoute } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import { TenantHeader } from "@/components/TenantHeader";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { useState, type ChangeEvent } from "react";
import {
  TrendingUp,
  Users,
  Coffee,
  Megaphone,
  Bell,
  ArrowUpRight,
  UploadCloud,
} from "lucide-react";
import cafeHero from "@/assets/cafe-hero.jpg";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export const Route = createFileRoute("/owner/")({
  head: () => ({ meta: [{ title: "Owner dashboard · Kapéhan" }] }),
  component: () => (
    <ProtectedRoute requiredRole="owner">
      <Dashboard />
    </ProtectedRoute>
  ),
});

const bars = [38, 52, 44, 68, 55, 82, 74];
const days = ["M", "T", "W", "T", "F", "S", "S"];

function Dashboard() {
  const [uploadOpen, setUploadOpen] = useState(false);
  const [featuredImage, setFeaturedImage] = useState<string | null>(null);

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setFeaturedImage(URL.createObjectURL(file));
  };

  return (
    <AppLayout variant="owner">
      <TenantHeader subtitle="Dashboard" />

      <section className="px-5 mt-4">
        <div className="rounded-3xl bg-card shadow-lift overflow-hidden">
          <div className="relative h-52">
            <img
              src={featuredImage ?? cafeHero}
              alt="Featured café cover"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
            <div className="absolute inset-x-5 bottom-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-white/75">
                  Featured café
                </p>
                <h2 className="text-2xl font-display text-white mt-1">Café Luma</h2>
                <p className="text-[11px] text-white/80 mt-1">Angeles City · Specialty shop</p>
              </div>
              <button
                type="button"
                onClick={() => setUploadOpen(true)}
                className="inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-2 text-xs font-medium text-foreground shadow-sm"
              >
                <UploadCloud className="h-4 w-4" /> Upload cover
              </button>
            </div>
          </div>
        </div>
      </section>

      <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload featured café image</DialogTitle>
            <DialogDescription>
              Select a cover image for the café hero preview in the owner dashboard.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <label className="cursor-pointer rounded-3xl border border-dashed border-muted-foreground/40 p-6 text-center transition-colors hover:border-muted-foreground/70">
              <span className="text-sm font-medium text-muted-foreground">
                Choose an image file
              </span>
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={handleImageChange}
              />
            </label>
            {featuredImage ? (
              <img
                src={featuredImage}
                alt="Preview"
                className="h-48 w-full rounded-3xl object-cover"
              />
            ) : (
              <div className="rounded-3xl bg-secondary/70 h-48 grid place-items-center text-sm text-muted-foreground">
                No preview selected yet
              </div>
            )}
          </div>
          <DialogFooter className="mt-4">
            <button
              type="button"
              className="rounded-full bg-secondary px-4 py-2 text-sm font-medium"
              onClick={() => setUploadOpen(false)}
            >
              Close
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <section className="px-5 mt-5 grid grid-cols-2 gap-3">
        <StatCard icon={Coffee} label="Today's sales" value="₱14,820" trend="+12%" />
        <StatCard icon={Users} label="Customers" value="148" trend="+8%" />
        <StatCard icon={TrendingUp} label="Avg order" value="₱185" trend="+3%" />
        <StatCard icon={Coffee} label="Stamps issued" value="89" trend="+22%" />
      </section>

      <section className="px-5 mt-5">
        <div className="rounded-3xl bg-card shadow-soft p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Customer visits</p>
              <p className="font-display text-2xl mt-0.5">
                1,284 <span className="text-xs text-accent font-sans">▲ 14%</span>
              </p>
            </div>
            <span className="text-[11px] px-2.5 py-1 rounded-full bg-secondary">This week</span>
          </div>
          <div className="mt-5 flex items-end justify-between gap-2 h-32">
            {bars.map((b, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2">
                <div
                  className={`w-full rounded-t-lg ${i === 5 ? "bg-primary" : "bg-secondary"}`}
                  style={{ height: `${b}%` }}
                />
                <span className="text-[10px] text-muted-foreground">{days[i]}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 mt-5 mb-2">
        <div className="rounded-3xl bg-primary text-primary-foreground p-5 shadow-lift relative overflow-hidden">
          <div className="absolute -right-10 -bottom-10 h-40 w-40 rounded-full bg-accent/30 blur-2xl" />
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-background/15 grid place-items-center">
              <Megaphone className="h-4 w-4" />
            </div>
            <div className="flex-1">
              <p className="font-display text-lg leading-tight">Launch a push campaign</p>
              <p className="text-[11px] opacity-75 mt-0.5">Reach 1.2k regulars in seconds</p>
            </div>
          </div>
          <div className="mt-4 rounded-2xl bg-background/10 p-3 flex items-start gap-2">
            <Bell className="h-3.5 w-3.5 mt-0.5 opacity-80" />
            <div className="text-[11px] leading-relaxed opacity-90">
              <span className="font-medium">"Slow Sunday at Luma."</span> Pour-overs ₱99 all
              afternoon. Tap to redeem.
            </div>
          </div>
          <button className="mt-4 inline-flex items-center gap-1.5 bg-background text-foreground text-xs font-medium px-4 py-2 rounded-full">
            Send campaign <ArrowUpRight className="h-3 w-3" />
          </button>
        </div>
      </section>
      <div className="h-4" />
    </AppLayout>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  trend,
}: {
  icon: any;
  label: string;
  value: string;
  trend: string;
}) {
  return (
    <div className="rounded-3xl bg-card shadow-soft p-4">
      <div className="flex items-center justify-between">
        <div className="h-8 w-8 rounded-full bg-secondary grid place-items-center">
          <Icon className="h-3.5 w-3.5" />
        </div>
        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-accent/25 text-accent-foreground">
          {trend}
        </span>
      </div>
      <p className="text-[11px] text-muted-foreground mt-3">{label}</p>
      <p className="font-display text-xl leading-tight">{value}</p>
    </div>
  );
}
