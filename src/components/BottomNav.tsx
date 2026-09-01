import { Link, useRouterState } from "@tanstack/react-router";
import {
  Home,
  Map,
  QrCode,
  BarChart3,
  Megaphone,
  Settings,
  Menu,
} from "lucide-react";

const customer = [
  { to: "/home", label: "Home", icon: Home },
  { to: "/map", label: "Discover", icon: Map },
  { to: "/loyalty", label: "Loyalty", icon: QrCode },
  { to: "/settings", label: "Theme", icon: Settings },
] as const;

const owner = [
  { to: "/owner", label: "Stats", icon: BarChart3 },
  { to: "/owner/promos", label: "Promos", icon: Megaphone },
  { to: "/owner/menus", label: "Menus", icon: Menu },
  { to: "/owner/loyalty", label: "QR Studio", icon: QrCode },
  { to: "/owner/settings", label: "Theme", icon: Settings },
] as const;

export function BottomNav({ variant }: { variant: "customer" | "owner" }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const items = variant === "owner" ? owner : customer;

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 px-3 pt-2 pointer-events-none"
      style={{
        paddingBottom: "max(0.75rem, calc(env(safe-area-inset-bottom) + 0.35rem))",
      }}
    >
      <div className="mx-auto max-w-[440px] pointer-events-auto glass rounded-full border border-border/70 shadow-lift px-2 py-1.5 flex items-center justify-between gap-1">
        {items.map(({ to, label, icon: Icon }) => {
          const active = to === "/owner" ? path === "/owner" : path.startsWith(to);
          return (
            <Link
              key={to}
              to={to as string}
              className={`flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-full text-[9px] sm:text-[10px] font-medium transition-all select-none active:scale-95 touch-manipulation ${
                active
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/40"
              }`}
              aria-label={label}
            >
              <Icon className="h-4 w-4 shrink-0" strokeWidth={active ? 2.3 : 1.8} />
              <span className="truncate max-w-full text-center leading-tight">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
