import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Award, Heart, LockKeyhole, Star, Trophy, Zap } from "lucide-react";
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { PageShell } from "@/components/layout/PageShell";
import { GlassCard, PageHeader, SimLabel, StatTile, useNum } from "@/components/demo/ui";
import { useLang, useT } from "@/lib/i18n";
import { useDemoStore } from "@/lib/demo/store";
import { BASE_POINTS, TRAINING_POINTS_PER_HOUR } from "@/lib/demo/rewards";

export const Route = createFileRoute("/rewards")({
  head: () => ({
    meta: [
      { title: "Rewards & Recognition | FIRST RESPONSE 911" },
      { name: "description", content: "المكافآت والتقدير — simulated responder achievements, verified mission points, and proposed incentives." },
      { property: "og:title", content: "Responder Rewards & Recognition" },
      { property: "og:description", content: "A prototype dashboard for verified contributions, training achievements, and recognition." },
    ],
  }),
  component: RewardsPage,
});

function RewardsPage() {
  return <PageShell demo><RewardsDashboard /></PageShell>;
}

function AnimatedPoints({ value }: { value: number }) {
  const num = useNum();
  const [display, setDisplay] = useState(value);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplay(value);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / 800);
      setDisplay(Math.round(value * (1 - (1 - progress) ** 3)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <span>{num(display)}</span>;
}

function RewardsDashboard() {
  const t = useT();
  const num = useNum();
  const { locale } = useLang();
  const responders = useDemoStore((s) => s.responders);
  const activeId = useDemoStore((s) => s.activeResponderId);
  const setActive = useDemoStore((s) => s.setActiveResponder);
  const lastAward = useDemoStore((s) => s.lastAward);
  const verified = responders.filter((r) => r.verification === "verified");
  const active = responders.find((r) => r.id === activeId && r.verification === "verified") ?? verified[0];
  const pointsLabel = t("النقاط", "Points", "Points");
  const tiers = [
    { minimum: 0, name: t("المشاركة", "Participation", "Participation") },
    { minimum: 500, name: t("التميّز", "Distinction", "Distinction") },
    { minimum: 1000, name: t("الريادة", "Leadership", "Leadership") },
    { minimum: 2000, name: t("الأثر الوطني", "National impact", "Impact national") },
  ];
  const badges = [
    { id: "lifesaver", icon: Heart, label: t("منقذ حياة", "Lifesaver", "Sauveteur") },
    { id: "trainer", icon: Award, label: t("مدرّب", "Trainer", "Formateur") },
    { id: "rapid", icon: Zap, label: t("استجابة سريعة", "Rapid response", "Réponse rapide") },
    { id: "mentor", icon: Trophy, label: t("مرشد مهني", "Professional mentor", "Mentor professionnel") },
    { id: "excellence", icon: Star, label: t("تميّز سنوي", "Annual excellence", "Excellence annuelle") },
  ];

  if (!active) return <GlassCard className="p-6"><p>{t("لا يوجد مستجيب موثّق.", "No verified responder is available.", "Aucun intervenant vérifié disponible.")}</p></GlassCard>;

  const nextTier = tiers.find((tier) => tier.minimum > active.points);
  const currentTier = [...tiers].reverse().find((tier) => active.points >= tier.minimum)!;
  const progress = nextTier
    ? Math.min(100, ((active.points - currentTier.minimum) / (nextTier.minimum - currentTier.minimum)) * 100)
    : 100;
  const monthly = [72, 106, 94, 162, 138, 196].map((points, month) => ({
    month: new Date(2026, month, 1).toLocaleDateString(locale, { month: "short" }),
    points,
  }));
  const leaders = [...verified].sort((a, b) => b.points - a.points).slice(0, 5);

  return (
    <div className="space-y-6 animate-float-up">
      <PageHeader
        eyebrow={t("أثر يستحق التقدير", "Impact worth recognizing", "Un impact à reconnaître")}
        title={t("المكافآت والتقدير", "Rewards & Recognition", "Récompenses et reconnaissance")}
        subtitle={t("نقاط للمساهمة الموثّقة، لا لمجرد قبول التنبيهات.", "Points for verified contribution, not simply accepting alerts.", "Des points pour une contribution vérifiée, pas pour la simple acceptation d’alertes.")}
        actions={<SimLabel />}
      />
      <label className="block max-w-md space-y-2 text-sm">
        <span>{t("المستجيب النشط", "Active responder", "Intervenant actif")}</span>
        <select className="w-full rounded-xl border bg-surface p-3 text-foreground" value={active.id} onChange={(e) => setActive(e.target.value)}>
          {verified.map((r) => <option key={r.id} value={r.id}>{t(r.name)}</option>)}
        </select>
      </label>

      {lastAward?.responderId === active.id && (
        <GlassCard role="status" className="border-success/40 bg-success/10 p-5">
          <p className="flex items-center gap-3 font-semibold text-success"><Trophy aria-hidden />
            {t(`+${num(lastAward.points)} نقطة من الحادث ${lastAward.ref}`, `+${num(lastAward.points)} points from incident ${lastAward.ref}`, `+${num(lastAward.points)} points pour l’incident ${lastAward.ref}`)}
          </p>
        </GlassCard>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <GlassCard className="relative overflow-hidden p-6 lg:row-span-2">
          <Trophy aria-hidden className="mb-5 size-9 text-warning" />
          <h2 className="text-sm text-muted-foreground">{t("إجمالي النقاط السنوية — محاكاة", "Total annual points — simulation", "Total annuel des points — simulation")}</h2>
          <p className="my-4 text-6xl font-bold tracking-tight text-gradient"><AnimatedPoints key={active.id} value={active.points} /></p>
          <p className="font-semibold">{t(active.name)}</p>
          <p className="mt-2 text-xs text-muted-foreground">{t("رصيد سنوي تجريبي؛ لا يمثل استحقاقاً مالياً.", "Demo annual balance; not a financial entitlement.", "Solde annuel de démonstration ; aucun droit financier.")}</p>
        </GlassCard>
        <StatTile label={t("المهمات المكتملة", "Completed missions", "Missions terminées")} value={num(active.missions)} icon={Heart} tone="success" />
        <StatTile
          label={t("إنجازات التدريب", "Training achievements", "Acquis de formation")}
          value={num(active.trainingHours * TRAINING_POINTS_PER_HOUR)}
          hint={t(`${num(active.trainingHours)} ساعة × ${num(TRAINING_POINTS_PER_HOUR)} نقطة`, `${num(active.trainingHours)} hours × ${num(TRAINING_POINTS_PER_HOUR)} points`, `${num(active.trainingHours)} heures × ${num(TRAINING_POINTS_PER_HOUR)} points`)}
          icon={Award}
        />
        <StatTile
          label={t("المشاركة المهنية", "Professional participation", "Participation professionnelle")}
          value={t("مستجيب موثّق", "Verified responder", "Intervenant vérifié")}
          hint={t("لا يوجد رصيد مشاركة منفصل في المحاكاة.", "No separate participation-point balance in this demo.", "Aucun solde distinct de points de participation dans cette démo.")}
          icon={Trophy}
        />
        <GlassCard className="p-4">
          <h2 className="text-xs text-muted-foreground">{t("تقييم الأداء السنوي", "Annual performance rating", "Évaluation annuelle")}</h2>
          <div className="my-3 flex gap-1" aria-label={t(`${num(active.rating, 1)} من 5`, `${num(active.rating, 1)} out of 5`, `${num(active.rating, 1)} sur 5`)}>
            {[1, 2, 3, 4, 5].map((star) => <Star key={star} aria-hidden className={`size-5 ${star <= Math.round(active.rating) ? "fill-warning text-warning" : "text-muted-foreground"}`} />)}
          </div>
          <p className="text-sm">{num(active.rating, 1)} / {num(5)}</p>
        </GlassCard>
      </div>

      <GlassCard className="p-5 md:p-6">
        <h2 className="mb-4 text-xl font-semibold">{t("شارات التقدير", "Recognition badges", "Badges de reconnaissance")}</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {badges.map(({ id, icon: Icon, label }) => {
            const unlocked = active.badges.includes(id);
            return <div key={id} className={`rounded-xl border p-4 ${unlocked ? "border-medical/30 bg-medical/10" : "bg-surface text-muted-foreground"}`}>
              <Icon aria-hidden className={`mb-3 size-7 ${unlocked ? "text-medical" : "text-muted-foreground"}`} />
              <h3 className="text-sm font-semibold">{label}</h3>
              <p className="mt-2 flex items-center gap-1 text-xs">
                {!unlocked && <LockKeyhole aria-hidden className="size-3" />}
                {unlocked ? t("مكتسبة", "Earned", "Obtenu") : t("مقفلة", "Locked", "Verrouillé")}
              </p>
            </div>;
          })}
        </div>
      </GlassCard>

      <GlassCard className="space-y-4 p-5 md:p-6">
        <h2 className="text-xl font-semibold">{t("حوافز مالية باعتماد حكومي — مقترحة", "Government-approved financial incentives — proposed", "Incitations financières approuvées par l’État — proposées")}</h2>
        <p className="text-sm text-warning">{t("لم تعتمد هذه الحوافز. تخضع للموافقة الرسمية والتمويل والاتفاقيات؛ لا مبالغ أو استحقاقات مضمونة.", "These incentives are not approved. Official approval, funding, and agreements are required; no amounts or entitlements are guaranteed.", "Ces incitations ne sont pas approuvées. Autorisation officielle, financement et accords requis ; aucun montant ni droit garanti.")}</p>
        <div className="grid gap-3 sm:grid-cols-4">
          {tiers.map((tier) => <div key={tier.minimum} className={`rounded-xl border p-4 ${tier.minimum === currentTier.minimum ? "border-medical/50 bg-medical/10" : "bg-surface"}`}>
            <h3 className="font-semibold">{tier.name}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{num(tier.minimum)} {pointsLabel}</p>
          </div>)}
        </div>
        <p className="text-sm">{nextTier
          ? t(`${num(nextTier.minimum - active.points)} نقطة إلى ${nextTier.name}`, `${num(nextTier.minimum - active.points)} points to ${nextTier.name}`, `${num(nextTier.minimum - active.points)} points avant ${nextTier.name}`)
          : t("تم بلوغ أعلى مستوى تجريبي.", "Highest demo tier reached.", "Palier maximal de démonstration atteint.")}</p>
        <progress className="h-3 w-full accent-medical" max={100} value={progress} aria-label={t("التقدم إلى المستوى التالي", "Progress to next tier", "Progression vers le palier suivant")} />
      </GlassCard>

      <div className="grid gap-5 lg:grid-cols-2">
        <GlassCard className="space-y-4 p-5">
          <h2 className="text-xl font-semibold">{t("كيف تُحتسب النقاط؟", "How are points calculated?", "Comment les points sont-ils calculés ?")}</h2>
          <div className="grid grid-cols-3 gap-2">
            {([
              ["green", t("منخفضة", "Low", "Faible")],
              ["orange", t("متوسطة", "Moderate", "Modérée")],
              ["red", t("حرجة", "Critical", "Critique")],
            ] as const).map(([severity, label]) => <div key={severity} className="rounded-xl border bg-surface p-3 text-sm">
              <p>{label}</p><p className="mt-2 text-xl font-bold">{num(BASE_POINTS[severity])}</p>
            </div>)}
          </div>
          <p className="text-sm">{t("أساس الشدة + 15 عند الالتزام بالبروتوكول + تقييم الجودة × 5.", "Severity base + 15 for protocol compliance + quality rating × 5.", "Base selon la gravité + 15 pour le respect du protocole + note de qualité × 5.")}</p>
          <p className="text-sm text-muted-foreground">{t("فقط عند الإغلاق الموثّق من مركز العمليات وتأكيد المساهمة الميدانية. عدم تأكيد الحضور = 0. قبول التنبيه وحده = 0.", "Awarded only on verified operations-center closure with confirmed on-scene contribution. Unverified attendance = 0. Accepting an alert alone = 0.", "Attribués uniquement après clôture vérifiée par le centre et contribution sur place confirmée. Présence non vérifiée = 0. Simple acceptation d’une alerte = 0.")}</p>
        </GlassCard>
        <GlassCard className="min-w-0 p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-semibold">{t("النقاط الشهرية", "Monthly points", "Points mensuels")}</h2>
            <SimLabel />
          </div>
          <p className="mb-3 text-xs text-muted-foreground">{t("سلسلة توضيحية مستقلة عن الرصيد الفعلي للمستجيب.", "Illustrative series independent of the responder’s balance.", "Série illustrative indépendante du solde de l’intervenant.")}</p>
          <div className="h-60 w-full" role="img" aria-label={t("رسم توضيحي للنقاط من يناير إلى يونيو 2026", "Sample points chart, January to June 2026", "Graphique illustratif des points, janvier à juin 2026")}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthly} margin={{ top: 10, right: 12, bottom: 0, left: 0 }}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                <XAxis dataKey="month" stroke="var(--muted-foreground)" tick={{ fontSize: 11 }} />
                <YAxis stroke="var(--muted-foreground)" tickFormatter={(value: number) => num(value)} width={45} tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ background: "var(--surface)", borderColor: "var(--border)", color: "var(--foreground)", borderRadius: 12 }} />
                <Area type="monotone" dataKey="points" name={pointsLabel} stroke="var(--medical)" fill="var(--medical)" fillOpacity={0.16} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <details className="mt-3 text-xs text-muted-foreground">
            <summary className="cursor-pointer">{t("عرض قيم الرسم", "Show chart values", "Afficher les valeurs")}</summary>
            <ul className="mt-2 space-y-1">{monthly.map((row) => <li key={row.month}>{row.month}: {num(row.points)} {pointsLabel}</li>)}</ul>
          </details>
        </GlassCard>
      </div>

      <GlassCard className="p-5 md:p-6">
        <h2 className="mb-4 text-xl font-semibold">{t("المتصدرون — المستجيبون الموثّقون", "Leaderboard — verified responders", "Classement — intervenants vérifiés")}</h2>
        <ol className="divide-y divide-border">
          {leaders.map((r, index) => <li key={r.id} className="flex items-center gap-3 py-4">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-medical/15 font-semibold text-medical">{num(index + 1)}</span>
            <span className="min-w-0 flex-1 font-medium">{t(r.name)}</span>
            <span className="text-sm tabular-nums text-success">{num(r.points)} {pointsLabel}</span>
          </li>)}
        </ol>
      </GlassCard>
    </div>
  );
}
