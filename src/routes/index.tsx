import { createFileRoute, Link } from "@tanstack/react-router";
import { Coffee, Store, ArrowRight, Sparkles } from "lucide-react";
import cafeHero from "@/assets/cafe-hero.jpg";
import cafe2 from "@/assets/cafe-2.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Kapéhan — Choose your view" },
      { name: "description", content: "Explore the Kapéhan PWA as a customer or as a café owner." },
    ],
  }),
  component: Welcome,
});

function Welcome() {
  return (
    <div className="min-h-screen bg-secondary/40">
      <div className="max-w-5xl mx-auto px-6 pt-14 pb-20">
        <div className="flex items-center gap-2 text-xs tracking-[0.3em] uppercase text-muted-foreground">
          <Sparkles className="h-3.5 w-3.5" /> Kapéhan PWA · Pampanga
        </div>
        <h1 className="font-display text-4xl md:text-5xl mt-3 leading-[1.05]">
          One platform.
          <br />
          <span className="italic text-muted-foreground">Two experiences.</span>
        </h1>
        <p className="text-sm text-muted-foreground mt-4 max-w-xl">
          A community coffee app for local Pampanga cafés. Explore both sides of the product — the
          customer experience and the multi-tenant owner console with a fully themable storefront.
        </p>

        <div className="grid md:grid-cols-2 gap-5 mt-10">
          <RoleCard
            to="/login/customer"
            tag="For Coffee Lovers"
            title="Customer App"
            blurb="Discover study-friendly cafés, earn loyalty stamps, and pre-order your brew."
            img={cafeHero}
          />
          <RoleCard
            to="/login/owner"
            tag="For Café Owners"
            title="Owner Console"
            blurb="Track sales, manage your menu, run promos, and theme your storefront."
            img={cafe2}
            icon="owner"
          />
        </div>

        <p className="text-[11px] text-muted-foreground/80 mt-8">
          Tip: open both in separate tabs to compare. Owners can switch tenants from the console
          header.
        </p>
      </div>
    </div>
  );
}

function RoleCard({
  to,
  tag,
  title,
  blurb,
  img,
  icon = "customer",
}: {
  to: "/login/customer" | "/login/owner";
  tag: string;
  title: string;
  blurb: string;
  img: string;
  icon?: "customer" | "owner";
}) {
  const Icon = icon === "owner" ? Store : Coffee;
  return (
    <Link to={to} className="group block rounded-3xl overflow-hidden bg-card shadow-lift relative">
      <div className="relative h-52">
        <img src={img} alt={title} className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
        <span className="absolute top-4 left-4 glass text-[10px] tracking-[0.25em] uppercase px-2.5 py-1 rounded-full">
          {tag}
        </span>
        <div className="absolute bottom-4 left-5 right-5 text-white flex items-end justify-between">
          <div>
            <h3 className="font-display text-2xl leading-tight">{title}</h3>
          </div>
          <div className="h-10 w-10 rounded-full bg-white/15 backdrop-blur grid place-items-center">
            <Icon className="h-4 w-4" />
          </div>
        </div>
      </div>
      <div className="p-5 flex items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground leading-relaxed">{blurb}</p>
        <span className="text-xs font-medium inline-flex items-center gap-1 text-foreground">
          Enter{" "}
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
