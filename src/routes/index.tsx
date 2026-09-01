import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Coffee, Store, ArrowRight, Sparkles, LogOut, UserCheck } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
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
  const { user, isAuthenticated, role, logout } = useAuth();
  const navigate = useNavigate();

  const customerTarget = isAuthenticated && role === "customer" ? "/home" : "/login/customer";
  const ownerTarget = isAuthenticated && role === "owner" ? "/owner" : "/login/owner";

  return (
    <div className="min-h-[100dvh] w-full bg-secondary/40 overflow-y-auto">
      <div className="max-w-5xl mx-auto px-5 sm:px-6 pt-8 sm:pt-14 pb-16 sm:pb-20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs tracking-[0.3em] uppercase text-muted-foreground font-semibold">
            <Sparkles className="h-3.5 w-3.5 text-primary" /> Kapéhan PWA · Pampanga
          </div>

          {/* Active session & switch account chip */}
          {isAuthenticated && user && (
            <div className="flex items-center gap-2 bg-card border border-border/80 rounded-full px-3 py-1.5 shadow-sm text-xs">
              <UserCheck className="h-3.5 w-3.5 text-emerald-600" />
              <span className="text-muted-foreground">
                Signed in as <strong className="text-foreground">{user.name}</strong> ({role})
              </span>
              <button
                type="button"
                onClick={async () => {
                  await logout();
                }}
                className="ml-1 text-[11px] font-semibold text-destructive hover:underline inline-flex items-center gap-0.5"
                title="Sign out of current account"
              >
                <LogOut className="h-3 w-3" /> Sign out
              </button>
            </div>
          )}
        </div>

        <h1 className="font-display text-4xl md:text-5xl mt-4 leading-[1.05]">
          One platform.
          <br />
          <span className="italic text-muted-foreground">Two experiences.</span>
        </h1>
        <p className="text-sm text-muted-foreground mt-4 max-w-xl leading-relaxed">
          A community coffee app for local Pampanga cafés. Explore both sides of the product — the
          customer loyalty experience and the multi-tenant owner console.
        </p>

        <div className="grid md:grid-cols-2 gap-5 mt-8">
          <RoleCard
            to={customerTarget}
            tag="For Coffee Lovers"
            title="Customer App"
            blurb="Discover study-friendly cafés, explore menus, and collect digital loyalty stamps."
            img={cafeHero}
            badgeText={isAuthenticated && role === "customer" ? "Continue as Customer →" : "Sign In / Register"}
          />
          <RoleCard
            to={ownerTarget}
            tag="For Café Owners"
            title="Owner Console"
            blurb="Manage your menu, generate counter QR codes, run promos, and customize your storefront."
            img={cafe2}
            icon="owner"
            badgeText={isAuthenticated && role === "owner" ? "Open Console →" : "Sign In / Register"}
          />
        </div>

        <p className="text-[11px] text-muted-foreground/80 mt-8">
          Tip: You can switch between customer and owner accounts at any time from the settings screen.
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
  badgeText = "Enter",
}: {
  to: string;
  tag: string;
  title: string;
  blurb: string;
  img: string;
  icon?: "customer" | "owner";
  badgeText?: string;
}) {
  const Icon = icon === "owner" ? Store : Coffee;
  return (
    <Link to={to} className="group block rounded-3xl overflow-hidden bg-card shadow-lift relative border border-border/60 active:scale-98 transition">
      <div className="relative h-52">
        <img src={img} alt={title} className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
        <span className="absolute top-4 left-4 glass text-[10px] tracking-[0.25em] uppercase px-2.5 py-1 rounded-full font-semibold">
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
        <span className="text-xs font-semibold inline-flex items-center gap-1 text-primary shrink-0">
          {badgeText}{" "}
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
