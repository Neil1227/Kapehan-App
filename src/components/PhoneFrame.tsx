import { ReactNode } from "react";

/**
 * Mobile-first responsive wrapper.
 * On mobile / installed PWA, it spans 100% dynamic viewport height (100dvh).
 * On tablets & desktop screens, it centers a phone canvas mockup.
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
    label ?? (variant === "owner" ? "Owner Console · Kapéhan PWA" : "Customer App · Kapéhan PWA");

  return (
    <div className="min-h-[100dvh] w-full bg-background md:bg-secondary/40 md:py-8 flex flex-col items-center justify-start md:justify-center">
      <div className="w-full max-w-[440px] flex-1 md:flex-initial flex flex-col">
        <div className="hidden md:flex items-center justify-center gap-2 mb-2.5">
          <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
          <p className="text-[10px] uppercase tracking-[0.28em] text-muted-foreground font-medium">
            {caption}
          </p>
        </div>
        <div className="w-full min-h-[100dvh] md:min-h-[860px] md:max-h-[920px] md:rounded-[2.5rem] md:shadow-lift bg-background relative flex-1 flex flex-col md:border md:border-border/60 md:overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
}
