import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

export function Badge({ children, className }: { children: ReactNode; className: string }) {
  return <span className={cn("rounded-pill px-3 py-1 text-xs font-bold", className)}>{children}</span>;
}
