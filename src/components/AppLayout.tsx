import { ReactNode } from "react";
import { PhoneFrame } from "./PhoneFrame";
import { BottomNav } from "./BottomNav";

export function AppLayout({
  children,
  variant = "customer",
  label,
}: {
  children: ReactNode;
  variant?: "customer" | "owner";
  label?: string;
}) {
  return (
    <PhoneFrame variant={variant} label={label}>
      <div className="relative flex w-full min-h-[100dvh] md:min-h-[860px] flex-col">
        <main className="flex-1 pb-[calc(max(5.5rem,env(safe-area-inset-bottom)+4.5rem))]">
          {children}
        </main>
        <BottomNav variant={variant} />
      </div>
    </PhoneFrame>
  );
}
