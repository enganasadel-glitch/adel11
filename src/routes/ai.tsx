import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { AlertTriangle, Brain, Cpu, Loader2, ShieldCheck, Sparkles, Stethoscope } from "lucide-react";
import { useT } from "@/lib/i18n";
import { PageShell } from "@/components/layout/PageShell";
import { CategoryLabel, GlassCard, PageHeader, SeverityBadge, SimLabel } from "@/components/demo/ui";
import { CATEGORIES, SAMPLE_DESCRIPTIONS, SPECIALIZATIONS, type CategoryId } from "@/lib/demo/data";
import { assessIncident, type Assessment } from "@/lib/demo/ai";
import { assessWithAI, type AiAssessResult } from "@/lib/demo/ai.functions";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/ai")({
  head: () => ({
    meta: [
      { title: "AI Emergency Assessment Engine | FIRST RESPONSE 911" },
      { name: "description", content: "Try the preliminary AI assessment: describe an emergency in Arabic, English or French and see suggested category, severity, red flags and responder skills." },
      { property: "og:title", content: "FIRST RESPONSE 911 — AI Assessment Engine" },
      { property: "og:description", content: "Preliminary, multilingual AI triage support that never replaces official dispatch or medical professionals." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AiPage,
});

function AiPage() {
  const t = useT();
  const runAi = useServerFn(assessWithAI);
  const [desc, setDesc] = useState("");
  const [category, setCategory] = useState<CategoryId | "">("");
  const [danger, setDanger] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Assessment | null>(null);
  const [rules, setRules] = useState<Assessment | null>(null);
  const [failure, setFailure] = useState<Exclude<AiAssessResult, { ok: true }>["reason"] | null>(null);

  const run = async () => {
    if (!desc.trim()) return;
    const input = { description: desc, selectedCategory: category || null, danger };
    setRules(assessIncident(input));
    setResult(null);
    setFailure(null);
    setLoading(true);
    try {
      const r = await runAi({ data: input });
      if (r.ok) setResult(r.assessment);
      else setFailure(r.reason);
    } catch {
      setFailure("failed");
    } finally {
      setLoading(false);
    }
  };

  const failureText = failure === "quota"
    ? t("حساب OpenAI المرتبط لا يملك رصيداً حالياً — يُعرض تقييم المحرك المدمج بدلاً منه.", "The connected OpenAI account has no credit right now — showing the built-in engine instead.", "Le compte OpenAI connecté n'a plus de crédit — moteur intégré affiché.")
    : t("تعذّر الوصول إلى الذكاء الاصطناعي الآن — يُعرض تقييم المحرك المدمج.", "The AI could not be reached right now — showing the built-in engine.", "L'IA est injoignable — moteur intégré affiché.");

  return (
    <PageShell>
      <PageHeader
        eyebrow={t("محرك التقييم الذكي", "AI assessment engine", "Moteur d'évaluation IA")}
        title={t("تقييم أولي متعدد اللغات للحالة الطارئة", "Multilingual preliminary emergency assessment", "Évaluation préliminaire multilingue")}
        subtitle={t("صِف الحالة بالعربية أو الإنجليزية أو الفرنسية. يقترح النظام الفئة والخطورة ومؤشرات الخطر والتخصصات — دون تشخيص ودون أن يؤخر الإرسال الرسمي.", "Describe the situation in Arabic, English or French. The system suggests category, severity, red flags and skills — without diagnosing and without delaying official dispatch.", "Décrivez la situation en arabe, anglais ou français. Le système suggère catégorie, gravité et compétences — sans diagnostic ni retard de l'envoi officiel.")}
        actions={<SimLabel>{t("دعم قرار أولي فقط", "Preliminary decision support only", "Aide à la décision préliminaire")}</SimLabel>}
      />

      <div className="mt-8 grid gap-5 lg:grid-cols-[1fr_1.1fr]">
        <GlassCard className="p-5 md:p-6">
          <label htmlFor="ai-desc" className="text-sm font-semibold">{t("وصف الحالة", "Describe the emergency", "Décrivez l'urgence")}</label>
          <textarea
            id="ai-desc"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            rows={5}
            maxLength={1500}
            placeholder={t("مثال: رجل سقط فجأة في السوق ولا يستجيب…", "e.g. A man suddenly collapsed in the market and is not responding…", "ex. Un homme s'est effondré et ne répond plus…")}
            className="mt-2 w-full rounded-xl border border-border bg-surface p-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            {SAMPLE_DESCRIPTIONS.slice(0, 6).map((s, i) => (
              <button key={i} type="button" onClick={() => { setDesc(t(s.text)); setCategory(""); }} className="rounded-full border border-border bg-surface-2 px-3 py-1 text-xs hover:bg-accent">
                <CategoryLabel id={s.category} />
              </button>
            ))}
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="space-y-2 text-sm">
              <span className="font-semibold">{t("الفئة التي اختارها المبلّغ", "Category chosen by reporter", "Catégorie choisie")}</span>
              <select value={category} onChange={(e) => setCategory(e.target.value as CategoryId | "")} className="w-full rounded-xl border border-border bg-surface p-2.5 text-foreground">
                <option value="">{t("بدون", "None", "Aucune")}</option>
                {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{t(c.label)}</option>)}
              </select>
            </label>
            <fieldset className="space-y-2 text-sm">
              <legend className="font-semibold">{t("خطر فوري؟", "Immediate danger?", "Danger immédiat ?")}</legend>
              <div className="flex gap-2">
                {([[true, t("نعم", "Yes", "Oui")], [false, t("لا", "No", "Non")], [null, t("غير متأكد", "Not sure", "Incertain")]] as const).map(([v, label]) => (
                  <button key={String(v)} type="button" onClick={() => setDanger(v)} className={cn("flex-1 rounded-xl border px-2 py-2 text-xs", danger === v ? "border-medical bg-medical/15 text-medical" : "border-border bg-surface")}>{label}</button>
                ))}
              </div>
            </fieldset>
          </div>
          <button type="button" onClick={run} disabled={loading || !desc.trim()} className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-medical px-5 py-3 font-semibold text-medical-foreground shadow-medical disabled:opacity-50">
            {loading ? <Loader2 className="size-5 animate-spin" /> : <Sparkles className="size-5" />}
            {loading ? t("جارٍ التحليل…", "Analyzing…", "Analyse…") : t("حلّل الحالة", "Analyze", "Analyser")}
          </button>
        </GlassCard>

        <div className="space-y-4">
          {!rules && !loading && (
            <GlassCard className="grid min-h-64 place-items-center p-8 text-center text-muted-foreground">
              <div>
                <Brain className="mx-auto size-10 text-medical" />
                <p className="mt-3 text-sm">{t("اكتب وصفاً أو اختر مثالاً ثم اضغط «حلّل الحالة».", "Write a description or pick an example, then press Analyze.", "Saisissez une description puis Analyser.")}</p>
              </div>
            </GlassCard>
          )}
          {loading && (
            <GlassCard className="flex items-center gap-3 p-6 text-sm text-muted-foreground"><Loader2 className="size-5 animate-spin text-medical" /> {t("الذكاء الاصطناعي يقرأ الوصف…", "The AI is reading the description…", "L'IA lit la description…")}</GlassCard>
          )}
          {failure && (
            <div role="status" className="flex items-start gap-2 rounded-xl border border-warning/40 bg-warning/10 p-3 text-sm text-warning"><AlertTriangle className="mt-0.5 size-4 shrink-0" /> {failureText}</div>
          )}
          {(result || (failure && rules)) && <AssessmentCard a={(result ?? rules)!} />}
          {result && rules && (
            <GlassCard className="p-4 text-xs text-muted-foreground">
              <p className="flex items-center gap-2"><Cpu className="size-4" /> {t("للمقارنة — المحرك المدمج (بدون إنترنت):", "For comparison — built-in offline engine:", "Comparaison — moteur intégré :")} <SeverityBadge severity={rules.severity} short /> <CategoryLabel id={rules.categories[0]!.id} /></p>
            </GlassCard>
          )}
        </div>
      </div>

      <GlassCard className="mt-6 p-5 md:p-6">
        <h2 className="flex items-center gap-2 font-semibold"><ShieldCheck className="size-5 text-success" /> {t("حدود الذكاء الاصطناعي في المنصة", "AI boundaries in the platform", "Limites de l'IA")}</h2>
        <ul className="mt-3 grid gap-2 text-sm text-muted-foreground md:grid-cols-2">
          <li>• {t("الإرسال الرسمي يتم فوراً ولا ينتظر نتيجة الذكاء الاصطناعي.", "Official dispatch is immediate and never waits for the AI.", "L'envoi officiel n'attend jamais l'IA.")}</li>
          <li>• {t("لا يشخّص ولا يصف علاجاً ولا يلغي أي إرسال.", "It never diagnoses, prescribes or cancels dispatch.", "Aucun diagnostic, prescription ni annulation.")}</li>
          <li>• {t("عند الشك يختار الخطورة الأعلى، ولا يخفّض خطراً أعلنه المبلّغ.", "When unsure it picks the higher severity and never downgrades reported danger.", "En cas de doute, gravité la plus haute.")}</li>
          <li>• {t("القرار النهائي لمركز العمليات والمختصين.", "Final decisions belong to the operations center and professionals.", "La décision finale revient aux professionnels.")}</li>
        </ul>
      </GlassCard>
    </PageShell>
  );
}

function AssessmentCard({ a }: { a: Assessment }) {
  const t = useT();
  const isAi = a.source === "ai";
  return (
    <GlassCard className="p-5 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold", isAi ? "bg-medical/15 text-medical" : "bg-muted text-muted-foreground")}>
          {isAi ? <Sparkles className="size-3.5" /> : <Cpu className="size-3.5" />}
          {isAi ? t("تقييم ذكاء اصطناعي (OpenAI)", "AI assessment (OpenAI)", "Évaluation IA (OpenAI)") : t("المحرك المدمج", "Built-in engine", "Moteur intégré")}
        </span>
        <SeverityBadge severity={a.severity} />
      </div>
      <p className="mt-4 text-sm leading-relaxed">{t(a.summary)}</p>
      <h3 className="mt-5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t("الفئات المرجّحة", "Likely categories", "Catégories probables")}</h3>
      <ul className="mt-2 space-y-2">
        {a.categories.map((c) => (
          <li key={c.id} className="text-sm">
            <div className="flex items-center justify-between gap-2"><CategoryLabel id={c.id} /><span className="font-mono text-xs">{Math.round(c.confidence * 100)}%</span></div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-gradient-medical" style={{ width: `${Math.round(c.confidence * 100)}%` }} /></div>
          </li>
        ))}
      </ul>
      {a.redFlags.length > 0 && (
        <>
          <h3 className="mt-5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t("مؤشرات الخطر", "Red flags", "Signaux d'alerte")}</h3>
          <div className="mt-2 flex flex-wrap gap-2">{a.redFlags.map((f) => <span key={f} className="rounded-full border border-emergency/40 bg-emergency/10 px-2.5 py-0.5 text-xs text-emergency">{f}</span>)}</div>
        </>
      )}
      <h3 className="mt-5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t("التخصصات المقترحة", "Suggested specializations", "Spécialités suggérées")}</h3>
      <div className="mt-2 flex flex-wrap gap-2">{a.specializations.map((s) => <span key={s} className="inline-flex items-center gap-1 rounded-full bg-surface-2 px-2.5 py-0.5 text-xs"><Stethoscope className="size-3" /> {t(SPECIALIZATIONS[s])}</span>)}</div>
      <ul className="mt-5 space-y-1 border-t border-border pt-3 text-[11px] text-muted-foreground">{a.protocols.map((p, i) => <li key={i}>{t(p)}</li>)}</ul>
    </GlassCard>
  );
}
