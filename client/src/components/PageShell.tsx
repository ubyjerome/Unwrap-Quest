import type { ReactNode } from "react";
import { Snow } from "./Snow";

interface PageShellProps {
  children: ReactNode;
  className?: string;
  snow?: boolean;
}

export function PageShell({ children, className = "", snow = true }: PageShellProps) {
  return (
    <div className="festive-bg relative min-h-dvh overflow-x-hidden">
      {snow ? <Snow /> : null}
      <div
        className={`relative z-10 mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pb-safe pt-[max(1.25rem,env(safe-area-inset-top))] ${className}`}
      >
        {children}
      </div>
    </div>
  );
}
