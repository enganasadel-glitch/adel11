import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Building2, Map, MonitorSmartphone, ShieldCheck, Smartphone, UserRoundCheck } from "lucide-react";
import { useLang, useT } from "@/lib/i18n";
import { GlassCard, PageHeader, SimLabel } from "@/components/demo/ui";
import { PageShell } from "@/components/layout/PageShell";
import { useDemoSteps } from "@/components/demo/DemoRoleBar";
import { useDemoStore } from "@/lib/demo/store";
import { SPECIALIZATIONS } from "@/lib/demo/data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/demo")({
  head: () => ({
    meta: [
      { title: "Live Demo — Choose a Role | FIRST RESPONSE 911" },
      { name: "description", content: "Interactive demonstration: play the Citizen, the First Responder and the Emergency Operations Center with shared live state." },
      { property: "og:title", content: "FIRST RESPONSE 911 — Interactive Demo" },
      { property: "og:description", content: "Create a simulated emergency, accept the mission as a responder and close it from the operations center." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DemoPage,
});

function DemoPage() {
  const t = useT();
  const { dir } = useLang();
  const Arrow = dir === "rtl" ? ArrowLeft : ArrowRight;
  const steps = useDemoSteps();
  const responders = useDemoStore((s) => s.responders);
  const omar = responders.find((r) => r.id === "r3");

  const roles = [
    { to: "/citizen" as const, icon: Smartphone, tone: "emergency", title: t("المواطن / الزائر", "Citizen / Visitor", "Citoyen / Visiteur"), body: t("اطلب المساعدة بزر واحد، حدّد نوع الحالة وصِفها بالصوت أو النص، وتابع حالة البلاغ لحظياً.", "Request help with one button, choose the category, describe by voice or text and track live status.", "Demandez de l'aide en un geste et suivez le statut en direct."), account: t("حساب: مواطن تجريبي — عمّان", "Account: Demo Citizen — Amman", "Compte : Citoyen démo — Amman") },
    { to: "/responder" as const, icon: UserRoundCheck, tone: "success", title: t("المستجيب الأول", "First Responder", "Intervenant"), body: t("استقبل التنبيهات القريبة ضمن نطاق تخصصك الموثّق، اقبل المهمة وانتقل إلى الموقع.", "Receive nearby alerts within your verified scope, accept the mission and navigate.", "Recevez les alertes dans votre champ vérifié et acceptez la mission."), account: omar ? `${t(omar.name)} — ${t(SPECIALIZATIONS[omar.specialization])} ✓` : "" },
    { to: "/operations" as const, icon: Building2, tone: "medical", title: t("مركز عمليات الطوارئ", "Emergency Operations Center", "Centre d'opérations"), body: t("راقب الخريطة الوطنية، الإرسال الرسمي، المستجيبين، حدّث الخطورة وأغلق البلاغات.", "Monitor the national map, official dispatch and responders; update severity and close incidents.", "Supervisez la carte, les envois officiels et clôturez les incidents."), account: t("حساب: مشرف عمليات (محاكاة)", "Account: Operations supervisor (sim)", "Compte : Superviseur (sim)") },
  ];

  return (
    <PageShell>
      <PageHeader
        eyebrow={t("العرض التفاعلي", "Interactive demo", "Démo interactive")}
        title={t("اختر دوراً لبدء المحاكاة", "Choose a role to start the simulation", "Choisissez un rôle pour commencer")}
        subtitle={t("الأدوار الثلاثة تتشارك الحالة نفسها: ما يحدث في دور يظهر فوراً في الأدوار الأخرى. افتحها في نوافذ منفصلة لعرض أقوى.", "All three roles share the same live state — actions in one appear instantly in the others. Open them in separate windows for a stronger presentation.", "Les trois rôles partagent le même état en direct. Ouvrez-les dans des fenêtres séparées.")}
        actions={<SimLabel>{t("لا حاجة لبيانات شخصية حقيقية", "No real personal data needed", "Aucune donnée réelle requise")}</SimLabel>}
      />

      <div className="mt-8 grid gap-4 lg:grid-cols-3">
        {roles.map((r, i) => (
          <Link key={r.to} to={r.to} className="group">
            <GlassCard className="relative h-full overflow-hidden p-7 transition-all group-hover:-translate-y-1 group-hover:bg-accent/50">
              <span className="absolute end-6 top-6 font-mono text-5xl font-bold text-foreground/5">0{i + 1}</span>
              <span className={cn("grid size-14 place-items-center rounded-2xl", { emergency: "bg-gradient-emergency text-emergency-foreground shadow-emergency", success: "bg-success/20 text-success", medical: "bg-gradient-medical text-medical-foreground shadow-medical" }[r.tone])}>
                <r.icon className="size-7" />
              </span>
              <h2 className="mt-6 text-xl font-bold">{r.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{r.body}</p>
              <p className="mt-5 rounded-lg border border-border bg-surface px-3 py-2 text-xs text-muted-foreground">{r.account}</p>
              <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-medical">
                {t("ادخل", "Enter", "Entrer")} <Arrow className="size-4 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
              </span>
            </GlassCard>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <GlassCard className="p-6">
          <h3 className="flex items-center gap-2 font-semibold"><MonitorSmartphone className="size-5 text-medical" /> {t("سيناريو العرض أمام اللجنة (10 خطوات)", "Committee demo script (10 steps)", "Scénario pour le jury (10 étapes)")}</h3>
          <ol className="mt-4 grid gap-2 sm:grid-cols-2">
            {steps.map((s, i) => (
              <li key={i}>
                <Link to={s.to} className={cn("flex items-center gap-3 rounded-xl border border-border px-3 py-2.5 text-sm hover:bg-accent", s.done && "border-success/40 bg-success/10")}>
                  <span className={cn("grid size-6 shrink-0 place-items-center rounded-full font-mono text-xs", s.done ? "bg-success text-success-foreground" : "bg-muted text-muted-foreground")}>{i + 1}</span>
                  {t(s.label)}
                </Link>
              </li>
            ))}
          </ol>
        </GlassCard>
        <div className="grid gap-4">
          <GlassCard className="p-6">
            <h3 className="flex items-center gap-2 font-semibold"><ShieldCheck className="size-5 text-success" /> {t("مبادئ السلامة في المحاكاة", "Safety rules in the simulation", "Règles de sécurité")}</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>• {t("الإرسال الرسمي يتم فوراً ولا ينتظر قبول أي متطوع.", "Official dispatch is immediate and never waits for a volunteer.", "L'envoi officiel n'attend jamais un bénévole.")}</li>
              <li>• {t("لا يُكلَّف أي مستجيب خارج نطاق ممارسته الموثّق.", "No responder is assigned beyond their verified scope.", "Aucune affectation hors du champ vérifié.")}</li>
              <li>• {t("الحسابات غير الموثّقة لا تستقبل تنبيهات.", "Unverified accounts receive no alerts.", "Les comptes non vérifiés ne reçoivent rien.")}</li>
              <li>• {t("تقييم الذكاء الاصطناعي أولي ويخضع لقرار المختصين.", "AI assessment is preliminary and subject to professionals.", "L'évaluation IA est préliminaire.")}</li>
            </ul>
          </GlassCard>
          <Link to="/map" className="glass flex items-center justify-between rounded-2xl p-5 hover:bg-accent/50">
            <span className="flex items-center gap-3 font-semibold"><Map className="size-5 text-medical" /> {t("خريطة الطوارئ الوطنية", "National emergency map", "Carte nationale")}</span>
            <Arrow className="size-4" />
          </Link>
        </div>
      </div>
    </PageShell>
  );
}
