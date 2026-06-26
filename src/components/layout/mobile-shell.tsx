import type { ReactNode } from "react";

type MobileShellProps = {
  children: ReactNode;
};

export function MobileShell({ children }: MobileShellProps) {
  return <div className="min-h-dvh bg-background text-foreground">{children}</div>;
}
