import { Link, useRouterState } from "@tanstack/react-router";
import {
  Home,
  Map,
  QrCode,
  ShoppingBag,
  BarChart3,
  ClipboardList,
  Megaphone,
  Settings,
  Menu,
} from "lucide-react";

const customer = [
  { to: "/home", label: "Home", icon: Home },
  { to: "/map", label: "Map", icon: Map },
  { to: "/loyalty", label: "Loyalty", icon: QrCode },
  { to: "/order", label: "Order", icon: ShoppingBag },
  { to: "/settings", label: "Theme", icon: Settings },
] as const;

const owner = [
  { to: "/owner", label: "Stats", icon: BarChart3 },
  { to: "/owner/orders", label: "Orders", icon: ClipboardList },
  { to: "/owner/promos", label: "Promos", icon: Megaphone },
  { to: "/owner/menus", label: "Menus", icon: Menu },
  { to: "/owner/loyalty", label: "QR", icon: QrCode },
] as const;

export function BottomNav({ variant }: { variant: "customer" | "owner" }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const items = variant === "owner" ? owner : customer;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 px-3 pb-3 pt-2">
      <div className="mx-auto max-w-[440px] glass rounded-full border border-border/60 shadow-lift px-2 py-1.5 flex items-center gap-1">
        {items.map(({ to, label, icon: Icon }) => {
          const active = to === "/owner" ? path === "/owner" : path.startsWith(to);
          return (
            <Link
              key={to}
              to={to as string}
              className={`flex-1 flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-full text-[9px] transition-colors ${
                active ? "bg-primary text-primary-foreground" : "text-muted-foreground"
              }`}
              aria-label={label}
            >
              <Icon className="h-[16px] w-[16px]" strokeWidth={active ? 2.2 : 1.8} />
              <span className="font-medium tracking-wide truncate">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
