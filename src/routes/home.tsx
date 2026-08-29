import { createFileRoute, Link } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import { Search, MapPin, Bell, Wifi, Plug, Volume2, Star, ArrowRight } from "lucide-react";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useTheme } from "@/components/ThemeProvider";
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
          "Discover study-friendly cafés, earn loyalty stamps, and pre-order your favorite brew across Pampanga.",
      },
    ],
  }),
  component: Home,
});

const trending = [
  { name: "Spanish Latte", cafe: "Café Luma", price: "₱145", img: latte },
  { name: "Salted Caramel", cafe: "Brew & Co.", price: "₱160", img: macchiato },
  { name: "Hojicha Matcha", cafe: "Quiet Hours", price: "₱175", img: matcha },
];

const study = [
  { name: "Quiet Hours Café", area: "Angeles City", img: cafe3, rating: 4.9 },
  { name: "Slowbrew Studio", area: "San Fernando", img: cafe2, rating: 4.8 },
];

function Home() {
  const { tenant } = useTheme();

  return (
    <AppLayout>
      <div className="px-5 pt-6 pb-4 flex items-center justify-between">
        <div>
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <MapPin className="h-3 w-3" /> {tenant.area}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
            <span className="rounded-full bg-secondary/80 px-2 py-1 uppercase tracking-[0.25em]">
              Owner
            </span>
            <span>
              {tenant.name} · {tenant.area}
            </span>
          </div>
          <h1 className="font-display text-2xl mt-3">
            Magandang umaga, <span className="italic">Ana</span>
          </h1>
        </div>
        <button
          className="h-10 w-10 rounded-full bg-secondary grid place-items-center relative"
          aria-label="Notifications"
        >
          <Bell className="h-4.5 w-4.5" />
          <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-accent" />
        </button>
      </div>

      {/* Search */}
      <div className="px-5">
        <div className="flex items-center gap-2 bg-secondary rounded-full px-4 py-3 shadow-soft">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            placeholder="Search cafés, drinks, vibes…"
            className="bg-transparent outline-none text-sm flex-1 placeholder:text-muted-foreground"
          />
        </div>
      </div>

      {/* Featured café card */}
      <section className="px-5 mt-6">
        <div className="flex items-end justify-between mb-3">
          <h2 className="font-display text-xl">Featured café</h2>
          <Link to="/map" className="text-xs text-muted-foreground inline-flex items-center gap-1">
            See all <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
        <div className="relative">
          <Link to="/cafe" className="block rounded-3xl overflow-hidden shadow-lift bg-card">
            <div className="relative h-44">
              <img
                src={cafeHero}
                alt={`${tenant.name} interior`}
                className="h-full w-full object-cover"
                width={1280}
                height={896}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
              <span className="absolute top-3 left-3 glass text-xs px-2.5 py-1 rounded-full font-medium">
                Open · Closes 11 PM
              </span>
              <div className="absolute bottom-3 left-4 right-4 text-white">
                <p className="text-[11px] uppercase tracking-[0.2em] opacity-80">Editor's pick</p>
                <h3 className="font-display text-2xl mt-0.5">{tenant.name}</h3>
                <p className="text-xs opacity-90 flex items-center gap-2 mt-1">
                  <Star className="h-3 w-3 fill-current" /> 4.9 · 0.8 km away · {tenant.area}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4 px-4 py-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Wifi className="h-3.5 w-3.5" /> Strong WiFi
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Plug className="h-3.5 w-3.5" /> Outlets
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Volume2 className="h-3.5 w-3.5" /> Quiet
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* Promo banner */}
      <section className="px-5 mt-6">
        <div className="rounded-3xl p-5 bg-primary text-primary-foreground shadow-lift relative overflow-hidden">
          <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-accent/40 blur-2xl" />
          <p className="text-[11px] uppercase tracking-[0.25em] opacity-70">This week</p>
          <h3 className="font-display text-2xl mt-1 leading-tight">
            Buy 1, get 1<br />
            on Spanish Latte
          </h3>
          <p className="text-xs opacity-80 mt-2">Valid at 24 partner cafés across Pampanga</p>
          <button className="mt-4 bg-background text-foreground text-xs font-medium px-4 py-2 rounded-full">
            Redeem promo
          </button>
        </div>
      </section>

      {/* Trending drinks carousel */}
      <section className="mt-7">
        <div className="px-5 flex items-end justify-between mb-3">
          <h2 className="font-display text-xl">Trending drinks</h2>
          <span className="text-xs text-muted-foreground">This week</span>
        </div>
        <div className="flex gap-3 overflow-x-auto no-scrollbar px-5 pb-2 snap-x">
          {trending.map((d) => (
            <div
              key={d.name}
              className="snap-start shrink-0 w-40 rounded-2xl bg-card shadow-soft overflow-hidden"
            >
              <img
                src={d.img}
                alt={d.name}
                className="h-32 w-full object-cover"
                loading="lazy"
                width={800}
                height={800}
              />
              <div className="p-3">
                <p className="text-[11px] text-muted-foreground">{d.cafe}</p>
                <p className="font-medium text-sm mt-0.5 leading-tight">{d.name}</p>
                <p className="text-sm font-display mt-1.5">{d.price}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Study friendly */}
      <section className="px-5 mt-6">
        <div className="flex items-end justify-between mb-3">
          <h2 className="font-display text-xl">Study-friendly cafés</h2>
          <Link to="/map" className="text-xs text-muted-foreground">
            View map
          </Link>
        </div>
        <div className="space-y-3">
          {study.map((c) => (
            <Link
              to="/cafe"
              key={c.name}
              className="flex gap-3 bg-card rounded-2xl shadow-soft p-2.5 items-center"
            >
              <img
                src={c.img}
                alt={c.name}
                className="h-20 w-20 rounded-xl object-cover"
                loading="lazy"
                width={800}
                height={600}
              />
              <div className="flex-1">
                <p className="text-[11px] text-muted-foreground">{c.area}</p>
                <p className="font-display text-base leading-tight">{c.name}</p>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-secondary">WiFi</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-secondary">Outlets</span>
                  <span className="text-[10px] inline-flex items-center gap-0.5 text-muted-foreground">
                    <Star className="h-3 w-3 fill-current text-clay" /> {c.rating}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <div className="h-4" />
    </AppLayout>
  );
}
