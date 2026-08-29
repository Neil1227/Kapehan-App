export type TenantTheme = {
  primary: string; // any CSS color
  accent: string;
  background: string;
  card: string;
};

export type Tenant = {
  id: string;
  name: string;
  initial: string;
  area: string;
  location?: string;
  logo?: string;
  address?: string;
  theme: TenantTheme;
};

export const TENANTS: Tenant[] = [
  {
    id: "luma",
    name: "Café Luma",
    initial: "L",
    area: "Angeles City",
    theme: {
      primary: "oklch(0.28 0.035 45)",
      accent: "oklch(0.74 0.06 145)",
      background: "oklch(0.972 0.012 80)",
      card: "oklch(0.995 0.006 80)",
    },
  },
  {
    id: "quiet",
    name: "Quiet Hours",
    initial: "Q",
    area: "San Fernando",
    theme: {
      primary: "oklch(0.32 0.04 220)",
      accent: "oklch(0.72 0.08 75)",
      background: "oklch(0.965 0.012 230)",
      card: "oklch(0.99 0.006 230)",
    },
  },
  {
    id: "slowbrew",
    name: "Slowbrew Studio",
    initial: "S",
    area: "Mabalacat",
    theme: {
      primary: "oklch(0.30 0.06 25)",
      accent: "oklch(0.75 0.10 50)",
      background: "oklch(0.97 0.015 60)",
      card: "oklch(0.995 0.008 60)",
    },
  },
];

export const PRESETS: { label: string; theme: TenantTheme }[] = [
  {
    label: "Espresso",
    theme: {
      primary: "oklch(0.28 0.035 45)",
      accent: "oklch(0.74 0.06 145)",
      background: "oklch(0.972 0.012 80)",
      card: "oklch(0.995 0.006 80)",
    },
  },
  {
    label: "Midnight",
    theme: {
      primary: "oklch(0.30 0.04 260)",
      accent: "oklch(0.78 0.10 80)",
      background: "oklch(0.96 0.012 250)",
      card: "oklch(0.99 0.006 250)",
    },
  },
  {
    label: "Matcha",
    theme: {
      primary: "oklch(0.34 0.06 150)",
      accent: "oklch(0.78 0.10 95)",
      background: "oklch(0.97 0.018 130)",
      card: "oklch(0.995 0.008 130)",
    },
  },
  {
    label: "Rosewood",
    theme: {
      primary: "oklch(0.32 0.07 20)",
      accent: "oklch(0.75 0.10 30)",
      background: "oklch(0.97 0.018 30)",
      card: "oklch(0.995 0.008 30)",
    },
  },
];
