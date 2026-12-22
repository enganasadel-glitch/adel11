import { Link, useRouterState } from "@tanstack/react-router";
import { Building2, CheckCircle2, Circle, ListChecks, RotateCcw, Smartphone, UserRoundCheck } from "lucide-react";
import { useT, type L3 } from "@/lib/i18n";
import { useDemoStore, type Incident } from "@/lib/demo/store";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import type { NavItem } from "@/components/layout/nav";

const ROLES: { to: NavItem["to"]; label: L3; icon: typeof Smartphone }[] = [
  { to: "/citizen", label: { ar: "المواطن", en: "Citizen", fr: "Citoyen" }, icon: Smartphone },
  { to: "/responder", label: { ar: "المستجيب", en: "Responder", fr: "Intervenant" }, icon: UserRoundCheck },
  { to: "/operations", label: { ar: "مركز العمليات", en: "Operations Center", fr: "Centre d'opérations" }, icon: Building2 },
];

export function useDemoSteps() {
  const incidents = useDemoStore((s) => s.incidents);
  const activeResponderId = useDemoStore((s) => s.activeResponderId);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const inc: Incident | undefined = incidents.find((i) => i.reporter !== "seed");
  const steps: { label: L3; done: boolean; to: NavItem["to"] }[] = [
    { label: { ar: "الدخول إلى واجهة المواطن", en: "Enter the citizen interface", fr: "Ouvrir l'interface citoyen" }, done: !!inc || pathname === "/citizen", to: "/citizen" },
    { label: { ar: "إنشاء بلاغ طارئ محاكى", en: "Create a simulated emergency", fr: "Créer une urgence simulée" }, done: !!inc, to: "/citizen" },
    { label: { ar: "ظهور البلاغ في مركز العمليات", en: "See it on the command center", fr: "Le voir au centre d'opérations" }, done: !!inc, to: "/operations" },
    { label: { ar: "عرض أقرب المستجيبين المؤهلين", en: "See closest qualified responders", fr: "Voir les intervenants qualifiés" }, done: !!inc && inc.notified.length > 0, to: "/operations" },
    { label: { ar: "إرسال تنبيه طارئ للمستجيب", en: "Simulate an emergency alert", fr: "Simuler une alerte" }, done: !!inc && inc.notified.includes(activeResponderId), to: "/responder" },
    { label: { ar: "قبول المهمة من حساب المستجيب", en: "Accept the mission as responder", fr: "Accepter la mission" }, done: !!inc?.responder, to: "/responder" },
    { label: { ar: "تتبع حالة الاستجابة", en: "Track the response status", fr: "Suivre la réponse" }, done: !!inc && (inc.responder?.status === "on_scene" || inc.officials.some((o) => o.status !== "dispatched")), to: "/operations" },
    { label: { ar: "تحديث درجة الخطورة", en: "Update incident severity", fr: "Mettre à jour la gravité" }, done: !!inc && inc.timeline.some((e) => e.kind === "ops" && inc.closedAt !== e.at), to: "/operations" },
    { label: { ar: "إغلاق البلاغ", en: "Close the incident", fr: "Clôturer l'incident" }, done: inc?.status === "closed", to: "/operations" },
    { label: { ar: "عرض نقاط المكافأة المحدّثة", en: "Show updated reward points", fr: "Voir les points mis à jour" }, done: !!inc && (inc.pointsAwarded ?? 0) > 0, to: "/rewards" },
  ];
  return steps;
}

export function DemoRoleBar() {
  const t = useT();
  const steps = useDemoSteps();
  const reset = useDemoStore((s) => s.reset);
  const done = steps.filter((s) => s.done).length;
  const nextIdx = steps.findIndex((s) => !s.done);
  return (
    <div className="glass sticky top-[5.6rem] z-30 mx-auto mb-6 flex max-w-[1440px] flex-wrap items-center gap-2 rounded-2xl px-3 py-2">
      <span className="hidden px-2 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground md:inline">{t("أدوار المحاكاة", "Demo roles", "Rôles")}</span>
      <nav className="flex flex-1 gap-1 overflow-x-auto" aria-label={t("أدوار المحاكاة", "Demo roles", "Rôles")}>
        {ROLES.map((r) => (
          <Link
            key={r.to}
            to={r.to}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            activeProps={{ className: "!bg-medical !text-medical-foreground shadow-medical" }}
          >
            <r.icon className="size-4" /> {t(r.label)}
          </Link>
        ))}
      </nav>
      <Popover>
        <PopoverTrigger className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2 text-sm">
          <ListChecks className="size-4 text-success" />
          <span className="tabular-nums">{done}/10</span>
          <span className="hidden sm:inline">{t("خطوات العرض", "Demo steps", "Étapes")}</span>
          <span className="h-1.5 w-16 overflow-hidden rounded-full bg-muted">
            <span className="block h-full bg-success transition-all" style={{ width: `${done * 10}%` }} />
          </span>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-80 border-border bg-popover p-3">
          <p className="mb-2 text-xs font-semibold text-muted-foreground">{t("سيناريو العرض المقترح", "Suggested demo script", "Scénario suggéré")}</p>
          <ol className="space-y-1">
            {steps.map((s, i) => (
              <li key={i}>
                <Link to={s.to} className={cn("flex items-start gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-accent", i === nextIdx && "bg-medical/10 ring-1 ring-medical/40")}>
                  {s.done ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" /> : <Circle className="mt-0.5 size-4 shrink-0 text-muted-foreground" />}
                  <span className={cn(s.done && "text-muted-foreground line-through")}>
                    {i + 1}. {t(s.label)}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </PopoverContent>
      </Popover>
      <button onClick={reset} className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs text-muted-foreground hover:bg-accent hover:text-foreground" title={t("إعادة ضبط المحاكاة", "Reset simulation", "Réinitialiser")}>
        <RotateCcw className="size-3.5" /> <span className="hidden sm:inline">{t("إعادة ضبط", "Reset", "Réinitialiser")}</span>
      </button>
    </div>
  );
}
