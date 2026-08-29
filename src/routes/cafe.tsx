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
} from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import cafeHero from "@/assets/cafe-hero.jpg";
import latte from "@/assets/drink-latte.jpg";
import macchiato from "@/assets/drink-macchiato.jpg";
import matcha from "@/assets/drink-matcha.jpg";

export const Route = createFileRoute("/cafe")({
  head: () => ({ meta: [{ title: "Café Luma · Kapéhan" }] }),
  component: CafePage,
});

const amenities = [
  { icon: Wifi, label: "Strong WiFi" },
  { icon: Plug, label: "Power outlets" },
  { icon: Volume2, label: "Quiet space" },
  { icon: Snowflake, label: "Air-conditioned" },
];

const menu = [
  { name: "Spanish Latte", price: "₱145", img: latte },
  { name: "Salted Caramel", price: "₱160", img: macchiato },
  { name: "Hojicha Matcha", price: "₱175", img: matcha },
];

function CafePage() {
  const { tenant } = useTheme();

  return (
    <AppLayout>
      {/* Cover */}
      <div className="relative h-64 -mt-0">
        <img
          src={cafeHero}
          alt="Café Luma"
          className="h-full w-full object-cover"
          width={1280}
          height={896}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/10 to-black/30" />
        <div className="absolute top-5 left-5 right-5 flex items-center justify-between">
          <Link
            to="/home"
            className="h-10 w-10 rounded-full glass grid place-items-center"
            aria-label="Back"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="flex gap-2">
            <button
              className="h-10 w-10 rounded-full glass grid place-items-center"
              aria-label="Share"
            >
              <Share2 className="h-4 w-4" />
            </button>
            <button
              className="h-10 w-10 rounded-full glass grid place-items-center"
              aria-label="Save"
            >
              <Heart className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="px-5 -mt-10 relative">
        <div className="bg-card rounded-3xl shadow-lift p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                Specialty · {tenant.area}
              </p>
              <h1 className="font-display text-3xl mt-1 leading-tight">{tenant.name}</h1>
            </div>
            <span className="text-[11px] px-2.5 py-1 rounded-full bg-accent/20 text-accent-foreground font-medium">
              Open
            </span>
          </div>
          <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Star className="h-3.5 w-3.5 fill-current text-clay" /> 4.9 (320)
            </span>
            <span>·</span>
            <span>₱₱</span>
            <span>·</span>
            <span>0.8 km</span>
          </div>

          <p className="text-sm text-muted-foreground mt-3 leading-relaxed">
            A slow, golden-hour corner serving single-origin pour-overs and house-made ube
            cheesecake. Built for long study sessions.
          </p>

          <div className="grid grid-cols-4 gap-2 mt-5">
            {amenities.map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex flex-col items-center gap-1.5 rounded-2xl bg-secondary py-3"
              >
                <Icon className="h-4 w-4" />
                <span className="text-[10px] text-center leading-tight px-1">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Loyalty card */}
      <section className="px-5 mt-5">
        <div className="rounded-3xl bg-primary text-primary-foreground p-5 shadow-lift relative overflow-hidden">
          <div className="absolute -bottom-10 -right-10 h-40 w-40 rounded-full bg-clay/40 blur-2xl" />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-[0.25em] opacity-70">Loyalty</p>
              <p className="font-display text-lg mt-1">Buy 9, get 1 free</p>
            </div>
            <Coffee className="h-5 w-5 opacity-80" />
          </div>
          <div className="grid grid-cols-5 gap-2 mt-4">
            {Array.from({ length: 10 }).map((_, i) => {
              const filled = i < 6;
              const isReward = i === 9;
              return (
                <div
                  key={i}
                  className={`aspect-square rounded-full border grid place-items-center text-[10px] ${
                    filled
                      ? "bg-cream text-bean border-cream"
                      : isReward
                        ? "border-accent text-accent"
                        : "border-primary-foreground/30 text-primary-foreground/40"
                  }`}
                >
                  {isReward ? "★" : filled ? "✓" : i + 1}
                </div>
              );
            })}
          </div>
          <p className="text-[11px] opacity-70 mt-3">3 more cups until your free brew</p>
        </div>
      </section>

      {/* Menu */}
      <section className="px-5 mt-6">
        <div className="flex items-end justify-between mb-3">
          <h2 className="font-display text-xl">Menu preview</h2>
          <span className="text-xs text-muted-foreground">12 items</span>
        </div>
        <div className="space-y-3">
          {menu.map((m) => (
            <div
              key={m.name}
              className="flex items-center gap-3 bg-card rounded-2xl shadow-soft p-2.5"
            >
              <img
                src={m.img}
                alt={m.name}
                className="h-16 w-16 rounded-xl object-cover"
                loading="lazy"
                width={800}
                height={800}
              />
              <div className="flex-1">
                <p className="font-medium text-sm">{m.name}</p>
                <p className="text-[11px] text-muted-foreground">Signature · Hot or iced</p>
              </div>
              <span className="font-display text-base">{m.price}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Pre-order CTA */}
      <div className="px-5 mt-6 mb-2">
        <Link
          to="/order"
          className="block w-full text-center bg-primary text-primary-foreground rounded-full py-4 text-sm font-medium shadow-lift"
        >
          Pre-order for pickup
        </Link>
      </div>
    </AppLayout>
  );
}
