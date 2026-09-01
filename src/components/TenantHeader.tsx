import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronDown, ArrowLeftRight, Palette } from "lucide-react";
import { useState } from "react";
import { useTheme } from "@/components/ThemeProvider";
import { TENANTS } from "@/lib/tenants";

export function TenantHeader({ subtitle }: { subtitle: string }) {
  const { tenant, setTenantId } = useTheme();
  const [open, setOpen] = useState(false);
  const path = useRouterState({ select: (s) => s.location.pathname });

  return (
    <div className="px-4 sm:px-5 pt-5 pb-2 flex flex-col gap-2 relative">
      <div className="flex items-start justify-between gap-2 sm:gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
            Owner · {subtitle}
          </p>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="font-display text-xl sm:text-2xl leading-tight inline-flex items-center gap-1 mt-0.5 text-left truncate max-w-full hover:opacity-85 transition"
          >
            <span className="truncate">{tenant.name}</span>
            <ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
          </button>
          <p className="text-[10px] sm:text-[11px] text-muted-foreground mt-0.5 truncate">
            {tenant.area} · Pampanga
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
          <Link
            to="/home"
            className="h-8 sm:h-9 px-2.5 sm:px-3 rounded-full bg-secondary text-[10px] sm:text-[11px] font-medium inline-flex items-center gap-1 active:scale-95 transition hover:bg-secondary/80"
            title="Switch to customer view"
          >
            <ArrowLeftRight className="h-3 w-3" />
            <span className="hidden xs:inline sm:inline">Customer</span>
          </Link>
          <Link
            to="/owner/settings"
            className="h-8 w-8 sm:h-9 sm:w-9 rounded-full bg-secondary grid place-items-center active:scale-95 transition hover:bg-secondary/80"
            title="Storefront theme"
          >
            <Palette className="h-3.5 w-3.5" />
          </Link>
          <Link
            to="/owner/profile"
            className="h-8 w-8 sm:h-9 sm:w-9 rounded-full bg-primary text-primary-foreground grid place-items-center font-display text-xs sm:text-sm font-bold shadow-soft active:scale-95 transition"
            title="Owner profile"
          >
            {tenant.initial}
          </Link>
        </div>
      </div>

      {open && (
        <div className="absolute left-4 right-4 sm:left-5 sm:right-5 top-[84px] z-50 rounded-2xl bg-card shadow-lift border border-border/80 p-1.5 animate-in fade-in zoom-in-95">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground px-3 pt-2 pb-1 font-semibold">
            Switch Café Tenant
          </p>
          {TENANTS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTenantId(t.id);
                setOpen(false);
              }}
              className={`w-full text-left px-3 py-2 rounded-xl flex items-center gap-2.5 transition ${
                tenant.id === t.id ? "bg-secondary text-foreground" : "hover:bg-secondary/60 text-muted-foreground"
              }`}
            >
              <span
                className="h-7 w-7 rounded-full grid place-items-center text-[11px] font-display font-bold shadow-sm"
                style={{ background: t.theme.primary, color: "#fff" }}
              >
                {t.initial}
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-xs font-semibold leading-tight text-foreground truncate">{t.name}</span>
                <span className="block text-[10px] text-muted-foreground truncate">{t.area}</span>
              </span>
              {tenant.id === t.id && (
                <span className="text-[9px] uppercase tracking-wider bg-primary/10 text-primary font-bold px-2 py-0.5 rounded-full">
                  Active
                </span>
              )}
            </button>
          ))}
          <p className="text-[9px] text-muted-foreground px-3 py-2 text-center border-t border-border/50 mt-1">
            Multi-tenant · Each café maintains its own branding
          </p>
        </div>
      )}
      <span className="sr-only">{path}</span>
    </div>
  );
}
