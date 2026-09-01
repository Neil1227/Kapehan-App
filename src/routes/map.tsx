import { createFileRoute, Link } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import { Search, SlidersHorizontal, Wifi, Moon, Coins, BookOpen, Star, Navigation, ArrowRight, MapPin } from "lucide-react";
import { TENANTS, type Tenant } from "@/lib/tenants";
import { useTheme } from "@/components/ThemeProvider";
import { useState, useMemo } from "react";
import cafeHero from "@/assets/cafe-hero.jpg";
import cafe2 from "@/assets/cafe-2.jpg";
import cafe3 from "@/assets/cafe-3.jpg";

export const Route = createFileRoute("/map")({
  head: () => ({ meta: [{ title: "Discover Cafés · Kapéhan" }] }),
  component: MapPage,
});

const filters = [
  { icon: BookOpen, label: "All" },
  { icon: BookOpen, label: "Study-friendly" },
  { icon: Moon, label: "Open late" },
  { icon: Wifi, label: "Strong WiFi" },
  { icon: Coins, label: "Budget" },
];

function getCafeCover(tenantId: string) {
  if (tenantId === "here") return cafe3;
  if (tenantId === "amand") return cafe2;
  return cafeHero;
}

const pins = [
  { top: "28%", left: "30%", id: "kalidad", name: "Kalidad Coffee", img: cafeHero },
  { top: "64%", left: "68%", id: "here", name: "Here Café", img: cafe3 },
  { top: "45%", left: "55%", id: "amand", name: "Amand Coffee Bar", img: cafe2 },
];

function MapPage() {
  const { setTenantId } = useTheme();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");

  const filteredCafes = useMemo(() => {
    let list = TENANTS;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.area.toLowerCase().includes(q) ||
          t.tags?.some((tag) => tag.toLowerCase().includes(q)),
      );
    }
    if (activeFilter !== "All") {
      list = list.filter((t) =>
        t.tags?.some((tag) => tag.toLowerCase().includes(activeFilter.toLowerCase())),
      );
    }
    return list;
  }, [searchQuery, activeFilter]);

  return (
    <AppLayout>
      <div className="relative">
        {/* Stylized Map Canvas */}
        <div className="h-[400px] relative overflow-hidden bg-secondary">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,oklch(0.93_0.02_75),transparent_60%),radial-gradient(circle_at_70%_70%,oklch(0.88_0.04_145/0.4),transparent_60%)]" />
          
          {/* Roads & Grid Graphics */}
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 420" fill="none">
            <path d="M-20 120 Q 150 60 420 180" stroke="oklch(0.85 0.015 75)" strokeWidth="14" strokeLinecap="round" />
            <path d="M40 -20 Q 80 200 200 440" stroke="oklch(0.85 0.015 75)" strokeWidth="10" strokeLinecap="round" />
            <path d="M-10 320 Q 200 280 420 360" stroke="oklch(0.85 0.015 75)" strokeWidth="12" strokeLinecap="round" />
            <path d="M260 -20 Q 220 200 320 440" stroke="oklch(0.85 0.015 75)" strokeWidth="8" strokeLinecap="round" />
            <path d="M-20 120 Q 150 60 420 180" stroke="oklch(0.97 0.012 80)" strokeWidth="3" strokeLinecap="round" strokeDasharray="2 8" />
          </svg>

          {/* Top Floating Search & Filter Bar */}
          <div className="absolute top-4 left-4 right-4 z-10">
            <div className="glass rounded-full shadow-lift flex items-center gap-2 px-4 py-2.5 border border-border/60">
              <Search className="h-4 w-4 text-muted-foreground shrink-0" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search cafés in Pampanga..."
                className="bg-transparent outline-none text-xs flex-1 placeholder:text-muted-foreground"
              />
            </div>
            <div className="flex gap-1.5 mt-2.5 overflow-x-auto no-scrollbar">
              {filters.map(({ icon: Icon, label }) => (
                <button
                  type="button"
                  key={label}
                  onClick={() => setActiveFilter(label)}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold glass border border-border/60 active:scale-95 transition ${
                    activeFilter === label ? "bg-primary text-primary-foreground border-primary shadow-sm" : "text-muted-foreground"
                  }`}
                >
                  <Icon className="h-3 w-3" /> {label}
                </button>
              ))}
            </div>
          </div>

          {/* Map Pins linking to Partner Storefronts */}
          {pins.map((p) => (
            <Link
              to="/cafe"
              search={{ tenant: p.id }}
              key={p.name}
              onClick={() => setTenantId(p.id)}
              className="absolute -translate-x-1/2 -translate-y-full group cursor-pointer"
              style={{ top: p.top, left: p.left }}
            >
              <div className="bg-card rounded-2xl shadow-lift p-1.5 flex items-center gap-2 pr-3 border border-border/60 group-hover:scale-105 transition-transform">
                <img
                  src={p.img}
                  alt={p.name}
                  className="h-8 w-8 rounded-xl object-cover"
                  loading="lazy"
                  width={800}
                  height={600}
                />
                <div>
                  <p className="text-[9px] text-muted-foreground leading-none font-bold uppercase">Café</p>
                  <p className="text-xs font-semibold leading-tight">{p.name}</p>
                </div>
              </div>
              <div className="mx-auto h-2 w-2 rotate-45 bg-card border-r border-b border-border/60 -mt-1" />
              <div className="mx-auto h-2.5 w-2.5 rounded-full bg-primary mt-0.5 shadow-[0_0_8px_var(--primary)]" />
            </Link>
          ))}

          {/* Recenter GPS icon */}
          <button
            type="button"
            className="absolute bottom-4 right-4 h-10 w-10 rounded-full bg-card shadow-lift grid place-items-center border border-border text-primary active:scale-95 transition"
            aria-label="My location"
          >
            <Navigation className="h-4 w-4" />
          </button>
        </div>

        {/* Bottom Sheet List of Cafés */}
        <div className="px-4 -mt-4 relative">
          <div className="bg-card rounded-t-3xl shadow-lift p-5 border border-border/60">
            <div className="mx-auto h-1 w-10 rounded-full bg-border mb-4" />
            <div className="flex items-center justify-between">
              <div>
                <p className="font-display text-lg font-semibold">{filteredCafes.length} Partner Cafés</p>
                <p className="text-[11px] text-muted-foreground">Community spaces in Pampanga</p>
              </div>
              <span className="text-[11px] text-muted-foreground font-medium">Sorted by distance</span>
            </div>

            <div className="mt-4 space-y-3">
              {filteredCafes.map((c) => (
                <Link
                  to="/cafe"
                  key={c.id}
                  onClick={() => setTenantId(c.id)}
                  className="flex items-center gap-3 p-2.5 rounded-2xl bg-secondary/50 border border-border/50 hover:border-primary/50 active:scale-98 transition"
                >
                  <img
                    src={getCafeCover(c.id)}
                    alt={c.name}
                    className="h-14 w-14 rounded-2xl object-cover shrink-0"
                    loading="lazy"
                    width={800}
                    height={600}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm truncate">{c.name}</p>
                    <p className="text-[11px] text-muted-foreground truncate">{c.distance ?? "0.8 km"} · {c.area}</p>
                    <p className="text-[10px] text-muted-foreground/80 truncate mt-0.5">{c.address}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-xs font-bold inline-flex items-center gap-0.5 text-clay">
                      <Star className="h-3 w-3 fill-current" /> {c.rating ?? 4.9}
                    </span>
                    <p className="text-[10px] text-primary font-semibold mt-1 flex items-center gap-0.5 justify-end">
                      Visit <ArrowRight className="h-2.5 w-2.5" />
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="h-6" />
    </AppLayout>
  );
}
