import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { TenantHeader } from "@/components/TenantHeader";
import { useTheme } from "@/components/ThemeProvider";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { cafeService } from "@/services/cafe.service";
import { Pencil, User } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/owner/profile")({
  head: () => ({ meta: [{ title: "Profile · Kapéhan Owner" }] }),
  component: () => (
    <ProtectedRoute requiredRole="owner">
      <ProfilePage />
    </ProtectedRoute>
  ),
});

function ProfilePage() {
  const { tenant, setTenantMeta } = useTheme();
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(tenant.name);
  const [logoPreview, setLogoPreview] = useState<string | undefined>(tenant.logo);
  const [addressInput, setAddressInput] = useState(tenant.address ?? tenant.location ?? "");

  useEffect(() => {
    setLogoPreview(tenant.logo);
  }, [tenant.logo]);

  useEffect(() => {
    setAddressInput(tenant.address ?? tenant.location ?? "");
  }, [tenant.address, tenant.location]);

  useEffect(() => {
    setNameInput(tenant.name);
  }, [tenant.name]);

  const handleLogoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const logoUrl = await cafeService.uploadCafeLogo(tenant.id, file);
      setLogoPreview(logoUrl);
      setTenantMeta({ logo: logoUrl });
      toast.success("Café brand logo updated!");
    } catch (e) {
      toast.error("Failed to upload logo.");
    }
  };

  const handleNameSave = async () => {
    if (!nameInput.trim()) return;
    await cafeService.updateCafe(tenant.id, { name: nameInput.trim() });
    setTenantMeta({ name: nameInput.trim() });
    setEditingName(false);
    toast.success("Café brand name saved!");
  };

  const handleAddressSave = async () => {
    if (!addressInput.trim()) return;
    await cafeService.updateCafe(tenant.id, { address: addressInput.trim() });
    setTenantMeta({ address: addressInput.trim() });
    toast.success("Café location updated!");
  };

  const mapAddress = tenant.address ?? addressInput ?? tenant.location ?? tenant.area;
  const mapQuery = encodeURIComponent(mapAddress);
  const mapHref = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;
  const mapSrc = `https://www.google.com/maps?q=${mapQuery}&output=embed`;

  return (
    <AppLayout variant="owner">
      <TenantHeader subtitle="Profile" />

      <section className="px-5 mt-5 space-y-6">
        <div className="rounded-3xl bg-card shadow-soft p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
                    Owner profile
                  </p>
                  {editingName ? (
                    <div className="flex items-center gap-2">
                      <input
                        value={nameInput}
                        onChange={(event) => setNameInput(event.target.value)}
                        className="text-2xl font-display rounded-2xl border border-border/70 bg-background px-3 py-2 outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleNameSave}
                        className="rounded-full bg-primary px-3 py-2 text-xs font-medium text-primary-foreground"
                      >
                        Save
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <h1 className="font-display text-2xl mt-2">{tenant.name}</h1>
                      <button
                        type="button"
                        onClick={() => setEditingName(true)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-secondary/80 text-muted-foreground transition hover:bg-secondary"
                        aria-label="Edit brand name"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                {tenant.area} · {tenant.location ?? "Location not set"}
              </p>
            </div>
            <div className="rounded-3xl bg-secondary/80 p-3">
              <User className="h-5 w-5 text-primary" />
            </div>
          </div>

          <div className="mt-5 grid gap-3">
            <div className="rounded-3xl border border-border/70 bg-background p-4">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 overflow-hidden rounded-3xl bg-secondary/20 grid place-items-center">
                  {logoPreview ? (
                    <img
                      src={logoPreview}
                      alt="Brand logo"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User className="h-8 w-8 text-muted-foreground" />
                  )}
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
                    Brand
                  </p>
                  <p className="mt-3 font-medium">{tenant.name}</p>
                </div>
              </div>
              <label className="mt-4 flex flex-col gap-2 text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
                Upload logo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="block w-full cursor-pointer rounded-3xl border border-border/70 bg-background p-3 text-sm text-foreground"
                />
              </label>
            </div>

            <div className="rounded-3xl border border-border/70 bg-background p-4">
              <p className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
                Exact address
              </p>
              <textarea
                value={addressInput}
                onChange={(event) => setAddressInput(event.target.value)}
                onBlur={handleAddressSave}
                rows={4}
                className="mt-3 block w-full resize-none rounded-3xl border border-border/70 bg-background px-4 py-3 text-sm leading-relaxed outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
                placeholder="Enter full address or coordinates for Google Maps"
              />
              <button
                type="button"
                onClick={handleAddressSave}
                className="mt-3 inline-flex items-center justify-center rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
              >
                Save address
              </button>
              <p className="text-xs text-muted-foreground mt-3">
                This address is used for the live map locator and preview.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-3xl bg-card shadow-soft p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
                Map locator
              </p>
              <h2 className="mt-2 text-lg font-semibold">Exact café location</h2>
            </div>
            <div className="rounded-full bg-secondary/80 px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
              Google Maps
            </div>
          </div>

          <div className="mt-5 overflow-hidden rounded-3xl border border-border/70">
            <iframe
              title="Google Maps locator"
              className="h-[320px] w-full border-0"
              src={mapSrc}
              loading="lazy"
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
            <span className="rounded-full bg-secondary/80 px-3 py-1 text-muted-foreground">
              Address
            </span>
            <p className="truncate text-sm text-foreground">{mapAddress}</p>
          </div>

          <a
            href={mapHref}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex items-center rounded-full bg-background px-4 py-2 text-sm font-medium text-primary shadow-sm ring-1 ring-border/70 hover:bg-secondary/40"
          >
            Open in Google Maps
          </a>
        </div>
      </section>
    </AppLayout>
  );
}
