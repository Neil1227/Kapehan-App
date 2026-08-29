# ☕ Kapéhan

**Kapéhan** is a community coffee PWA for Pampanga, built with TanStack Start and React. It serves two audiences on a single platform:

### For Coffee Lovers

- **Discover** study-friendly cafés with WiFi, outlets, and quiet spaces
- **Pre-order** drinks with customization (size, milk, pickup time) and GCash/Maya checkout
- **Earn loyalty stamps** — buy 9 drinks, get 1 free. Scan QR codes at cafés to stamp your card
- **Browse** an interactive map of 20+ partner cafés across Angeles City, San Fernando, and Mabalacat
- **Customize** the app theme with palette presets (Espresso, Midnight, Matcha, Rosewood) or custom OKLCH colors

### For Café Owners

- **Dashboard** with real-time sales, customer count, avg order value, and stamps-issued metrics
- **Menu manager** — add items manually or upload a photo to auto-extract menu listings
- **Orders** view with incoming pre-order queue
- **Promos** — create and manage promotional campaigns
- **Push campaigns** — send broadcast notifications to regulars
- **Multi-tenant theming** — each café gets its own branded storefront with customizable primary, accent, background, and card colors
- **Settings & profile** — manage café information and theme presets

### Tech Stack

- **Framework:** [TanStack Start](https://tanstack.com/start/latest) (React 19, SSR, file-based routing)
- **Routing:** [TanStack Router](https://tanstack.com/router/latest)
- **Data fetching:** [TanStack Query](https://tanstack.com/query/latest)
- **Styling:** Tailwind CSS v4 + `tw-animate-css`
- **UI primitives:** Radix UI (dialog, select, dropdown, tooltip, etc.)
- **Icons:** Lucide React
- **Charts:** Recharts
- **Forms:** React Hook Form + Zod
- **Build:** Vite 7 + Cloudflare Pages
- **Package manager:** Bun

### Project Structure

```
src/
├── assets/          # Images
├── components/      # AppLayout, BottomNav, PhoneFrame, TenantHeader, ThemeProvider
├── hooks/           # Custom hooks
├── lib/             # Tenants, utils, error handling
├── routes/          # File-based TanStack Router routes
│   ├── index.tsx    # Welcome / role picker
│   ├── home.tsx     # Customer home / feed
│   ├── cafe.tsx     # Café detail page
│   ├── map.tsx      # Discover / café map
│   ├── order.tsx    # Pre-order flow
│   ├── loyalty.tsx  # Loyalty stamp cards
│   ├── settings.tsx # Theme customization
│   ├── owner.*.tsx  # Owner console pages
│   └── __root.tsx   # Root layout + providers
└── styles.css       # Global styles
```

### Getting Started

```bash
bun install
bun run dev
```

Build for production:

```bash
bun run build
```

Preview the production build:

```bash
bun run preview
```
