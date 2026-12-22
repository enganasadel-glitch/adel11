import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Activity, ArrowLeft, ArrowRight, BellRing, Brain, Building2, CheckCircle2, Clock, Flame, HeartPulse, Hospital,
  Landmark, MapPinned, Network, Radio, ShieldCheck, Siren, Stethoscope, Timer, Truck, UserRoundCheck, Users,
} from "lucide-react";
import heroImg from "@/assets/hero-emergency.jpg";
import { useLang, useT } from "@/lib/i18n";
import { GlassCard, SimLabel } from "@/components/demo/ui";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "FIRST RESPONSE 911 — Every Second Matters | كل ثانية تصنع فرقاً" },
      { name: "description", content: "Jordan's national smart emergency-response platform prototype: AI-assisted incident assessment, verified first-responder matching and a live operations center." },
      { property: "og:title", content: "FIRST RESPONSE 911 — When Every Second Matters, Help Is Already Nearby" },
      { property: "og:description", content: "A unified national first-response ecosystem connecting citizens, verified professionals and official emergency services in Jordan." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

function Landing() {
  const t = useT();
  const { dir } = useLang();
  const Arrow = dir === "rtl" ? ArrowLeft : ArrowRight;

  const pillars = [
    { icon: Clock, tone: "emergency", k: t("المشكلة", "The problem", "Le problème"), v: t("تأخر الاستجابة الأولية في الدقائق الحرجة الأولى", "Delayed first response in the critical first minutes", "Retard des premiers secours dans les minutes critiques") },
    { icon: Network, tone: "medical", k: t("الحل", "The solution", "La solution"), v: t("منصة وطنية موحّدة للاستجابة الأولى", "A unified national first-response platform", "Une plateforme nationale unifiée") },
    { icon: Brain, tone: "medical", k: t("الابتكار", "The innovation", "L'innovation"), v: t("تقييم بالذكاء الاصطناعي ومطابقة جغرافية للمستجيبين", "AI-assisted assessment & geographic responder matching", "Évaluation IA et appariement géographique") },
    { icon: Activity, tone: "success", k: t("الأثر", "The impact", "L'impact"), v: t("تدخل أولي أسرع وتنسيق أفضل", "Faster initial intervention, better coordination", "Intervention plus rapide, meilleure coordination") },
    { icon: Landmark, tone: "warning", k: t("الرؤية", "The vision", "La vision"), v: t("منظومة وطنية متصلة للاستجابة للطوارئ", "A connected national emergency ecosystem", "Un écosystème national connecté") },
  ] as const;

  const steps = [
    { icon: Siren, title: t("طلب المساعدة", "Request help", "Demander de l'aide"), body: t("ضغطة واحدة تحدد الموقع وتصنّف الحالة بالصوت أو النص.", "One tap captures location and the incident by voice or text.", "Un appui capture la position et l'incident.") },
    { icon: Radio, title: t("إرسال رسمي فوري", "Instant official dispatch", "Envoi officiel immédiat"), body: t("يُبلَّغ الدفاع المدني والإسعاف فوراً — دون انتظار أي متطوع.", "Civil Defense & ambulance are notified at once — never waiting for a volunteer.", "Protection civile et ambulance alertées sans attendre.") },
    { icon: Brain, title: t("تقييم ذكي أولي", "AI pre-assessment", "Pré-évaluation IA"), body: t("تحليل الوصف واقتراح الخطورة والتخصصات المطلوبة.", "Analyzes the description, suggests severity and needed skills.", "Analyse, gravité suggérée et compétences requises.") },
    { icon: UserRoundCheck, title: t("أقرب مستجيب مؤهل", "Nearest qualified responder", "Intervenant qualifié le plus proche"), body: t("تنبيه المهنيين الموثّقين القريبين ضمن نطاق ممارستهم فقط.", "Alerts verified nearby professionals — only within their scope.", "Alerte des professionnels vérifiés dans leur champ.") },
  ];

  const network = [
    { icon: Stethoscope, l: t("أطباء", "Doctors", "Médecins") },
    { icon: HeartPulse, l: t("ممرضون", "Nurses", "Infirmiers") },
    { icon: Truck, l: t("مسعفون", "Paramedics", "Ambulanciers") },
    { icon: Flame, l: t("إطفائيون", "Firefighters", "Pompiers") },
    { icon: ShieldCheck, l: t("الدفاع المدني", "Civil Defense", "Protection civile") },
    { icon: Users, l: t("فرق إنقاذ", "Rescue teams", "Sauveteurs") },
    { icon: Hospital, l: t("مستشفيات", "Hospitals", "Hôpitaux") },
    { icon: Building2, l: t("مؤسسات حكومية", "Government bodies", "Institutions") },
  ];

  return (
    <main>
      {/* HERO */}
      <section className="relative isolate overflow-hidden">
        <img src={heroImg} alt="" width={1920} height={1088} className="absolute inset-0 -z-10 h-full w-full object-cover opacity-55" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-background via-background/70 to-background/30" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-l from-background via-background/60 to-transparent ltr:bg-gradient-to-r" />
        <div className="grid-backdrop absolute inset-0 -z-10 opacity-40" />
        <div className="mx-auto max-w-[1440px] px-4 pb-24 pt-16 md:px-6 md:pb-32 md:pt-28">
          <div className="max-w-3xl animate-float-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-emergency/40 bg-emergency/10 px-3 py-1 text-xs font-semibold text-emergency">
              <span className="size-1.5 animate-blink rounded-full bg-emergency" />
              {t("المنصة الوطنية الذكية للاستجابة للطوارئ — الأردن", "National Smart Emergency Response Platform — Jordan", "Plateforme nationale intelligente d'urgence — Jordanie")}
            </span>
            <h1 className="mt-6 text-4xl font-bold leading-[1.15] tracking-tight md:text-6xl">
              <span className="text-gradient">{t("عندما تكون كل ثانية مهمة، المساعدة أقرب إليك.", "When Every Second Matters, Help Is Already Nearby.", "Quand chaque seconde compte, l'aide est déjà proche.")}</span>
            </h1>
            <p className="mt-3 text-lg font-medium text-muted-foreground md:text-xl" dir={dir === "rtl" ? "ltr" : "rtl"}>
              {dir === "rtl" ? "When Every Second Matters, Help Is Already Nearby." : "عندما تكون كل ثانية مهمة، المساعدة أقرب إليك."}
            </p>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-foreground/85 md:text-lg">
              {t(
                "FIRST RESPONSE 911 منظومة رقمية موحّدة تربط المواطنين والزوار بالأطباء والممرضين والمسعفين وفرق الإنقاذ والدفاع المدني والمستشفيات — لتقليص الزمن بين وقوع الحادث وبدء الاستجابة المؤهلة، مع إبلاغ الجهات الرسمية فوراً والتنسيق معها.",
                "FIRST RESPONSE 911 is a unified digital ecosystem connecting citizens and visitors with doctors, nurses, paramedics, rescue teams, Civil Defense and hospitals — shrinking the time between an incident and qualified first response, while notifying and coordinating with official services at once.",
                "FIRST RESPONSE 911 relie citoyens et visiteurs aux médecins, infirmiers, ambulanciers, sauveteurs, protection civile et hôpitaux — pour réduire le délai avant les premiers secours qualifiés, en coordination immédiate avec les services officiels.",
              )}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/demo" className="group inline-flex items-center gap-2 rounded-xl bg-gradient-emergency px-6 py-3.5 text-base font-bold text-emergency-foreground shadow-emergency transition-transform hover:scale-[1.02]">
                <Siren className="size-5" /> {t("ابدأ العرض التفاعلي", "Start Demo", "Lancer la démo")}
                <Arrow className="size-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link to="/operations" className="glass inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-base font-semibold hover:bg-accent">
                <MapPinned className="size-5 text-medical" /> {t("مركز العمليات المباشر", "Live Operations Center", "Centre d'opérations")}
              </Link>
            </div>
            <p className="mt-8 text-sm font-semibold tracking-wide text-muted-foreground">
              Every Second Matters — <span className="text-foreground">كل ثانية تصنع فرقاً</span>
            </p>
          </div>
        </div>
      </section>

      {/* FIVE MESSAGES */}
      <section className="mx-auto -mt-12 max-w-[1440px] px-4 md:px-6">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {pillars.map((p, i) => (
            <GlassCard key={i} className="animate-float-up p-5" style={{ animationDelay: `${i * 80}ms` }}>
              <p.icon className={cn("size-6", { emergency: "text-emergency", medical: "text-medical", success: "text-success", warning: "text-warning" }[p.tone])} />
              <p className="mt-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">{p.k}</p>
              <p className="mt-1 text-sm font-medium leading-snug">{p.v}</p>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <Section eyebrow={t("كيف تعمل المنصة", "How it works", "Fonctionnement")} title={t("أربع خطوات متوازية خلال ثوانٍ", "Four parallel steps, within seconds", "Quatre étapes parallèles en quelques secondes")}>
        <div className="grid gap-4 md:grid-cols-4">
          {steps.map((s, i) => (
            <GlassCard key={i} className="relative p-6">
              <span className="absolute end-5 top-5 font-mono text-4xl font-bold text-foreground/10">0{i + 1}</span>
              <span className="grid size-12 place-items-center rounded-xl bg-medical/15 text-medical"><s.icon className="size-6" /></span>
              <h3 className="mt-5 text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.body}</p>
            </GlassCard>
          ))}
        </div>
      </Section>

      {/* NATIONAL MODEL */}
      <Section eyebrow={t("نموذج وطني جديد", "A new national model", "Un nouveau modèle national")} title={t("نموذج وطني جديد للاستجابة للطوارئ في الأردن", "A NEW NATIONAL MODEL FOR EMERGENCY RESPONSE IN JORDAN", "UN NOUVEAU MODÈLE NATIONAL D'INTERVENTION D'URGENCE EN JORDANIE")}>
        <GlassCard className="grid-backdrop overflow-hidden p-6 md:p-10">
          <div className="grid items-center gap-6 lg:grid-cols-[1fr_auto_1.2fr_auto_1fr]">
            <ModelNode icon={Siren} tone="emergency" title={t("المبلّغ", "Reporter", "Déclarant")} body={t("مواطن، مقيم أو زائر", "Citizen, resident or visitor", "Citoyen, résident ou visiteur")} />
            <Flow />
            <ModelNode icon={Brain} tone="medical" title="FIRST RESPONSE 911" body={t("تحديد الموقع • تقييم أولي • مطابقة المستجيبين • سجل تدقيق", "Geolocation • AI pre-assessment • responder matching • audit log", "Géolocalisation • pré-évaluation IA • appariement • audit")} big />
            <Flow />
            <div className="grid gap-3">
              <ModelNode icon={Radio} tone="emergency" title={t("① إرسال رسمي فوري", "① Immediate official dispatch", "① Envoi officiel immédiat")} body={t("الدفاع المدني والإسعاف — لا ينتظر أي متطوع", "Civil Defense & ambulance — never waits for volunteers", "Protection civile & ambulance — sans attendre")} />
              <ModelNode icon={BellRing} tone="success" title={t("② مستجيبون موثّقون قريبون", "② Verified nearby responders", "② Intervenants vérifiés")} body={t("استجابة أولية ضمن نطاق الممارسة حتى وصول الفريق الرسمي", "First response within scope until official team arrives", "Premiers secours jusqu'à l'arrivée officielle")} />
            </div>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2 text-xs text-muted-foreground">
            <Building2 className="size-4 text-medical" /> {t("مركز العمليات يراقب المسارين معاً ويحدّث الحالة لحظياً", "The operations center monitors both tracks and updates status live", "Le centre supervise les deux volets en temps réel")}
          </div>
        </GlassCard>
      </Section>

      {/* AI */}
      <Section eyebrow={t("تقنيات الذكاء الاصطناعي", "AI technology", "Technologie IA")} title={t("ذكاء اصطناعي يدعم القرار — ولا يتخذه", "AI that supports decisions — never makes them", "Une IA qui aide à décider — sans décider")}>
        <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-widest text-medical">{t("تقييم أولي", "Preliminary assessment", "Évaluation préliminaire")}</span>
              <SimLabel />
            </div>
            <p className="mt-4 rounded-xl border border-border bg-surface p-4 text-sm">"{t("رجل سقط فجأة ويشكو من ألم شديد في الصدر", "A man collapsed suddenly with severe chest pain", "Un homme s'est effondré avec une douleur thoracique")}"</p>
            <div className="mt-4 space-y-3">
              {[
                [t("طارئ قلبي", "Cardiac emergency", "Urgence cardiaque"), 91, "bg-emergency"],
                [t("فقدان وعي", "Unconsciousness", "Perte de connaissance"), 64, "bg-warning"],
                [t("صعوبة تنفس", "Breathing difficulty", "Difficulté respiratoire"), 38, "bg-medical"],
              ].map(([l, v, c]) => (
                <div key={l as string}>
                  <div className="flex justify-between text-sm"><span>{l}</span><span className="tabular-nums text-muted-foreground">{v}%</span></div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-muted"><div className={cn("h-full rounded-full", c as string)} style={{ width: `${v}%` }} /></div>
                </div>
              ))}
            </div>
            <p className="mt-5 text-xs text-muted-foreground">{t("التقييم أولي فقط. الذكاء الاصطناعي لا يشخّص ولا يصرّح بالعلاج ولا يلغي الإرسال ولا يتجاوز قرار المختصين.", "Preliminary only. AI never diagnoses, authorizes treatment, cancels dispatch or overrides professionals.", "Préliminaire uniquement. L'IA ne diagnostique pas et ne remplace pas les professionnels.")}</p>
          </GlassCard>
          <div className="grid gap-3">
            {[
              [Brain, t("تحليل وصف البلاغ بالعربية والإنجليزية والفرنسية", "Analyzes reports in Arabic, English and French", "Analyse en arabe, anglais et français")],
              [Activity, t("تصنيف خطورة: أخضر • برتقالي • أحمر", "Severity triage: Green • Orange • Red", "Triage : Vert • Orange • Rouge")],
              [UserRoundCheck, t("اقتراح التخصصات وأقرب المستجيبين المتاحين", "Suggests specializations & nearest available responders", "Suggère spécialités et intervenants")],
              [Timer, t("ملخصات فورية لمركز العمليات", "Instant summaries for the operations center", "Résumés instantanés pour le centre")],
            ].map(([Icon, l], i) => {
              const I = Icon as typeof Brain;
              return (
                <GlassCard key={i} className="flex items-center gap-4 p-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-medical/15 text-medical"><I className="size-5" /></span>
                  <span className="text-sm font-medium">{l as string}</span>
                </GlassCard>
              );
            })}
            <Link to="/ai" className="inline-flex items-center gap-2 self-start rounded-xl bg-gradient-medical px-5 py-3 text-sm font-semibold text-medical-foreground shadow-medical">
              {t("جرّب محرك التقييم", "Try the assessment engine", "Essayer le moteur")} <Arrow className="size-4" />
            </Link>
          </div>
        </div>
      </Section>

      {/* NETWORK */}
      <Section eyebrow={t("شبكة الطوارئ", "Emergency network", "Réseau d'urgence")} title={t("شبكة وطنية واحدة لكل من ينقذ الأرواح", "One national network for everyone who saves lives", "Un réseau national pour ceux qui sauvent des vies")}>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {network.map((n, i) => (
            <GlassCard key={i} className="flex flex-col items-center gap-3 p-6 text-center transition-colors hover:bg-accent/60">
              <n.icon className="size-8 text-medical" />
              <span className="text-sm font-medium">{n.l}</span>
            </GlassCard>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/network" className="inline-flex items-center gap-2 rounded-xl border border-border px-5 py-3 text-sm font-semibold hover:bg-accent">
            {t("الشبكة الوطنية للمستجيبين", "National Responder Network", "Réseau national")} <Arrow className="size-4" />
          </Link>
          <Link to="/register" className="inline-flex items-center gap-2 rounded-xl border border-border px-5 py-3 text-sm font-semibold hover:bg-accent">
            {t("سجّل كمستجيب", "Register as a responder", "S'inscrire comme intervenant")} <Arrow className="size-4" />
          </Link>
        </div>
      </Section>

      {/* IMPACT */}
      <Section eyebrow={t("الأثر الوطني", "National impact", "Impact national")} title={t("ما يمكن أن يتغيّر عندما تُختصر الدقائق الأولى", "What changes when the first minutes shrink", "Ce qui change quand les premières minutes raccourcissent")}>
        <div className="grid gap-4 md:grid-cols-4">
          {[
            ["< 5 " + t("ث", "s", "s"), t("هدف زمن إيصال التنبيه", "Target alert delivery time", "Délai cible d'alerte")],
            ["3–6 " + t("د", "min", "min"), t("هدف بدء الاستجابة الأولية", "Target first-response window", "Fenêtre cible des premiers secours")],
            ["12", t("محافظة مغطاة في النموذج", "Governorates modeled", "Gouvernorats modélisés")],
            ["100%", t("بلاغات تُرسل رسمياً فوراً", "Reports dispatched officially at once", "Signalements transmis immédiatement")],
          ].map(([v, l], i) => (
            <GlassCard key={i} className="p-6">
              <p className="text-3xl font-bold tabular-nums text-gradient md:text-4xl" dir="ltr">{v}</p>
              <p className="mt-2 text-sm text-muted-foreground">{l}</p>
            </GlassCard>
          ))}
        </div>
        <p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground"><SimLabel>{t("أهداف تصميمية", "Design targets", "Objectifs")}</SimLabel> {t("أهداف مقترحة للنموذج وليست إحصاءات وطنية.", "Proposed targets for the model — not national statistics.", "Objectifs proposés — pas des statistiques nationales.")}</p>
      </Section>

      {/* CLOSING */}
      <section className="mx-auto mt-24 max-w-[1440px] px-4 md:px-6">
        <div className="relative overflow-hidden rounded-3xl border border-emergency/30 bg-gradient-to-br from-emergency/20 via-surface to-medical/20 p-10 text-center md:p-16">
          <div className="grid-backdrop absolute inset-0 opacity-50" />
          <div className="relative">
            <CheckCircle2 className="mx-auto size-10 text-success" />
            <p className="mx-auto mt-6 max-w-4xl text-2xl font-bold leading-snug md:text-4xl">
              {t("FIRST RESPONSE 911 — نربط الناس والمهنيين وخدمات الطوارئ لإنقاذ الأرواح.", "FIRST RESPONSE 911 — Connecting People, Professionals and Emergency Services to Save Lives.", "FIRST RESPONSE 911 — Relier citoyens, professionnels et services d'urgence pour sauver des vies.")}
            </p>
            <Link to="/demo" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-gradient-emergency px-7 py-4 text-base font-bold text-emergency-foreground shadow-emergency">
              <Siren className="size-5" /> {t("ابدأ العرض التفاعلي", "Start Demo", "Lancer la démo")}
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

function Section({ eyebrow, title, children }: { eyebrow: string; title: string; children: React.ReactNode }) {
  return (
    <section className="mx-auto mt-24 max-w-[1440px] px-4 md:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-medical">{eyebrow}</p>
      <h2 className="mt-2 max-w-4xl text-2xl font-bold tracking-tight md:text-4xl">{title}</h2>
      <div className="mt-8">{children}</div>
    </section>
  );
}

function ModelNode({ icon: Icon, title, body, tone, big }: { icon: typeof Siren; title: string; body: string; tone: "emergency" | "medical" | "success"; big?: boolean }) {
  const toneCls = { emergency: "text-emergency bg-emergency/15 border-emergency/30", medical: "text-medical bg-medical/15 border-medical/30", success: "text-success bg-success/15 border-success/30" }[tone];
  return (
    <div className={cn("rounded-2xl border bg-surface/80 p-5", big && "p-7 shadow-medical", toneCls.split(" ").at(-1))}>
      <span className={cn("grid size-11 place-items-center rounded-xl", toneCls)}><Icon className="size-5" /></span>
      <p className={cn("mt-3 font-semibold text-foreground", big && "text-lg")} dir={title === "FIRST RESPONSE 911" ? "ltr" : undefined}>{title}</p>
      <p className="mt-1 text-sm text-muted-foreground">{body}</p>
    </div>
  );
}

function Flow() {
  return (
    <div className="flex justify-center lg:block" aria-hidden>
      <div className="h-8 w-px bg-gradient-to-b from-medical to-transparent lg:h-px lg:w-12 lg:bg-gradient-to-r" />
    </div>
  );
}
