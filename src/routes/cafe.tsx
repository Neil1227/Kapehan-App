import { createFileRoute, Link } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import {
  ArrowLeft,
  Heart,
  Share2,
  Wifi,
  Plug,
  Volume2,
  Snowflake,
  Star,
  Coffee,
  QrCode,
  Sparkles,
  MapPin,
  Clock,
  Phone,
  Tag,
  Flame,
  CheckCircle2,
} from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import { loadCampaignsForTenant } from "@/lib/campaigns";
import { menuService, type MenuItem } from "@/services/menu.service";
import { promoService, type PromoItem } from "@/services/promo.service";
import cafeHero from "@/assets/cafe-hero.jpg";
import cafe2 from "@/assets/cafe-2.jpg";
import cafe3 from "@/assets/cafe-3.jpg";
import latte from "@/assets/drink-latte.jpg";
import macchiato from "@/assets/drink-macchiato.jpg";
import matcha from "@/assets/drink-matcha.jpg";
import { useEffect, useMemo, useState } from "react";

export const Route = createFileRoute("/cafe")({
  head: () => ({ meta: [{ title: "Café Storefront · Kapéhan" }] }),
  component: CafePage,
});

const defaultAmenities = [
  { icon: Wifi, label: "Strong WiFi" },
  { icon: Plug, label: "Power outlets" },
  { icon: Volume2, label: "Quiet space" },
  { icon: Snowflake, label: "Air-conditioned" },
];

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

function CafePage() {
  const { tenant, setTenantId } = useTheme();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [promos, setPromos] = useState<PromoItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>("All");

  // Support ?tenant=luma from QR scans
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const queryTenant = params.get("tenant");
      if (queryTenant && queryTenant !== tenant.id) {
        setTenantId(queryTenant);
      }
    }
  }, [setTenantId, tenant.id]);

  // Load live/seeded menu items
  useEffect(() => {
    let unsubscribe = () => {};
    menuService.getMenuItems(tenant.id).then((items) => {
      setMenuItems(items);
    });
    try {
      unsubscribe = menuService.subscribeToMenuItems(tenant.id, (items) => {
        setMenuItems(items);
      });
    } catch {
      // offline fallback
    }
    return () => unsubscribe();
  }, [tenant.id]);

  // Load live/seeded promos
  useEffect(() => {
    let unsubscribe = () => {};
    promoService.getPromos(tenant.id).then((items) => {
      setPromos(items.filter((p) => p.active));
    });
    try {
      unsubscribe = promoService.subscribeToPromos(tenant.id, (items) => {
        setPromos(items.filter((p) => p.active));
      });
    } catch {
      // offline fallback
    }
    return () => unsubscribe();
  }, [tenant.id]);

  const campaigns = useMemo(() => loadCampaignsForTenant(tenant.id), [tenant.id]);
  const activeCampaign = campaigns[0] ?? {
    id: "default",
    name: "Buy 9, get 1 free",
    reward: "Free Specialty Drink",
  };

  const categories = useMemo(() => {
    const cats = Array.from(new Set(menuItems.map((m) => m.category || "Drinks")));
    return ["All", ...cats];
  }, [menuItems]);

  const filteredMenu = useMemo(() => {
    if (activeCategory === "All") return menuItems;
    return menuItems.filter((m) => m.category === activeCategory);
  }, [menuItems, activeCategory]);

  const coverImage = getCafeCover(tenant.id);

  return (
    <AppLayout>
      {/* Cover Header */}
      <div className="relative h-64 -mt-0">
        <img
          src={coverImage}
          alt={tenant.name}
          className="h-full w-full object-cover"
          width={1280}
          height={896}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/10 to-black/40" />
        <div className="absolute top-5 left-5 right-5 flex items-center justify-between">
          <Link
            to="/home"
            className="h-10 w-10 rounded-full glass grid place-items-center active:scale-95 transition"
            aria-label="Back"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="flex gap-2">
            <button
              type="button"
              className="h-10 w-10 rounded-full glass grid place-items-center active:scale-95 transition"
              aria-label="Share"
            >
              <Share2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              className="h-10 w-10 rounded-full glass grid place-items-center active:scale-95 transition"
              aria-label="Save"
            >
              <Heart className="h-4 w-4 text-red-400" />
            </button>
          </div>
        </div>
      </div>

      {/* Café Overview Card */}
      <div className="px-5 -mt-10 relative">
        <div className="bg-card rounded-3xl shadow-lift p-5 border border-border/60">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground font-semibold">
                Specialty · {tenant.area}
              </p>
              <h1 className="font-display text-3xl mt-1 leading-tight">{tenant.name}</h1>
            </div>
            <span className="text-[11px] px-2.5 py-1 rounded-full bg-accent/20 text-accent-foreground font-semibold">
              Open Now
            </span>
          </div>

          <div className="flex items-center gap-2.5 mt-2 text-xs text-muted-foreground flex-wrap">
            <span className="inline-flex items-center gap-1 font-semibold text-foreground">
              <Star className="h-3.5 w-3.5 fill-current text-clay" /> {tenant.rating ?? 4.9} ({tenant.reviewsCount ?? 320})
            </span>
            <span>·</span>
            <span className="font-semibold">{tenant.priceLevel ?? "₱₱"}</span>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3 text-primary" /> {tenant.distance ?? "0.8 km"}
            </span>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" /> {tenant.hours ?? "7:00 AM – 11:00 PM"}
            </span>
          </div>

          <p className="text-xs text-muted-foreground mt-3 leading-relaxed">
            {tenant.description ??
              "A serene specialty coffee corner in Pampanga serving artisan pour-overs and signature handcrafted espresso."}
          </p>

          <p className="text-[11px] text-muted-foreground/90 mt-2 flex items-center gap-1">
            <MapPin className="h-3 w-3 shrink-0 text-primary" />
            <span>{tenant.address ?? tenant.location ?? "Pampanga"}</span>
          </p>

          {/* Amenities */}
          <div className="grid grid-cols-4 gap-2 mt-4">
            {defaultAmenities.map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex flex-col items-center gap-1.5 rounded-2xl bg-secondary/70 py-2.5"
              >
                <Icon className="h-4 w-4 text-primary" />
                <span className="text-[10px] text-center font-medium leading-tight px-1">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Active Promos Banner (Managed by Café Owner) */}
      {promos.length > 0 && (
        <section className="px-5 mt-5">
          <div className="rounded-3xl p-5 bg-gradient-to-br from-primary to-primary/90 text-primary-foreground shadow-lift relative overflow-hidden">
            <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-accent/30 blur-2xl" />
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.25em] opacity-80 font-bold">
              <Flame className="h-3.5 w-3.5 text-accent" /> Active Storefront Promo
            </div>
            <h3 className="font-display text-2xl mt-1.5 leading-tight">{promos[0].title}</h3>
            <p className="text-xs opacity-90 mt-1">{promos[0].details || promos[0].subtitle}</p>
            <div className="mt-3 flex items-center justify-between text-[11px]">
              <span className="bg-white/15 backdrop-blur px-2.5 py-1 rounded-full font-medium">
                {promos[0].subtitle}
              </span>
              <span className="opacity-75">Managed by {tenant.name}</span>
            </div>
          </div>
        </section>
      )}

      {/* Digital Loyalty Campaign Card (Managed by Café Owner) */}
      <section className="px-5 mt-5">
        <div className="rounded-3xl bg-card border border-border/80 p-5 shadow-lift relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground font-bold">
                Counter Loyalty Reward
              </p>
              <p className="font-display text-lg mt-0.5">{activeCampaign.name}</p>
            </div>
            <div className="h-10 w-10 rounded-2xl bg-primary/10 grid place-items-center text-primary">
              <Coffee className="h-5 w-5" />
            </div>
          </div>

          <div className="grid grid-cols-5 gap-2 mt-4">
            {Array.from({ length: 10 }).map((_, i) => {
              const filled = i < 7;
              const isReward = i === 9;
              return (
                <div
                  key={i}
                  className={`aspect-square rounded-2xl border grid place-items-center text-[10px] transition ${
                    filled
                      ? "bg-primary text-primary-foreground border-primary font-bold shadow-sm"
                      : isReward
                        ? "border-accent text-accent border-dashed font-bold"
                        : "border-border bg-secondary/40 text-muted-foreground"
                  }`}
                >
                  {isReward ? "★" : filled ? "✓" : i + 1}
                </div>
              );
            })}
          </div>

          <div className="mt-3 flex items-center justify-between text-[11px] text-muted-foreground">
            <span>
              Reward: <strong className="text-foreground">{activeCampaign.reward}</strong>
            </span>
            <span className="inline-flex items-center gap-1 text-primary font-semibold">
              <Sparkles className="h-3 w-3" /> 3 stamps to reward
            </span>
          </div>
        </div>
      </section>

      {/* Live Menu Section (Managed by Café Owner) */}
      <section className="px-5 mt-6">
        <div className="flex items-end justify-between mb-3">
          <div>
            <h2 className="font-display text-xl">Café Menu</h2>
            <p className="text-xs text-muted-foreground">Live items managed by {tenant.name}</p>
          </div>
          <span className="text-xs text-muted-foreground">{filteredMenu.length} items</span>
        </div>

        {/* Category Filter Chips */}
        {categories.length > 1 && (
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 mb-3">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                  activeCategory === cat
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-secondary text-muted-foreground hover:text-foreground"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {/* Menu Items List */}
        <div className="space-y-3">
          {filteredMenu.map((m, idx) => (
            <div
              key={m.id || m.name}
              className="flex items-center gap-3 bg-card rounded-2xl shadow-soft p-3 border border-border/50"
            >
              <img
                src={getItemImage(idx, m.category)}
                alt={m.name}
                className="h-16 w-16 rounded-xl object-cover"
                loading="lazy"
                width={800}
                height={800}
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="font-semibold text-sm truncate">{m.name}</p>
                  {m.available === false && (
                    <span className="text-[9px] bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300 px-1.5 py-0.5 rounded font-bold">
                      Sold out
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 mt-0.5 text-[11px] text-muted-foreground flex-wrap">
                  <span>{m.category || "Beverage"}</span>
                  {m.temperatures && m.temperatures.length > 0 && (
                    <>
                      <span>·</span>
                      <span className="capitalize">{m.temperatures.join(" / ")}</span>
                    </>
                  )}
                  {m.sizes && m.sizes.length > 0 && (
                    <>
                      <span>·</span>
                      <span>{m.sizes.join(", ")}</span>
                    </>
                  )}
                </div>
              </div>
              <span className="font-display text-base font-semibold shrink-0 text-foreground">
                {m.price}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Loyalty & Scan CTA */}
      <div className="px-5 mt-6 mb-2">
        <Link
          to="/loyalty"
          className="flex items-center justify-center gap-2 w-full text-center bg-primary text-primary-foreground rounded-full py-4 text-sm font-semibold shadow-lift active:scale-98 transition"
        >
          <QrCode className="h-4 w-4" /> Open Loyalty Wallet & Scanner
        </Link>
      </div>

      <div className="h-6" />
    </AppLayout>
  );
}
