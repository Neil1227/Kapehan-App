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
    <div className="px-5 pt-6 flex flex-col gap-3 relative">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
            Owner · {subtitle}
          </p>
          <button
            onClick={() => setOpen((v) => !v)}
            className="font-display text-2xl leading-tight inline-flex items-center gap-1.5"
          >
            {tenant.name}
            <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} />
          </button>
          <p className="text-[11px] text-muted-foreground mt-2">
            {tenant.name} · {tenant.area}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/home"
            className="h-9 px-3 rounded-full bg-secondary text-[11px] inline-flex items-center gap-1.5"
            title="Switch to customer view"
          >
            <ArrowLeftRight className="h-3 w-3" /> Customer
          </Link>
          <Link
            to="/owner/settings"
            className="h-9 w-9 rounded-full bg-secondary grid place-items-center"
            title="Storefront theme"
          >
            <Palette className="h-3.5 w-3.5" />
          </Link>
          <Link
            to="/owner/profile"
            className="h-10 w-10 rounded-full bg-primary text-primary-foreground grid place-items-center font-display"
            title="Owner profile"
          >
            {tenant.initial}
          </Link>
        </div>
      </div>

      {open && (
        <div className="absolute left-5 right-5 top-[88px] z-30 rounded-2xl bg-card shadow-lift border border-border/60 p-1.5">
          {TENANTS.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                setTenantId(t.id);
                setOpen(false);
              }}
              className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center gap-3 ${
                tenant.id === t.id ? "bg-secondary" : "hover:bg-secondary/60"
              }`}
            >
              <span
                className="h-8 w-8 rounded-full grid place-items-center text-[12px] font-display"
                style={{ background: t.theme.primary, color: "#fff" }}
              >
                {t.initial}
              </span>
              <span className="flex-1">
                <span className="block text-sm font-medium leading-tight">{t.name}</span>
                <span className="block text-[11px] text-muted-foreground">{t.area}</span>
              </span>
              {tenant.id === t.id && (
                <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  Active
                </span>
              )}
            </button>
          ))}
          <p className="text-[10px] text-muted-foreground px-3 py-2">
            Multi-tenant — each café keeps its own theme
          </p>
        </div>
      )}
      {/* placeholder for active-route indicator usage */}
      <span className="sr-only">{path}</span>
    </div>
  );
}
