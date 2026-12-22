import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn("size-9", className)} aria-hidden>
      <defs>
        <linearGradient id="fr-lg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--color-emergency)" />
          <stop offset="1" stopColor="oklch(0.5 0.21 20)" />
        </linearGradient>
      </defs>
      <path d="M20 2 L35 8 V19 C35 28.5 28.6 35.4 20 38 C11.4 35.4 5 28.5 5 19 V8 Z" fill="url(#fr-lg)" />
      <path d="M17 11 h6 v6 h6 v6 h-6 v6 h-6 v-6 h-6 v-6 h6 z" fill="oklch(0.99 0 0)" opacity="0.95" />
      <path d="M8 21 h6 l2 -4 l3 8 l2 -5 h11" fill="none" stroke="var(--color-medical)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ className, compact }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      {!compact && (
        <span className="flex flex-col leading-none" dir="ltr">
          <span className="text-[15px] font-bold tracking-tight">
            FIRST RESPONSE <span className="text-emergency">911</span>
          </span>
          <span className="mt-1 text-[9px] font-medium uppercase tracking-[0.22em] text-muted-foreground">Jordan · National Platform</span>
        </span>
      )}
    </span>
  );
}
