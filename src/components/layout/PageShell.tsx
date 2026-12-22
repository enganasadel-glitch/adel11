import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { ClientGate } from "@/components/demo/runtime";
import { DemoRoleBar } from "@/components/demo/DemoRoleBar";

/** Standard page container. `demo` adds the role bar; `gated` waits for restored client state. */
export function PageShell({ children, demo, gated = true, className }: { children: ReactNode; demo?: boolean; gated?: boolean; className?: string }) {
  const body = (
    <>
      {demo && <DemoRoleBar />}
      {children}
    </>
  );
  return <main className={cn("mx-auto w-full max-w-[1440px] px-4 pb-10 pt-6 md:px-6", className)}>{gated ? <ClientGate>{body}</ClientGate> : body}</main>;
}
