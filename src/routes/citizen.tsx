import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useRef, useState } from "react";
import {
  AlertTriangle, ArrowLeft, ArrowRight, CheckCircle2, Circle, Crosshair, HelpCircle, Loader2, MapPin, Mic, MicOff, Phone,
  Plane, Plus, ShieldCheck, Siren, User,
} from "lucide-react";
import { useLang, useT } from "@/lib/i18n";
import { CATEGORIES, govById, SAMPLE_DESCRIPTIONS, DEMO_CITIZEN, type CategoryId } from "@/lib/demo/data";
import { useDemoStore, type Incident } from "@/lib/demo/store";
import { useServerFn } from "@tanstack/react-start";
import { assessWithAI } from "@/lib/demo/ai.functions";
import { officialPosition, officialRemaining, responderPosition } from "@/lib/demo/sim";
import { PageShell } from "@/components/layout/PageShell";
import { CategoryIcon, CategoryLabel, GlassCard, SeverityBadge, SimLabel, useClock, useNow } from "@/components/demo/ui";
import { JordanMap, type MapLine, type MapMarker } from "@/components/demo/JordanMap";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/citizen")({
  head: () => ({
    meta: [
      { title: "Citizen App — Request Emergency Help | FIRST RESPONSE 911" },
      { name: "description", content: "Stress-friendly citizen and visitor interface: one red button to request emergency help, share location and track live status." },
      { property: "og:title", content: "FIRST RESPONSE 911 — Citizen App" },
      { property: "og:description", content: "Request emergency help, describe by voice or text and follow the response live." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CitizenPage,
});

type Step = "home" | "locating" | "category" | "describe" | "danger" | "status";

function CitizenPage() {
  return (
    <PageShell demo>
      <CitizenApp />
    </PageShell>
  );
}

function CitizenApp() {
  const t = useT();
  const { dir, lang } = useLang();
  const Back = dir === "rtl" ? ArrowRight : ArrowLeft;
  const createIncident = useDemoStore((s) => s.createIncident);
  const citizenIncidentId = useDemoStore((s) => s.citizenIncidentId);
  const clearCitizenIncident = useDemoStore((s) => s.clearCitizenIncident);
  const applyAiAssessment = useDemoStore((s) => s.applyAiAssessment);
  const runAi = useServerFn(assessWithAI);
  const incident = useDemoStore((s) => s.incidents.find((i) => i.id === s.citizenIncidentId));

  const [step, setStep] = useState<Step>(citizenIncidentId ? "status" : "home");
  const [profile, setProfile] = useState<"citizen" | "visitor">("citizen");
  const [loc, setLoc] = useState<{ lat: number; lng: number; source: "gps" | "demo" } | null>(null);
  const [category, setCategory] = useState<CategoryId | null>(null);
  const [desc, setDesc] = useState("");
  const [listening, setListening] = useState(false);
  const recRef = useRef<{ stop: () => void } | null>(null);

  const startRequest = () => {
    setStep("locating");
    const fallback = () => setTimeout(() => { setLoc({ lat: DEMO_CITIZEN.lat, lng: DEMO_CITIZEN.lng, source: "demo" }); setStep("category"); }, 1400);
    if (!navigator.geolocation) return fallback();
    let done = false;
    const timer = setTimeout(() => { if (!done) { done = true; fallback(); } }, 3500);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        const { latitude: lat, longitude: lng } = p.coords;
        const inJordan = lat > 29 && lat < 33.5 && lng > 34.8 && lng < 39.4;
        setLoc(inJordan ? { lat, lng, source: "gps" } : { lat: DEMO_CITIZEN.lat, lng: DEMO_CITIZEN.lng, source: "demo" });
        setTimeout(() => setStep("category"), 600);
      },
      () => { if (!done) { done = true; clearTimeout(timer); fallback(); } },
      { timeout: 3000 },
    );
  };

  const toggleVoice = () => {
    if (listening) { recRef.current?.stop(); setListening(false); return; }
    const W = window as unknown as { SpeechRecognition?: new () => SpeechRec; webkitSpeechRecognition?: new () => SpeechRec };
    const SR = W.SpeechRecognition ?? W.webkitSpeechRecognition;
    if (!SR) {
      // Simulated voice capture when the browser has no speech recognition.
      setListening(true);
      const sample = SAMPLE_DESCRIPTIONS.find((s) => s.category === category) ?? SAMPLE_DESCRIPTIONS[0];
      setTimeout(() => { setDesc(t(sample.text)); setListening(false); }, 1800);
      return;
    }
    const rec = new SR();
    rec.lang = lang === "ar" ? "ar-JO" : lang === "fr" ? "fr-FR" : "en-US";
    rec.interimResults = true;
    rec.onresult = (e) => setDesc(Array.from(e.results).map((r) => r[0].transcript).join(" "));
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recRef.current = rec;
    rec.start();
    setListening(true);
  };

  const submit = (danger: boolean | null) => {
    if (!loc || !category) return;
    const description = desc || t(CATEGORIES.find((c) => c.id === category)!.label);
    // Official dispatch happens instantly with the built-in engine; the real AI refines it in the background.
    const inc = createIncident({ category, description, lat: loc.lat, lng: loc.lng, danger, reporter: profile });
    setStep("status");
    runAi({ data: { description, selectedCategory: category, danger } })
      .then((r) => { if (r.ok) applyAiAssessment(inc.id, r.assessment); })
      .catch(() => { /* keep built-in assessment */ });
  };

  const restart = () => {
    clearCitizenIncident();
    setCategory(null);
    setDesc("");
    setLoc(null);
    setStep("home");
  };

  const stepIdx = { home: 0, locating: 1, category: 2, describe: 3, danger: 4, status: 5 }[step];

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,440px)_1fr]">
      {/* PHONE APP */}
      <div className="mx-auto w-full max-w-[440px]">
        <div className="overflow-hidden rounded-[2.2rem] border border-border bg-surface shadow-glass ring-8 ring-surface-2/60">
          <div className="flex items-center justify-between border-b border-border px-5 py-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">{profile === "citizen" ? <User className="size-3.5" /> : <Plane className="size-3.5" />}{profile === "citizen" ? t("مواطن تجريبي", "Demo citizen", "Citoyen démo") : t("زائر أجنبي (تجريبي)", "Foreign visitor (demo)", "Visiteur étranger (démo)")}</span>
            <span className="flex items-center gap-1 text-success"><ShieldCheck className="size-3.5" /> {t("موثّق (محاكاة)", "Verified (sim)", "Vérifié (sim)")}</span>
          </div>
          {step !== "home" && step !== "status" && (
            <div className="flex items-center gap-3 px-5 pt-4">
              <button onClick={() => setStep(step === "locating" || step === "category" ? "home" : step === "describe" ? "category" : "describe")} className="grid size-10 place-items-center rounded-full border border-border" aria-label={t("رجوع", "Back", "Retour")}><Back className="size-4" /></button>
              <div className="flex flex-1 gap-1">{[1, 2, 3, 4].map((n) => <span key={n} className={cn("h-1.5 flex-1 rounded-full", stepIdx >= n ? "bg-emergency" : "bg-muted")} />)}</div>
            </div>
          )}

          <div className="min-h-[600px] p-5">
            {step === "home" && (
              <div className="flex flex-col items-center text-center">
                <div className="flex w-full rounded-xl border border-border p-1 text-xs">
                  {(["citizen", "visitor"] as const).map((p) => (
                    <button key={p} onClick={() => setProfile(p)} className={cn("flex-1 rounded-lg py-2 font-medium", profile === p ? "bg-medical text-medical-foreground" : "text-muted-foreground")}>
                      {p === "citizen" ? t("مواطن / مقيم", "Citizen / resident", "Citoyen / résident") : t("زائر أجنبي", "Foreign visitor", "Visiteur étranger")}
                    </button>
                  ))}
                </div>
                <p className="mt-8 text-sm text-muted-foreground">{t("هل تحتاج مساعدة طارئة؟", "Do you need emergency help?", "Besoin d'aide urgente ?")}</p>
                <button onClick={startRequest} className="relative mt-8 grid size-60 place-items-center rounded-full bg-gradient-emergency text-emergency-foreground shadow-emergency transition-transform active:scale-95" aria-label={t("اطلب مساعدة طارئة", "Request emergency help", "Demander de l'aide d'urgence")}>
                  <span className="absolute inset-0 animate-pulse-ring rounded-full bg-emergency/50" />
                  <span className="absolute inset-0 animate-pulse-ring rounded-full bg-emergency/40 [animation-delay:1s]" />
                  <span className="relative flex flex-col items-center gap-2 px-6">
                    <Siren className="size-14" />
                    <span className="text-lg font-black leading-tight">{t("اطلب مساعدة طارئة", "REQUEST EMERGENCY HELP", "DEMANDER DE L'AIDE")}</span>
                  </span>
                </button>
                <p className="mt-10 max-w-xs text-xs text-muted-foreground">{t("سيتم تحديد موقعك وإبلاغ الجهات الرسمية فوراً، وتنبيه المستجيبين المؤهلين القريبين.", "Your location is detected, official services are notified immediately and nearby qualified responders are alerted.", "Votre position est détectée, les services officiels prévenus immédiatement.")}</p>
                <a href="tel:911" className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-emergency/60 py-4 text-base font-bold text-emergency">
                  <Phone className="size-5" /> {t("اتصال فوري بـ 911", "Call 911 now", "Appeler le 911")}
                </a>
                {incident && (
                  <button onClick={() => setStep("status")} className="mt-3 text-xs text-medical underline">{t("عرض بلاغي الحالي", "View my current report", "Voir mon signalement")}</button>
                )}
              </div>
            )}

            {step === "locating" && (
              <div className="flex h-full min-h-[520px] flex-col items-center justify-center text-center">
                <div className="relative grid size-32 place-items-center">
                  <span className="absolute inset-0 animate-pulse-ring rounded-full bg-medical/40" />
                  <span className="absolute inset-4 animate-pulse-ring rounded-full bg-medical/30 [animation-delay:.6s]" />
                  <Crosshair className="relative size-12 text-medical" />
                </div>
                <p className="mt-8 text-lg font-semibold">{t("جارٍ تحديد موقعك…", "Detecting your location…", "Localisation en cours…")}</p>
                <p className="mt-2 text-sm text-muted-foreground">{t("ابقَ في مكان آمن", "Stay somewhere safe", "Restez en sécurité")}</p>
              </div>
            )}

            {step === "category" && (
              <div>
                {loc && (
                  <p className="mb-3 flex items-center gap-2 rounded-xl bg-success/10 px-3 py-2 text-xs text-success">
                    <MapPin className="size-4" /> {t("تم تحديد الموقع", "Location detected", "Position détectée")} — {t(govById("amman").name) && t(govById(nearestGovIdSafe(loc)).name)}
                    <span className="ms-auto font-mono text-[10px] opacity-80" dir="ltr">{loc.lat.toFixed(4)}, {loc.lng.toFixed(4)}{loc.source === "demo" ? " · demo" : ""}</span>
                  </p>
                )}
                <h2 className="text-xl font-bold">{t("ما نوع الحالة؟", "What is the emergency?", "Quel est le type d'urgence ?")}</h2>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  {CATEGORIES.map((c) => (
                    <button key={c.id} onClick={() => { setCategory(c.id); setStep("describe"); }} className={cn("flex min-h-[84px] flex-col items-start justify-between gap-2 rounded-2xl border border-border bg-surface-2/60 p-3 text-start text-sm font-semibold transition-colors hover:border-emergency/60 hover:bg-emergency/10", c.id === "other" && "col-span-2 min-h-[60px] flex-row items-center")}>
                      <CategoryIcon id={c.id} className={cn("size-6", c.baseSeverity === "red" ? "text-emergency" : c.baseSeverity === "orange" ? "text-warning" : "text-success")} />
                      {t(c.label)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === "describe" && category && (
              <div className="flex flex-col">
                <p className="text-xs text-muted-foreground"><CategoryLabel id={category} /></p>
                <h2 className="mt-2 text-xl font-bold">{t("صف ما يحدث", "Describe what is happening", "Décrivez la situation")}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{t("تكلّم أو اكتب — أو تخطَّ هذه الخطوة.", "Speak or type — or skip this step.", "Parlez ou écrivez — ou passez.")}</p>
                <button onClick={toggleVoice} className={cn("mx-auto mt-6 grid size-24 place-items-center rounded-full border-2 transition-colors", listening ? "border-emergency bg-emergency/20 text-emergency" : "border-medical bg-medical/15 text-medical")} aria-label={t("وصف صوتي", "Voice description", "Description vocale")}>
                  {listening ? <MicOff className="size-9 animate-blink" /> : <Mic className="size-9" />}
                </button>
                <p className="mt-2 text-center text-xs text-muted-foreground">{listening ? t("جارٍ الاستماع…", "Listening…", "Écoute…") : t("اضغط للتحدث", "Tap to speak", "Appuyez pour parler")}</p>
                <textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={4} placeholder={t("مثال: شخص فقد الوعي ولا يستجيب…", "e.g. a person fainted and is not responding…", "ex. : une personne inconsciente…")} className="mt-4 w-full rounded-2xl border border-input bg-background/60 p-3 text-sm outline-none focus:border-medical" />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {SAMPLE_DESCRIPTIONS.map((s, i) => (
                    <button key={i} onClick={() => setDesc(t(s.text))} className="rounded-full border border-border px-2.5 py-1 text-[11px] text-muted-foreground hover:bg-accent">{t("مثال", "Sample", "Exemple")} {i + 1}</button>
                  ))}
                </div>
                <button onClick={() => setStep("danger")} className="mt-6 w-full rounded-2xl bg-gradient-emergency py-4 text-base font-bold text-emergency-foreground shadow-emergency">{t("التالي", "Next", "Suivant")}</button>
              </div>
            )}

            {step === "danger" && (
              <div className="flex flex-col">
                <AlertTriangle className="size-10 text-warning" />
                <h2 className="mt-4 text-2xl font-bold">{t("هل يوجد أحد في خطر فوري على حياته؟", "Is anyone in immediate danger?", "Quelqu'un est-il en danger immédiat ?")}</h2>
                <div className="mt-8 grid gap-3">
                  <button onClick={() => submit(true)} className="rounded-2xl bg-gradient-emergency py-5 text-lg font-bold text-emergency-foreground shadow-emergency">{t("نعم", "Yes", "Oui")}</button>
                  <button onClick={() => submit(false)} className="rounded-2xl border border-border bg-surface-2 py-5 text-lg font-bold">{t("لا", "No", "Non")}</button>
                  <button onClick={() => submit(null)} className="flex items-center justify-center gap-2 rounded-2xl border border-border py-4 text-base text-muted-foreground"><HelpCircle className="size-5" /> {t("لست متأكداً", "Not sure", "Je ne sais pas")}</button>
                </div>
                <p className="mt-6 text-center text-xs text-muted-foreground">{t("سيُرسل البلاغ فور اختيارك.", "Your report is sent as soon as you choose.", "Le signalement part dès votre choix.")}</p>
              </div>
            )}

            {step === "status" && incident && <CitizenStatus incident={incident} onNew={restart} />}
            {step === "status" && !incident && (
              <div className="py-20 text-center"><button onClick={restart} className="text-medical underline">{t("بلاغ جديد", "New report", "Nouveau signalement")}</button></div>
            )}
          </div>
        </div>
      </div>

      {/* SIDE: MAP & CONTEXT */}
      <CitizenSide incident={step === "status" ? incident : undefined} loc={loc} />
    </div>
  );
}

function nearestGovIdSafe(p: { lat: number; lng: number }) {
  let best = "amman";
  let d = Infinity;
  for (const id of ["amman", "zarqa", "irbid", "balqa", "madaba", "mafraq", "jerash", "ajloun", "karak", "tafilah", "maan", "aqaba"]) {
    const g = govById(id);
    const x = (g.lat - p.lat) ** 2 + (g.lng - p.lng) ** 2;
    if (x < d) { d = x; best = id; }
  }
  return best;
}

function CitizenStatus({ incident, onNew }: { incident: Incident; onNew: () => void }) {
  const t = useT();
  const now = useNow() ?? incident.createdAt;
  const clock = useClock();
  const responder = useDemoStore((s) => s.responders.find((r) => r.id === incident.responder?.id));
  const official = incident.officials[0];
  const closed = incident.status === "closed";

  const items: { done: boolean; active?: boolean; label: string; sub?: string }[] = [
    { done: true, label: t("تم استلام البلاغ", "Report received", "Signalement reçu"), sub: clock(incident.createdAt) },
    { done: true, label: t("أُبلغت الجهة الرسمية فوراً", "Official service notified immediately", "Service officiel prévenu"), sub: official ? `${t(official.unitName)}` : undefined },
    { done: incident.notified.length > 0, label: t(`تم تنبيه ${incident.notified.length} مستجيبين مؤهلين قريبين`, `${incident.notified.length} nearby qualified responders alerted`, `${incident.notified.length} intervenants alertés`) },
    { done: !!incident.responder, active: !incident.responder && !closed, label: incident.responder ? t("مستجيب مؤهل في الطريق إليك", "A qualified responder is on the way", "Un intervenant arrive") : t("بانتظار قبول مستجيب قريب…", "Waiting for a nearby responder…", "En attente d'un intervenant…"), sub: responder && incident.responder ? `${t(responder.name)} · ~${incident.responder.eta} ${t("د", "min", "min")}` : undefined },
    { done: incident.responder?.status === "on_scene", label: t("وصل المستجيب وبدأ الإسعاف الأولي", "Responder on scene — first aid started", "Intervenant sur place") },
    { done: official?.status === "on_scene" || official?.status === "cleared", active: !closed && official?.status !== "on_scene", label: t("وصول الفريق الرسمي", "Official team arrival", "Arrivée de l'équipe officielle"), sub: official && official.status !== "on_scene" && official.status !== "cleared" ? t(`الوقت المتوقع ~${officialRemaining(official, now)} د`, `ETA ~${officialRemaining(official, now)} min`, `ETA ~${officialRemaining(official, now)} min`) : undefined },
    { done: closed, label: t("أُغلق البلاغ", "Incident closed", "Incident clôturé") },
  ];

  return (
    <div>
      <div className={cn("rounded-2xl p-4", closed ? "bg-success/15" : "bg-emergency/15")}>
        <p className="text-xs text-muted-foreground">{t("رقم البلاغ المرجعي", "Incident reference", "Référence")}</p>
        <p className="mt-1 font-mono text-2xl font-bold tracking-wider" dir="ltr">{incident.ref}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <CategoryLabel id={incident.category} />
          <SeverityBadge severity={incident.severity} short />
        </div>
      </div>
      <ol className="mt-5 space-y-0">
        {items.map((it, i) => (
          <li key={i} className="relative flex gap-3 pb-4">
            {i < items.length - 1 && <span className={cn("absolute start-[11px] top-6 h-full w-px", it.done ? "bg-success/50" : "bg-border")} />}
            {it.done ? <CheckCircle2 className="relative size-6 shrink-0 text-success" /> : it.active ? <Loader2 className="relative size-6 shrink-0 animate-spin text-warning" /> : <Circle className="relative size-6 shrink-0 text-muted-foreground" />}
            <div>
              <p className={cn("text-sm font-medium", !it.done && "text-muted-foreground")}>{it.label}</p>
              {it.sub && <p className="text-xs text-muted-foreground">{it.sub}</p>}
            </div>
          </li>
        ))}
      </ol>
      {!closed && (
        <div className="rounded-2xl border border-border bg-background/40 p-4 text-xs text-muted-foreground">
          <p className="font-semibold text-foreground">{t("إلى أن تصل المساعدة:", "Until help arrives:", "En attendant les secours :")}</p>
          <ul className="mt-2 space-y-1">
            <li>• {t("حافظ على سلامتك أولاً وابتعد عن أي خطر.", "Keep yourself safe first and stay away from danger.", "Restez en sécurité.")}</li>
            <li>• {t("لا تحرّك المصاب إلا إذا كان في خطر مباشر.", "Do not move the injured unless in direct danger.", "Ne déplacez pas le blessé sauf danger.")}</li>
            <li>• {t("أبقِ هاتفك متاحاً — قد يتصل بك مركز العمليات.", "Keep your phone free — the operations center may call.", "Gardez votre téléphone disponible.")}</li>
          </ul>
        </div>
      )}
      <div className="mt-4 grid grid-cols-2 gap-2">
        <a href="tel:911" className="flex items-center justify-center gap-2 rounded-xl border-2 border-emergency/60 py-3 text-sm font-bold text-emergency"><Phone className="size-4" /> 911</a>
        <button onClick={onNew} className="flex items-center justify-center gap-2 rounded-xl border border-border py-3 text-sm"><Plus className="size-4" /> {t("بلاغ جديد", "New report", "Nouveau")}</button>
      </div>
    </div>
  );
}

function CitizenSide({ incident, loc }: { incident?: Incident; loc: { lat: number; lng: number } | null }) {
  const t = useT();
  const now = useNow(2000) ?? 0;
  const responders = useDemoStore((s) => s.responders);
  const { markers, lines } = useMemo(() => {
    const markers: MapMarker[] = [];
    const lines: MapLine[] = [];
    if (incident) {
      markers.push({ id: incident.id, kind: "incident", lat: incident.lat, lng: incident.lng, severity: incident.status === "closed" ? "closed" : incident.severity, pulse: incident.status === "active", label: incident.ref });
      incident.officials.forEach((o, i) => {
        const p = officialPosition(o, incident, now);
        markers.push({ id: `${incident.id}-o${i}`, kind: o.service === "ambulance" ? "ambulance" : "station", lat: p[0], lng: p[1], label: t(o.unitName) });
        if (o.status === "en_route" || o.status === "dispatched") lines.push({ id: `l-o${i}`, from: p, to: [incident.lat, incident.lng], tone: "official" });
      });
      const r = responders.find((x) => x.id === incident.responder?.id);
      if (r) {
        const p = responderPosition(r, incident, now);
        markers.push({ id: r.id, kind: "responder", lat: p[0], lng: p[1], label: t(r.name), busy: true });
        if (incident.responder?.status !== "on_scene") lines.push({ id: "l-r", from: p, to: [incident.lat, incident.lng], tone: "responder" });
      }
    } else if (loc) {
      markers.push({ id: "me", kind: "citizen", lat: loc.lat, lng: loc.lng, pulse: true, label: t("موقعك", "Your location", "Votre position") });
    }
    return { markers, lines };
  }, [incident, loc, responders, now, t]);
  const focus = incident ? { lat: incident.lat, lng: incident.lng, zoom: 12 } : loc ? { lat: loc.lat, lng: loc.lng, zoom: 14 } : { lat: DEMO_CITIZEN.lat, lng: DEMO_CITIZEN.lng, zoom: 11 };

  return (
    <div className="flex flex-col gap-4">
      <GlassCard className="h-[420px] overflow-hidden p-1.5 lg:h-[560px]">
        <JordanMap markers={markers} lines={lines} focus={focus} ariaLabel={t("خريطة البلاغ", "Incident map", "Carte de l'incident")} />
      </GlassCard>
      <GlassCard className="flex flex-wrap items-center gap-3 p-4 text-sm">
        <SimLabel />
        <span className="text-muted-foreground">{t("يظهر البلاغ فوراً في مركز العمليات وعند المستجيبين المؤهلين القريبين. جرّب فتح «مركز العمليات» في نافذة أخرى.", "The report appears instantly at the operations center and for nearby qualified responders. Try opening Operations in another window.", "Le signalement apparaît instantanément au centre d'opérations. Ouvrez-le dans une autre fenêtre.")}</span>
      </GlassCard>
    </div>
  );
}

interface SpeechRec {
  lang: string;
  interimResults: boolean;
  onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
  onend: () => void;
  onerror: () => void;
  start: () => void;
  stop: () => void;
}
