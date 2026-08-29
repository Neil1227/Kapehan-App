import { ReactNode } from "react";

/**
 * Mobile-first wrapper. On phones it fills the screen.
 * On larger screens it renders a centered phone-sized canvas
 * with a small caption indicating which audience view it is.
 */
export function PhoneFrame({
  children,
  variant = "customer",
  label,
}: {
  children: ReactNode;
  variant?: "customer" | "owner";
  label?: string;
}) {
  const caption =
    label ?? (variant === "owner" ? "Owner / Admin view" : "Customer view");
  return (
    <div className="min-h-screen w-full bg-secondary/40 md:py-10">
      <div className="mx-auto w-full max-w-[440px]">
        <p className="hidden md:block text-center text-[11px] uppercase tracking-[0.3em] text-muted-foreground mb-3">
          {caption}
        </p>
        <div className="w-full min-h-screen md:min-h-[860px] md:rounded-[2.5rem] md:shadow-lift bg-background overflow-hidden relative">
          {children}
        </div>
      </div>
    </div>
  );
}
