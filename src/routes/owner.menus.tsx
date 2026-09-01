import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type ChangeEvent } from "react";
import { AppLayout } from "@/components/AppLayout";
import { TenantHeader } from "@/components/TenantHeader";
import { useTheme } from "@/components/ThemeProvider";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { menuService } from "@/services/menu.service";
import { List, Plus, Camera, FileText, Flame, Snowflake } from "lucide-react";

export const Route = createFileRoute("/owner/menus")({
  head: () => ({ meta: [{ title: "Menus · Kapéhan Owner" }] }),
  component: () => (
    <ProtectedRoute requiredRole="owner">
      <MenusPage />
    </ProtectedRoute>
  ),
});

type DrinkTemperature = "hot" | "cold";

type MenuItem = {
  id?: string;
  name: string;
  price: string;
  category: string;
  sizes?: string[];
  temperatures?: DrinkTemperature[];
  available?: boolean;
};

const defaultMenu: MenuItem[] = [
  {
    name: "Spanish Latte",
    price: "₱145",
    category: "Signature",
    sizes: ["S", "M", "L"],
    temperatures: ["hot"],
  },
  {
    name: "Cappuccino",
    price: "₱135",
    category: "Coffee",
    sizes: ["M", "L"],
    temperatures: ["hot"],
  },
  {
    name: "Iced Matcha",
    price: "₱175",
    category: "Tea",
    sizes: ["M", "L"],
    temperatures: ["cold"],
  },
  {
    name: "Mocha Frappe",
    price: "₱160",
    category: "Blended",
    sizes: ["M", "L"],
    temperatures: ["cold"],
  },
  {
    name: "Espresso",
    price: "₱95",
    category: "Espresso",
    sizes: ["S", "M"],
    temperatures: ["hot"],
  },
];

const cupSizesByTenant: Record<string, string[]> = {
  luma: ["S", "M", "L"],
  quiet: ["M", "L"],
  slowbrew: ["S", "M"],
};

const emptyMenuItem = (sizes: string[]): MenuItem => ({
  name: "",
  price: "",
  category: "",
  sizes: sizes.slice(0, 2),
  temperatures: ["hot", "cold"],
});

function MenusPage() {
  const { tenant } = useTheme();
  const cupSizes = cupSizesByTenant[tenant.id] ?? ["S", "M", "L"];
  const [menuItems, setMenuItems] = useState<MenuItem[]>(defaultMenu);
  const [newItem, setNewItem] = useState<MenuItem>(() => emptyMenuItem(cupSizes));
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [extractedItems, setExtractedItems] = useState<MenuItem[]>([]);
  const [extracting, setExtracting] = useState(false);

  // Subscribe to real-time menu in Firestore
  useEffect(() => {
    const unsubscribe = menuService.subscribeToMenuItems(tenant.id, (items) => {
      if (items.length) {
        setMenuItems(items);
      }
    });
    return () => unsubscribe();
  }, [tenant.id]);

  useEffect(() => {
    setNewItem((current) => {
      const validSizes = (current.sizes ?? []).filter((size) => cupSizes.includes(size));
      return {
        ...current,
        sizes: validSizes.length ? validSizes : cupSizes.slice(0, 1),
      };
    });
  }, [tenant.id]);

  useEffect(() => {
    if (!photoFile) {
      setPhotoPreview(null);
      return;
    }
    const previewUrl = URL.createObjectURL(photoFile);
    setPhotoPreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [photoFile]);

  const handleAddItem = async () => {
    if (
      !newItem.name ||
      !newItem.price ||
      !newItem.category ||
      !newItem.sizes?.length ||
      !newItem.temperatures?.length
    ) {
      return;
    }
    await menuService.addMenuItem(tenant.id, { ...newItem });
    setMenuItems((current) => [...current, { ...newItem }]);
    setNewItem(emptyMenuItem(cupSizes));
  };

  const toggleSize = (size: string) => {
    setNewItem((current) => {
      const sizes = current.sizes ?? [];
      return {
        ...current,
        sizes: sizes.includes(size) ? sizes.filter((item) => item !== size) : [...sizes, size],
      };
    });
  };

  const toggleTemperature = (temperature: DrinkTemperature) => {
    setNewItem((current) => {
      const temperatures = current.temperatures ?? [];
      return {
        ...current,
        temperatures: temperatures.includes(temperature)
          ? temperatures.filter((item) => item !== temperature)
          : [...temperatures, temperature],
      };
    });
  };

  const handlePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    setPhotoFile(file);
    setExtractedItems([]);
  };

  const handleExtractMenu = () => {
    if (!photoFile) return;
    setExtracting(true);
    setTimeout(() => {
      const inferred: MenuItem[] = [
        { name: "Menu item 1", price: "₱120", category: "Coffee" },
        { name: "Menu item 2", price: "₱155", category: "Tea" },
        { name: "Menu item 3", price: "₱180", category: "Special" },
      ];
      setExtractedItems(inferred);
      setExtracting(false);
    }, 800);
  };

  const handleAddExtracted = () => {
    setMenuItems((current) => [...current, ...extractedItems]);
    setExtractedItems([]);
    setPhotoFile(null);
  };

  return (
    <AppLayout variant="owner">
      <TenantHeader subtitle="Menus" />

      <section className="mt-5 space-y-5 px-4 sm:space-y-6 sm:px-5">
        <div className="min-w-0 rounded-[1.5rem] bg-card p-4 shadow-soft sm:rounded-3xl sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
                Cafe menus
              </p>
              <h1 className="mt-2 break-words font-display text-2xl leading-tight">
                {tenant.name} menu
              </h1>
              <p className="text-sm text-muted-foreground mt-2">
                Add items manually or extract them from a menu photo.
              </p>
            </div>
            <div className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-secondary px-3 py-2 text-xs font-medium">
              <List className="h-4 w-4" /> Menu manager
            </div>
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_0.95fr]">
            <div className="min-w-0 space-y-4 rounded-[1.25rem] border border-border/70 bg-background p-4 sm:rounded-3xl">
              <div className="flex min-w-0 items-start gap-3">
                <Plus className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold">Add new item</p>
                  <p className="text-xs text-muted-foreground">
                    Enter menu details to append to the list.
                  </p>
                </div>
              </div>
              <div className="grid gap-3">
                <label className="grid gap-2 text-sm">
                  Name
                  <input
                    value={newItem.name}
                    onChange={(event) =>
                      setNewItem((current) => ({ ...current, name: event.target.value }))
                    }
                    className="w-full min-w-0 rounded-2xl border border-border/70 bg-card px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 sm:rounded-3xl"
                    placeholder="Café Latte"
                  />
                </label>
                <label className="grid gap-2 text-sm">
                  Price
                  <input
                    value={newItem.price}
                    onChange={(event) =>
                      setNewItem((current) => ({ ...current, price: event.target.value }))
                    }
                    className="w-full min-w-0 rounded-2xl border border-border/70 bg-card px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 sm:rounded-3xl"
                    placeholder="₱145"
                  />
                </label>
                <label className="grid gap-2 text-sm">
                  Category
                  <input
                    value={newItem.category}
                    onChange={(event) =>
                      setNewItem((current) => ({ ...current, category: event.target.value }))
                    }
                    className="w-full min-w-0 rounded-2xl border border-border/70 bg-card px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 sm:rounded-3xl"
                    placeholder="Signature"
                  />
                </label>

                {/* Cup Sizes */}
                <div className="grid gap-2 text-sm">
                  <label className="font-medium">Available cup sizes</label>
                  <div className="flex flex-wrap gap-2">
                    {cupSizes.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => toggleSize(size)}
                        className={`h-10 w-10 rounded-full font-medium transition-all ${
                          newItem.sizes?.includes(size)
                            ? "bg-primary text-primary-foreground ring-2 ring-primary/50"
                            : "bg-secondary text-foreground hover:bg-secondary/80"
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Drink Temperature */}
                <div className="grid gap-2 text-sm">
                  <label className="font-medium">Drink type</label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => toggleTemperature("hot")}
                      className={`flex-1 flex items-center justify-center gap-2 rounded-2xl py-2.5 transition-all font-medium ${
                        newItem.temperatures?.includes("hot")
                          ? "bg-red-500/20 text-red-700 border-2 border-red-500/50"
                          : "bg-secondary text-foreground hover:bg-secondary/80 border-2 border-transparent"
                      }`}
                    >
                      <Flame className="h-4 w-4" /> Hot
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleTemperature("cold")}
                      className={`flex-1 flex items-center justify-center gap-2 rounded-2xl py-2.5 transition-all font-medium ${
                        newItem.temperatures?.includes("cold")
                          ? "bg-blue-500/20 text-blue-700 border-2 border-blue-500/50"
                          : "bg-secondary text-foreground hover:bg-secondary/80 border-2 border-transparent"
                      }`}
                    >
                      <Snowflake className="h-4 w-4" /> Cold
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleAddItem}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                >
                  <Plus className="h-4 w-4" /> Add item
                </button>
              </div>
            </div>

            <div className="min-w-0 space-y-4 rounded-[1.25rem] border border-border/70 bg-background p-4 sm:rounded-3xl">
              <div className="flex min-w-0 items-start gap-3">
                <Camera className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold">Photo extractor</p>
                  <p className="text-xs text-muted-foreground">
                    Upload a menu photo and extract items automatically.
                  </p>
                </div>
              </div>
              <div className="grid gap-3">
                <label className="grid gap-2 text-sm">
                  Menu photo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    className="w-full min-w-0 text-xs text-muted-foreground file:mr-3 file:rounded-full file:border-0 file:bg-secondary file:px-3 file:py-2 file:text-xs file:font-medium file:text-foreground"
                  />
                </label>
                {photoPreview && (
                  <div className="overflow-hidden rounded-2xl border border-border/70 sm:rounded-3xl">
                    <img
                      src={photoPreview}
                      alt="Menu upload preview"
                      className="aspect-[4/3] h-auto w-full object-cover sm:aspect-[16/9]"
                    />
                  </div>
                )}
                <button
                  type="button"
                  disabled={!photoFile || extracting}
                  onClick={handleExtractMenu}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-secondary px-4 py-3 text-sm font-medium text-foreground hover:bg-secondary/90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <FileText className="h-4 w-4" />
                  {extracting ? "Extracting…" : "Extract menu"}
                </button>
                {extractedItems.length > 0 && (
                  <div className="min-w-0 rounded-2xl border border-border/70 bg-card p-3 sm:rounded-3xl">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-sm font-semibold">Extracted items</p>
                      <button
                        type="button"
                        onClick={handleAddExtracted}
                        className="text-xs font-medium text-primary hover:underline"
                      >
                        Add all
                      </button>
                    </div>
                    <div className="mt-3 space-y-2">
                      {extractedItems.map((item) => (
                        <div
                          key={`${item.name}-${item.price}`}
                          className="rounded-2xl bg-background p-3"
                        >
                          <p className="break-words font-medium">{item.name}</p>
                          <p className="break-words text-[11px] text-muted-foreground">
                            {item.category} • {item.price}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="min-w-0 rounded-[1.5rem] bg-card p-4 shadow-soft sm:rounded-3xl sm:p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
                Current menu
              </p>
              <h2 className="mt-2 break-words font-display text-xl leading-tight">
                {tenant.name} listings
              </h2>
            </div>
            <span className="shrink-0 rounded-full bg-secondary px-3 py-2 text-xs font-medium">
              {menuItems.length} items
            </span>
          </div>

          <div className="mt-6 grid gap-3">
            {menuItems.map((item) => (
              <div
                key={`${item.name}-${item.price}-${item.category}`}
                className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-start gap-3 rounded-2xl border border-border/70 p-3 sm:rounded-3xl sm:p-4"
              >
                <div className="min-w-0">
                  <p className="break-words font-medium leading-snug">{item.name}</p>
                  <p className="mt-1 break-words text-[11px] text-muted-foreground">
                    {item.category}
                  </p>

                  {/* Cup Sizes Display */}
                  {item.sizes && item.sizes.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {item.sizes.map((size) => (
                        <span
                          key={size}
                          className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-secondary text-[10px] font-semibold text-foreground"
                        >
                          {size}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Drink Type Display */}
                  {item.temperatures && item.temperatures.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {item.temperatures.map((temp) => (
                        <span
                          key={temp}
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-medium ${
                            temp === "hot"
                              ? "bg-red-500/20 text-red-700"
                              : "bg-blue-500/20 text-blue-700"
                          }`}
                        >
                          {temp === "hot" ? (
                            <Flame className="h-3 w-3" />
                          ) : (
                            <Snowflake className="h-3 w-3" />
                          )}
                          {temp === "hot" ? "Hot" : "Cold"}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <span className="shrink-0 whitespace-nowrap text-sm font-display">
                  {item.price}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </AppLayout>
  );
}
