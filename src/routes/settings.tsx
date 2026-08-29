import { createFileRoute, Link } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import { useTheme } from "@/components/ThemeProvider";
import { PRESETS } from "@/lib/tenants";
import { Check, RotateCcw, Coffee, Heart, Bell, ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings · Kapéhan" },
      { name: "description", content: "Customize your Kapéhan app theme and colors." },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const { theme, setTheme, resetTheme, tenant } = useTheme();

  const update = (k: keyof typeof theme, v: string) => setTheme({ ...theme, [k]: v });

  return (
    <AppLayout variant="customer">
      {/* Header */}
      <div className="px-5 pt-6 pb-2 flex items-center gap-3">
        <Link
          to="/home"
          className="h-9 w-9 rounded-full bg-secondary grid place-items-center"
          aria-label="Back"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <p className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground">Personalize</p>
          <h1 className="font-display text-2xl leading-tight">Theme</h1>
        </div>
      </div>

      {/* Live preview */}
      <section className="px-5 mt-4">
        <p className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground mb-2">Live preview</p>
        <div className="rounded-3xl overflow-hidden shadow-lift bg-card">
          <div className="p-5 bg-primary text-primary-foreground relative overflow-hidden">
            <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-accent/40 blur-2xl" />
            <p className="text-[10px] uppercase tracking-[0.3em] opacity-70">{tenant.name}</p>
            <h3 className="font-display text-2xl mt-1 leading-tight">Today's special</h3>
            <p className="text-xs opacity-80 mt-1">Spanish Latte · ₱99 until 5 PM</p>
            <button className="mt-3 bg-background text-foreground text-xs font-medium px-3.5 py-1.5 rounded-full inline-flex items-center gap-1.5">
              <Coffee className="h-3 w-3" /> Order now
            </button>
          </div>
          <div className="p-4 flex items-center gap-2 text-[11px]">
            <span className="px-2 py-1 rounded-full bg-accent/25 text-accent-foreground inline-flex items-center gap-1">
              <Heart className="h-3 w-3" /> Loyalty
            </span>
            <span className="px-2 py-1 rounded-full bg-secondary inline-flex items-center gap-1">
              <Bell className="h-3 w-3" /> Push
            </span>
            <span className="ml-auto text-muted-foreground">Updates in real-time</span>
          </div>
        </div>
      </section>

      {/* Presets */}
      <section className="px-5 mt-6">
        <p className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground mb-2">Palette presets</p>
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
                  <span className="h-6 w-6 rounded-full border border-border" style={{ background: p.theme.background }} />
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
        <p className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground mb-2">Custom colors</p>
        <div className="rounded-2xl bg-card shadow-soft divide-y divide-border">
          <ColorRow label="Primary" value={theme.primary} onChange={(v) => update("primary", v)} />
          <ColorRow label="Accent" value={theme.accent} onChange={(v) => update("accent", v)} />
          <ColorRow label="Background" value={theme.background} onChange={(v) => update("background", v)} />
          <ColorRow label="Card surface" value={theme.card} onChange={(v) => update("card", v)} />
        </div>
        <button
          onClick={resetTheme}
          className="mt-4 w-full rounded-full bg-secondary text-sm py-3 inline-flex items-center justify-center gap-2"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset to defaults
        </button>
        <p className="text-[11px] text-muted-foreground mt-3 leading-relaxed">
          Your theme is saved locally and follows you across the app.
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
        <input
          type="color"
          className="sr-only"
          onChange={(e) => onChange(e.target.value)}
        />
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
