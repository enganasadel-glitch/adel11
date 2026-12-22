import { useEffect, useState, type ReactNode } from "react";
import {
  Bone, Car, Droplet, Flame, Hand, Heart, LifeBuoy, Mountain, Stethoscope, UserX, Wind, type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useT, useLang } from "@/lib/i18n";
import { categoryById, SEVERITY_LABEL, type CategoryId, type Severity } from "@/lib/demo/data";

export const CATEGORY_ICONS: Record<CategoryId, LucideIcon> = {
  traffic: Car, cardiac: Heart, unconscious: UserX, breathing: Wind, choking: Hand, bleeding: Droplet,
  fracture: Bone, fire: Flame, rescue: LifeBuoy, disaster: Mountain, other: Stethoscope,
};

export function CategoryIcon({ id, className }: { id: CategoryId; className?: string }) {
  const Icon = CATEGORY_ICONS[id];
  return <Icon className={className} aria-hidden />;
}

export function GlassCard({ className, children, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("glass rounded-2xl", className)} {...rest}>
      {children}
    </div>
  );
}

const sevStyles: Record<Severity, string> = {
  red: "bg-emergency/15 text-emergency border-emergency/40",
  orange: "bg-warning/15 text-warning border-warning/40",
  green: "bg-success/15 text-success border-success/40",
};
const sevDot: Record<Severity, string> = { red: "bg-emergency", orange: "bg-warning", green: "bg-success" };

export function SeverityBadge({ severity, short, className }: { severity: Severity; short?: boolean; className?: string }) {
  const t = useT();
  const shortLabel = { red: t("حرجة", "Critical", "Critique"), orange: t("متوسطة", "Moderate", "Modérée"), green: t("منخفضة", "Low", "Faible") }[severity];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold", sevStyles[severity], className)}>
      <span className={cn("size-1.5 rounded-full", sevDot[severity], severity === "red" && "animate-blink")} />
      {short ? shortLabel : t(SEVERITY_LABEL[severity])}
    </span>
  );
}

export function SeverityDot({ severity, className }: { severity: Severity; className?: string }) {
  return <span className={cn("inline-block size-2.5 rounded-full", sevDot[severity], className)} />;
}

export function CategoryLabel({ id }: { id: CategoryId }) {
  const t = useT();
  return (
    <span className="inline-flex items-center gap-1.5">
      <CategoryIcon id={id} className="size-4 shrink-0" />
      {t(categoryById(id).label)}
    </span>
  );
}

export function StatTile({ label, value, hint, icon: Icon, tone = "medical", className }: { label: string; value: ReactNode; hint?: string; icon?: LucideIcon; tone?: "medical" | "emergency" | "success" | "warning"; className?: string }) {
  const toneCls = { medical: "text-medical bg-medical/12", emergency: "text-emergency bg-emergency/12", success: "text-success bg-success/12", warning: "text-warning bg-warning/12" }[tone];
  return (
    <GlassCard className={cn("p-4", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">{value}</p>
          {hint && <p className="mt-1 text-[11px] text-muted-foreground">{hint}</p>}
        </div>
        {Icon && (
          <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", toneCls)}>
            <Icon className="size-5" />
          </span>
        )}
      </div>
    </GlassCard>
  );
}

export function PageHeader({ eyebrow, title, subtitle, actions }: { eyebrow?: string; title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="max-w-3xl">
        {eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.2em] text-medical">{eyebrow}</p>}
        <h1 className="mt-2 text-2xl font-bold tracking-tight md:text-4xl">{title}</h1>
        {subtitle && <p className="mt-2 text-sm text-muted-foreground md:text-base">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function SimLabel({ className, children }: { className?: string; children?: ReactNode }) {
  const t = useT();
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-md border border-warning/40 bg-warning/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-warning", className)}>
      {children ?? t("بيانات محاكاة", "Simulated data", "Données simulées")}
    </span>
  );
}

/** Current time that only ticks on the client (avoids SSR mismatch). */
export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

export function useElapsed() {
  const now = useNow();
  const t = useT();
  return (from: number) => {
    if (now == null) return "—";
    const s = Math.max(0, Math.floor((now - from) / 1000));
    if (s < 60) return t(`منذ ${s} ث`, `${s}s ago`, `il y a ${s}s`);
    const m = Math.floor(s / 60);
    if (m < 60) return t(`منذ ${m} د`, `${m} min ago`, `il y a ${m} min`);
    const h = Math.floor(m / 60);
    return t(`منذ ${h} س`, `${h}h ago`, `il y a ${h}h`);
  };
}

export function useClock() {
  const { locale } = useLang();
  return (ts: number) => new Date(ts).toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export function useNum() {
  const { locale } = useLang();
  return (n: number, digits = 0) => n.toLocaleString(locale, { maximumFractionDigits: digits, minimumFractionDigits: digits });
}
