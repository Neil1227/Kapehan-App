import { createFileRoute } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import { TenantHeader } from "@/components/TenantHeader";
import { useTheme } from "@/components/ThemeProvider";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { cafeService } from "@/services/cafe.service";
import { PRESETS } from "@/lib/tenants";
import { Check, RotateCcw } from "lucide-react";

export const Route = createFileRoute("/owner/settings")({
  head: () => ({ meta: [{ title: "Theme · Kapéhan Owner" }] }),
  component: () => (
    <ProtectedRoute requiredRole="owner">
      <SettingsPage />
    </ProtectedRoute>
  ),
});

function SettingsPage() {
  const { theme, setTheme, resetTheme } = useTheme();

  const update = (k: keyof typeof theme, v: string) => setTheme({ ...theme, [k]: v });

  return (
    <AppLayout variant="owner">
      <TenantHeader subtitle="Storefront theme" />

      {/* Presets */}
      <section className="px-5 mt-6">
        <p className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground mb-2">
          Palette presets
        </p>
        <div className="grid grid-cols-2 gap-3">
          {PRESETS.map((p) => {
            const active = p.theme.primary === theme.primary && p.theme.accent === theme.accent;
            return (
              <button
                key={p.label}
                onClick={() => setTheme(p.theme)}
                className={`text-left rounded-2xl bg-card shadow-soft p-3 border ${
                  active ? "border-primary" : "border-transparent"
                }`}
              >
                <div className="flex items-center gap-1.5 mb-2">
                  <span className="h-6 w-6 rounded-full" style={{ background: p.theme.primary }} />
                  <span className="h-6 w-6 rounded-full" style={{ background: p.theme.accent }} />
                  <span
                    className="h-6 w-6 rounded-full border border-border"
                    style={{ background: p.theme.background }}
                  />
                  {active && <Check className="h-3.5 w-3.5 ml-auto text-primary" />}
                </div>
                <p className="text-sm font-medium">{p.label}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Custom pickers */}
      <section className="px-5 mt-6">
        <p className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground mb-2">
          Custom colors
        </p>
        <div className="rounded-2xl bg-card shadow-soft divide-y divide-border">
          <ColorRow label="Primary" value={theme.primary} onChange={(v) => update("primary", v)} />
          <ColorRow label="Accent" value={theme.accent} onChange={(v) => update("accent", v)} />
          <ColorRow
            label="Background"
            value={theme.background}
            onChange={(v) => update("background", v)}
          />
          <ColorRow label="Card surface" value={theme.card} onChange={(v) => update("card", v)} />
        </div>
        <button
          onClick={resetTheme}
          className="mt-4 w-full rounded-full bg-secondary text-sm py-3 inline-flex items-center justify-center gap-2"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset to brand defaults
        </button>
        <p className="text-[11px] text-muted-foreground mt-3 leading-relaxed">
          Themes are saved per tenant. Switch tenants from the header to theme another café — each
          storefront keeps its own palette.
        </p>
      </section>
      <div className="h-4" />
    </AppLayout>
  );
}

function ColorRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex items-center gap-3 p-3.5">
      <label className="flex items-center gap-3 cursor-pointer">
        <span
          className="h-9 w-9 rounded-full border border-border shadow-inner"
          style={{ background: value }}
        />
        <input type="color" className="sr-only" onChange={(e) => onChange(e.target.value)} />
      </label>
      <div className="flex-1">
        <p className="text-sm font-medium">{label}</p>
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full mt-0.5 text-[11px] text-muted-foreground bg-transparent outline-none font-mono"
        />
      </div>
    </div>
  );
}
