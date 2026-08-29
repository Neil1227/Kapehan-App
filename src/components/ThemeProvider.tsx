import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from "react";
import { TENANTS, Tenant, TenantTheme } from "@/lib/tenants";

type TenantMetaStore = Record<
  string,
  Partial<Pick<Tenant, "name" | "area" | "location" | "logo" | "address">>
>;

type Ctx = {
  tenant: Tenant;
  setTenantId: (id: string) => void;
  theme: TenantTheme;
  setTheme: (t: TenantTheme) => void;
  resetTheme: () => void;
  setTenantMeta: (
    meta: Partial<Pick<Tenant, "name" | "area" | "location" | "logo" | "address">>,
  ) => void;
  resetTenantMeta: () => void;
};

const ThemeCtx = createContext<Ctx | null>(null);

const TENANT_KEY = "kapehan.tenant";
const themeKey = (id: string) => `kapehan.theme.${id}`;
const tenantDataKey = (id: string) => `kapehan.tenantData.${id}`;

function applyTheme(t: TenantTheme) {
  if (typeof document === "undefined") return;
  const r = document.documentElement.style;
  r.setProperty("--primary", t.primary);
  r.setProperty("--accent", t.accent);
  r.setProperty("--background", t.background);
  r.setProperty("--card", t.card);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [tenantId, setTenantIdState] = useState<string>(TENANTS[0].id);
  const [theme, setThemeState] = useState<TenantTheme>(TENANTS[0].theme);
  const [tenantMeta, setTenantMetaState] = useState<TenantMetaStore>({});

  // hydrate
  useEffect(() => {
    const savedId = typeof localStorage !== "undefined" ? localStorage.getItem(TENANT_KEY) : null;
    const id = savedId && TENANTS.find((t) => t.id === savedId) ? savedId : TENANTS[0].id;
    const base = TENANTS.find((t) => t.id === id)!.theme;
    const savedTheme = localStorage.getItem(themeKey(id));
    const next = savedTheme ? (JSON.parse(savedTheme) as TenantTheme) : base;

    const meta: TenantMetaStore = {};
    if (typeof localStorage !== "undefined") {
      TENANTS.forEach((t) => {
        const savedMeta = localStorage.getItem(tenantDataKey(t.id));
        if (savedMeta) {
          try {
            meta[t.id] = JSON.parse(savedMeta);
          } catch {
            // ignore invalid data
          }
        }
      });
    }

    setTenantIdState(id);
    setThemeState(next);
    setTenantMetaState(meta);
    applyTheme(next);
  }, []);

  const tenant = useMemo(() => {
    const base = TENANTS.find((t) => t.id === tenantId) ?? TENANTS[0];
    const override = tenantMeta[tenantId];
    return override ? { ...base, ...override } : base;
  }, [tenantId, tenantMeta]);

  const setTenantId = (id: string) => {
    const t = TENANTS.find((x) => x.id === id);
    if (!t) return;
    localStorage.setItem(TENANT_KEY, id);
    const saved = localStorage.getItem(themeKey(id));
    const next = saved ? (JSON.parse(saved) as TenantTheme) : t.theme;
    setTenantIdState(id);
    setThemeState(next);
    applyTheme(next);
  };

  const setTenantMeta = (meta: Partial<Pick<Tenant, "name" | "area">>) => {
    const nextMeta = { ...(tenantMeta[tenantId] ?? {}), ...meta };
    setTenantMetaState((prev) => ({ ...prev, [tenantId]: nextMeta }));
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(tenantDataKey(tenantId), JSON.stringify(nextMeta));
    }
  };

  const resetTenantMeta = () => {
    setTenantMetaState((prev) => {
      const next = { ...prev };
      delete next[tenantId];
      return next;
    });
    if (typeof localStorage !== "undefined") {
      localStorage.removeItem(tenantDataKey(tenantId));
    }
  };

  const setTheme = (t: TenantTheme) => {
    localStorage.setItem(themeKey(tenantId), JSON.stringify(t));
    setThemeState(t);
    applyTheme(t);
  };

  const resetTheme = () => {
    localStorage.removeItem(themeKey(tenantId));
    setThemeState(tenant.theme);
    applyTheme(tenant.theme);
  };

  return (
    <ThemeCtx.Provider
      value={{
        tenant,
        setTenantId,
        theme,
        setTheme,
        resetTheme,
        setTenantMeta,
        resetTenantMeta,
      }}
    >
      {children}
    </ThemeCtx.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeCtx);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
