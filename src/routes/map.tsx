import { createFileRoute } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import { Search, SlidersHorizontal, Wifi, Moon, Coins, BookOpen, Star, Navigation } from "lucide-react";
import cafeHero from "@/assets/cafe-hero.jpg";
import cafe2 from "@/assets/cafe-2.jpg";
import cafe3 from "@/assets/cafe-3.jpg";

export const Route = createFileRoute("/map")({
  head: () => ({ meta: [{ title: "Discover · Kapéhan" }] }),
  component: MapPage,
});

const filters = [
  { icon: BookOpen, label: "Study-friendly" },
  { icon: Moon, label: "Open late" },
  { icon: Wifi, label: "Strong WiFi" },
  { icon: Coins, label: "Budget" },
];

const pins = [
  { top: "22%", left: "28%", img: cafeHero, name: "Luma" },
  { top: "44%", left: "62%", img: cafe2, name: "Brew" },
  { top: "68%", left: "34%", img: cafe3, name: "Quiet" },
];

function MapPage() {
  return (
    <AppLayout>
      <div className="relative">
        {/* Stylized map */}
        <div className="h-[420px] relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,oklch(0.93_0.02_75),transparent_60%),radial-gradient(circle_at_70%_70%,oklch(0.88_0.04_145/0.4),transparent_60%)] bg-secondary" />
          {/* Roads */}
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 420" fill="none">
            <path d="M-20 120 Q 150 60 420 180" stroke="oklch(0.85 0.015 75)" strokeWidth="14" strokeLinecap="round" />
            <path d="M40 -20 Q 80 200 200 440" stroke="oklch(0.85 0.015 75)" strokeWidth="10" strokeLinecap="round" />
            <path d="M-10 320 Q 200 280 420 360" stroke="oklch(0.85 0.015 75)" strokeWidth="12" strokeLinecap="round" />
            <path d="M260 -20 Q 220 200 320 440" stroke="oklch(0.85 0.015 75)" strokeWidth="8" strokeLinecap="round" />
            <path d="M-20 120 Q 150 60 420 180" stroke="oklch(0.97 0.012 80)" strokeWidth="3" strokeLinecap="round" strokeDasharray="2 8" />
          </svg>

          {/* Top bar */}
          <div className="absolute top-5 left-5 right-5">
            <div className="glass rounded-full shadow-lift flex items-center gap-2 px-4 py-3 border border-border/60">
              <Search className="h-4 w-4 text-muted-foreground" />
              <input placeholder="Search Pampanga cafés" className="bg-transparent outline-none text-sm flex-1" />
              <button className="h-7 w-7 rounded-full bg-primary text-primary-foreground grid place-items-center" aria-label="Filter">
                <SlidersHorizontal className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="flex gap-2 mt-3 overflow-x-auto no-scrollbar">
              {filters.map(({ icon: Icon, label }, i) => (
                <button key={label} className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs glass border border-border/60 ${
                  i === 0 ? "bg-primary text-primary-foreground border-primary" : ""
                }`}>
                  <Icon className="h-3.5 w-3.5" /> {label}
                </button>
              ))}
            </div>
          </div>

          {/* Pins */}
          {pins.map((p) => (
            <div key={p.name} className="absolute -translate-x-1/2 -translate-y-full" style={{ top: p.top, left: p.left }}>
              <div className="bg-card rounded-2xl shadow-lift p-1.5 flex items-center gap-2 pr-3 border border-border/60">
                <img src={p.img} alt={p.name} className="h-9 w-9 rounded-xl object-cover" loading="lazy" width={800} height={600} />
                <div>
                  <p className="text-[10px] text-muted-foreground leading-none">Café</p>
                  <p className="text-xs font-medium leading-tight">{p.name}</p>
                </div>
              </div>
              <div className="mx-auto h-2 w-2 rotate-45 bg-card border-r border-b border-border/60 -mt-1" />
              <div className="mx-auto h-2 w-2 rounded-full bg-primary mt-0.5" />
            </div>
          ))}

          {/* My location */}
          <button className="absolute bottom-5 right-5 h-11 w-11 rounded-full bg-card shadow-lift grid place-items-center border border-border" aria-label="My location">
            <Navigation className="h-4 w-4" />
          </button>
        </div>

        {/* Bottom sheet */}
        <div className="px-5 -mt-5 relative">
          <div className="bg-card rounded-t-3xl shadow-lift p-5">
            <div className="mx-auto h-1 w-10 rounded-full bg-border mb-4" />
            <div className="flex items-center justify-between">
              <p className="font-display text-lg">24 cafés nearby</p>
              <span className="text-xs text-muted-foreground">Sorted by distance</span>
            </div>
            <div className="mt-4 space-y-3">
              {[
                { img: cafeHero, name: "Café Luma", dist: "0.8 km", tag: "Study-friendly", rating: 4.9 },
                { img: cafe2, name: "Brew & Co.", dist: "1.2 km", tag: "Open late", rating: 4.7 },
                { img: cafe3, name: "Quiet Hours", dist: "2.1 km", tag: "Strong WiFi", rating: 4.8 },
              ].map((c) => (
                <div key={c.name} className="flex items-center gap-3">
                  <img src={c.img} alt={c.name} className="h-14 w-14 rounded-2xl object-cover" loading="lazy" width={800} height={600} />
                  <div className="flex-1">
                    <p className="font-medium text-sm">{c.name}</p>
                    <p className="text-[11px] text-muted-foreground">{c.dist} · {c.tag}</p>
                  </div>
                  <span className="text-xs inline-flex items-center gap-1"><Star className="h-3 w-3 fill-current text-clay" /> {c.rating}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
