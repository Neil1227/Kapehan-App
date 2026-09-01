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
  phone?: string;
  hours?: string;
  rating?: number;
  reviewsCount?: number;
  priceLevel?: string;
  distance?: string;
  tags?: string[];
  description?: string;
  theme: TenantTheme;
};

export const TENANTS: Tenant[] = [
  {
    id: "kalidad",
    name: "Kalidad Coffee",
    initial: "K",
    area: "Angeles City",
    location: "MacArthur Highway, Angeles City, Pampanga",
    address: "Lot 15, Block 12, MacArthur Highway, Angeles City, Pampanga",
    phone: "+63 917 842 9112",
    hours: "7:00 AM – 10:00 PM",
    rating: 4.9,
    reviewsCount: 412,
    priceLevel: "₱₱",
    distance: "0.6 km",
    tags: ["Minimalist Bar", "Specialty Espresso", "Single-Origin", "High-speed WiFi"],
    description:
      "A minimalist specialty coffee sanctuary in Angeles City. Known for precision-crafted espresso, signature Spanish Lattes, and fresh butter croissants in an aesthetic brutalist space.",
    theme: {
      primary: "oklch(0.28 0.035 45)",
      accent: "oklch(0.74 0.06 145)",
      background: "oklch(0.972 0.012 80)",
      card: "oklch(0.995 0.006 80)",
    },
  },
  {
    id: "here",
    name: "Here Café",
    initial: "H",
    area: "Clark Freeport",
    location: "Manuel A. Roxas Hwy, Clark Freeport Zone, Mabalacat, Pampanga",
    address: "Bldg 2045, Manuel A. Roxas Hwy, Clark Freeport Zone, Mabalacat",
    phone: "+63 928 314 8890",
    hours: "6:00 AM – 12:00 AM",
    rating: 4.8,
    reviewsCount: 530,
    priceLevel: "₱₱",
    distance: "2.4 km",
    tags: ["Spacious Glasshouse", "Korean Bakery", "Study-friendly", "Late Night"],
    description:
      "A sunlit, expansive glasshouse café and bakery in Clark Freeport Zone. Features Korean specialty coffees, Einspänner cream tops, artisanal croffles, and dedicated study desks.",
    theme: {
      primary: "oklch(0.32 0.04 220)",
      accent: "oklch(0.72 0.08 75)",
      background: "oklch(0.965 0.012 230)",
      card: "oklch(0.99 0.006 230)",
    },
  },
  {
    id: "amand",
    name: "Amand Coffee Bar",
    initial: "A",
    area: "Villa Gloria, Angeles",
    location: "Miracle Ave, Villa Gloria Subdivision, Angeles City, Pampanga",
    address: "Miracle Ave, Villa Gloria Subdivision, Angeles City, Pampanga",
    phone: "+63 945 771 2289",
    hours: "8:00 AM – 11:00 PM",
    rating: 4.9,
    reviewsCount: 385,
    priceLevel: "₱₱₱",
    distance: "1.8 km",
    tags: ["Garden Sanctuary", "Artisanal Bakes", "Ube Einspänner", "Pet-Friendly"],
    description:
      "A lush garden oasis in Angeles City serving specialty coffees, signature Ube Cloud Einspänner, pistachio lattes, and freshly baked Basque burnt cheesecake in an open courtyard.",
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
