import { createFileRoute, Link } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import { Search, MapPin, Bell, Wifi, Plug, Volume2, Star, ArrowRight, Flame, Sparkles, Coffee } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useTheme } from "@/components/ThemeProvider";
import { TENANTS, type Tenant } from "@/lib/tenants";
import { promoService, type PromoItem } from "@/services/promo.service";
import { menuService, type MenuItem } from "@/services/menu.service";
import { useAuth } from "@/lib/auth-context";
import cafeHero from "@/assets/cafe-hero.jpg";
import cafe2 from "@/assets/cafe-2.jpg";
import cafe3 from "@/assets/cafe-3.jpg";
import latte from "@/assets/drink-latte.jpg";
import macchiato from "@/assets/drink-macchiato.jpg";
import matcha from "@/assets/drink-matcha.jpg";

export const Route = createFileRoute("/home")({
  head: () => ({
    meta: [
      { title: "Kapéhan — Pampanga's community coffee app" },
      {
        name: "description",
        content:
          "Discover study-friendly cafés, explore specialty menus, and earn digital loyalty stamps across Pampanga.",
      },
    ],
  }),
  component: Home,
});

function getCafeCover(tenantId: string) {
  if (tenantId === "here") return cafe3;
  if (tenantId === "amand") return cafe2;
  return cafeHero;
}

function getItemImage(index: number, category?: string) {
  if (category?.toLowerCase().includes("tea") || category?.toLowerCase().includes("matcha")) {
    return matcha;
  }
  if (index % 2 === 0) return latte;
  return macchiato;
}

function Home() {
  const { tenant, setTenantId } = useTheme();
  const { user } = useAuth();
  const [promos, setPromos] = useState<PromoItem[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  // Load promos for featured café
  useEffect(() => {
    promoService.getPromos(tenant.id).then((items) => {
      setPromos(items.filter((p) => p.active));
    });
  }, [tenant.id]);

  // Load menu items for trending drinks
  useEffect(() => {
    menuService.getMenuItems(tenant.id).then((items) => {
      setMenuItems(items);
    });
  }, [tenant.id]);

  const activePromo = promos[0] ?? {
    id: "default-promo",
    title: "Buy 1 Get 1 · Spanish Latte",
    subtitle: "Ends Sunday · Valid on 16oz drinks",
    details: "Valid at partner cafés across Pampanga.",
  };

  const featuredCafes = useMemo(() => {
    if (!searchQuery.trim()) return TENANTS;
    const q = searchQuery.toLowerCase();
    return TENANTS.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.area.toLowerCase().includes(q) ||
        t.tags?.some((tag) => tag.toLowerCase().includes(q)),
    );
  }, [searchQuery]);

  const greetingName = user?.name ? user.name.split(" ")[0] : "Coffee Lover";

  return (
    <AppLayout>
      {/* Header */}
      <div className="px-5 pt-6 pb-4 flex items-center justify-between">
        <div>
          <p className="text-xs text-muted-foreground flex items-center gap-1 font-medium">
            <MapPin className="h-3 w-3 text-primary" /> {tenant.area} · Pampanga
          </p>
          <h1 className="font-display text-2xl mt-1.5">
            Magandang araw, <span className="italic text-primary">{greetingName}</span>
          </h1>
        </div>
        <Link
          to="/settings"
          className="h-10 w-10 rounded-full bg-secondary grid place-items-center relative shadow-soft active:scale-95 transition"
          aria-label="Profile"
        >
          <div className="h-8 w-8 rounded-full bg-primary/10 grid place-items-center text-primary font-bold text-xs">
            {greetingName.charAt(0)}
          </div>
        </Link>
      </div>

      {/* Search Input */}
      <div className="px-5">
        <div className="flex items-center gap-2.5 bg-secondary/80 rounded-full px-4 py-3 shadow-soft border border-border/40 focus-within:border-primary/60 transition">
          <Search className="h-4 w-4 text-muted-foreground shrink-0" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search cafés, drinks, vibes (e.g. Angeles, study)…"
            className="bg-transparent outline-none text-xs flex-1 placeholder:text-muted-foreground"
          />
        </div>
      </div>

      {/* Featured Café Card (Dynamic Storefront link) */}
      <section className="px-5 mt-6">
        <div className="flex items-end justify-between mb-3">
          <div>
            <h2 className="font-display text-xl">Featured Café</h2>
            <p className="text-[11px] text-muted-foreground">Community partner in {tenant.area}</p>
          </div>
          <Link to="/map" className="text-xs text-muted-foreground inline-flex items-center gap-1 font-medium hover:text-foreground transition">
            See all <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
        <div className="relative">
          <Link to="/cafe" className="block rounded-3xl overflow-hidden shadow-lift bg-card border border-border/60 active:scale-98 transition">
            <div className="relative h-44">
              <img
                src={getCafeCover(tenant.id)}
                alt={`${tenant.name} interior`}
                className="h-full w-full object-cover"
                width={1280}
                height={896}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
              <span className="absolute top-3 left-3 glass text-[10px] px-2.5 py-1 rounded-full font-semibold uppercase tracking-wider">
                Open · Closes 11 PM
              </span>
              <div className="absolute bottom-3 left-4 right-4 text-white">
                <p className="text-[10px] uppercase tracking-[0.25em] opacity-80 font-semibold">Community Partner</p>
                <h3 className="font-display text-2xl mt-0.5">{tenant.name}</h3>
                <p className="text-xs opacity-90 flex items-center gap-2 mt-1">
                  <Star className="h-3 w-3 fill-current text-clay" /> {tenant.rating ?? 4.9} · {tenant.distance ?? "0.8 km away"} · {tenant.area}
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between px-4 py-3 text-xs text-muted-foreground">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <Wifi className="h-3.5 w-3.5 text-primary" /> Fast WiFi
                </span>
                <span className="inline-flex items-center gap-1">
                  <Plug className="h-3.5 w-3.5 text-primary" /> Outlets
                </span>
                <span className="inline-flex items-center gap-1">
                  <Volume2 className="h-3.5 w-3.5 text-primary" /> Quiet
                </span>
              </div>
              <span className="text-[11px] font-bold text-foreground inline-flex items-center gap-1">
                View Menu <ArrowRight className="h-3 w-3" />
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* Owner Managed Promo Banner */}
      <section className="px-5 mt-6">
        <Link to="/cafe" className="block rounded-3xl p-5 bg-gradient-to-br from-primary to-bean text-primary-foreground shadow-lift relative overflow-hidden active:scale-98 transition">
          <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-accent/30 blur-2xl" />
          <div className="flex items-center gap-1 text-[10px] uppercase tracking-[0.25em] opacity-75 font-bold">
            <Flame className="h-3 w-3 text-accent" /> Featured Café Promo
          </div>
          <h3 className="font-display text-2xl mt-1 leading-tight">{activePromo.title}</h3>
          <p className="text-xs opacity-85 mt-1">{activePromo.subtitle}</p>
          <div className="mt-4 flex items-center justify-between">
            <span className="bg-white text-primary text-xs font-bold px-4 py-1.5 rounded-full shadow-soft">
              View at {tenant.name}
            </span>
            <span className="text-[11px] opacity-75">Managed by owner</span>
          </div>
        </Link>
      </section>

      {/* Live Menu Items Carousel (Managed by Café Owner) */}
      <section className="mt-7">
        <div className="px-5 flex items-end justify-between mb-3">
          <div>
            <h2 className="font-display text-xl">Trending Handcrafted Drinks</h2>
            <p className="text-[11px] text-muted-foreground">Crafted live at {tenant.name}</p>
          </div>
          <Link to="/cafe" className="text-xs text-muted-foreground font-medium hover:text-foreground">
            Full Menu
          </Link>
        </div>
        <div className="flex gap-3 overflow-x-auto no-scrollbar px-5 pb-2 snap-x">
          {menuItems.slice(0, 5).map((d, idx) => (
            <Link
              to="/cafe"
              key={d.id || d.name}
              className="snap-start shrink-0 w-40 rounded-2xl bg-card shadow-soft overflow-hidden border border-border/50 active:scale-98 transition"
            >
              <img
                src={getItemImage(idx, d.category)}
                alt={d.name}
                className="h-32 w-full object-cover"
                loading="lazy"
                width={800}
                height={800}
              />
              <div className="p-3">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">{d.category || tenant.name}</p>
                <p className="font-semibold text-xs mt-0.5 leading-tight truncate">{d.name}</p>
                <p className="text-sm font-display font-bold mt-1.5 text-primary">{d.price}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Partner Cafés Directory */}
      <section className="px-5 mt-6">
        <div className="flex items-end justify-between mb-3">
          <div>
            <h2 className="font-display text-xl">Partner Cafés</h2>
            <p className="text-[11px] text-muted-foreground">Study & work friendly spaces</p>
          </div>
          <Link to="/map" className="text-xs text-muted-foreground font-medium hover:text-foreground">
            View on Map
          </Link>
        </div>
        <div className="space-y-3">
          {featuredCafes.map((c) => (
            <button
              type="button"
              key={c.id}
              onClick={() => {
                setTenantId(c.id);
              }}
              className={`w-full flex gap-3 bg-card rounded-2xl shadow-soft p-3 items-center text-left border transition active:scale-98 ${
                c.id === tenant.id ? "border-primary/80 ring-1 ring-primary/30" : "border-border/60"
              }`}
            >
              <img
                src={getCafeCover(c.id)}
                alt={c.name}
                className="h-20 w-20 rounded-xl object-cover shrink-0"
                loading="lazy"
                width={800}
                height={600}
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">{c.area}</p>
                  {c.id === tenant.id && (
                    <span className="text-[9px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-bold">
                      Selected
                    </span>
                  )}
                </div>
                <p className="font-display text-base leading-tight truncate mt-0.5">{c.name}</p>
                <p className="text-[11px] text-muted-foreground truncate mt-0.5">{c.address || c.location}</p>
                <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-secondary font-medium">WiFi</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-secondary font-medium">Outlets</span>
                  <span className="text-[10px] inline-flex items-center gap-0.5 text-muted-foreground font-semibold">
                    <Star className="h-3 w-3 fill-current text-clay" /> {c.rating ?? 4.9}
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Quick Loyalty CTA */}
      <section className="px-5 mt-6 mb-2">
        <Link
          to="/loyalty"
          className="flex items-center justify-between rounded-3xl bg-secondary/80 border border-border p-4 shadow-soft active:scale-98 transition"
        >
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-primary text-primary-foreground grid place-items-center">
              <Coffee className="h-5 w-5" />
            </div>
            <div>
              <p className="font-display text-sm font-semibold">Digital Loyalty Stamps</p>
              <p className="text-[11px] text-muted-foreground">Scan counter QR signs & earn free drinks</p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-muted-foreground" />
        </Link>
      </section>

      <div className="h-6" />
    </AppLayout>
  );
}
