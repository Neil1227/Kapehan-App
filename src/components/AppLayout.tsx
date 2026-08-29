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
      <div className="relative flex h-full min-h-screen md:min-h-[860px] flex-col">
        <main className="flex-1 pb-24 overflow-y-auto">{children}</main>
        <BottomNav variant={variant} />
      </div>
    </PhoneFrame>
  );
}
