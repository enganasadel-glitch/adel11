import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Activity, Ambulance, Brain, CheckCircle2, Cpu, Radio, ShieldHalf, Siren, Sparkles, Users, XCircle } from "lucide-react";
import { useT } from "@/lib/i18n";
import { PageShell } from "@/components/layout/PageShell";
import { CategoryLabel, GlassCard, SeverityBadge, SimLabel, StatTile, useClock, useElapsed, useNow } from "@/components/demo/ui";
import { JordanMap, type MapLine, type MapMarker } from "@/components/demo/JordanMap";
import { useDemoStore, type Incident } from "@/lib/demo/store";
import { FACILITIES, govById, SPECIALIZATIONS, type Severity } from "@/lib/demo/data";
import { recommendResponders } from "@/lib/demo/matching";
import { officialPosition, officialRemaining, responderPosition } from "@/lib/demo/sim";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/operations")({
  head: () => ({
    meta: [
      { title: "Emergency Operations Center | FIRST RESPONSE 911" },
      { name: "description", content: "Live command dashboard: national incident map, official dispatch, verified responder matching, AI severity support and incident closure." },
      { property: "og:title", content: "FIRST RESPONSE 911 — Operations Center" },
      { property: "og:description", content: "Monitor incidents, dispatch units, update severity and close incidents with verified responder rewards." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OperationsPage,
});

const OFFICIAL_LABEL = {
  dispatched: { ar: "أُرسلت", en: "Dispatched", fr: "Envoyée" },
  en_route: { ar: "في الطريق", en: "En route", fr: "En route" },
  on_scene: { ar: "في الموقع", en: "On scene", fr: "Sur place" },
  cleared: { ar: "أنهت المهمة", en: "Cleared", fr: "Libérée" },
};
const RESP_LABEL = {
  accepted: { ar: "قَبِل المهمة", en: "Accepted", fr: "Acceptée" },
  en_route: { ar: "في الطريق", en: "En route", fr: "En route" },
  on_scene: { ar: "في الموقع", en: "On scene", fr: "Sur place" },
};

function OperationsPage() {
  const t = useT();
  const incidents = useDemoStore((s) => s.incidents);
  const responders = useDemoStore((s) => s.responders);
  const now = useNow(2000) ?? Date.now();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const active = incidents.filter((i) => i.status === "active");
  const selected = incidents.find((i) => i.id === selectedId) ?? active[0] ?? incidents[0];

  const { markers, lines } = useMemo(() => {
    const markers: MapMarker[] = FACILITIES.filter((f) => f.kind === "hospital").map((f) => ({ id: f.id, kind: "hospital", lat: f.lat, lng: f.lng, label: t(f.name) }));
    const lines: MapLine[] = [];
    for (const inc of active) {
      markers.push({ id: inc.id, kind: "incident", lat: inc.lat, lng: inc.lng, severity: inc.severity, pulse: inc.severity === "red", label: inc.ref, sub: t(govById(inc.governorate).name) });
      inc.officials.forEach((o, k) => {
        if (o.status === "cleared") return;
        const p = officialPosition(o, inc, now);
        markers.push({ id: `${inc.id}-o${k}`, kind: o.service === "ambulance" ? "ambulance" : "station", lat: p[0], lng: p[1], label: t(o.unitName) });
        if (o.status !== "on_scene") lines.push({ id: `${inc.id}-lo${k}`, from: p, to: [inc.lat, inc.lng], tone: "official" });
      });
      const r = responders.find((x) => x.id === inc.responder?.id);
      if (r) {
        const p = responderPosition(r, inc, now);
        markers.push({ id: `${inc.id}-r`, kind: "responder", lat: p[0], lng: p[1], busy: true, label: t(r.name) });
        if (inc.responder?.status !== "on_scene") lines.push({ id: `${inc.id}-lr`, from: p, to: [inc.lat, inc.lng], tone: "responder" });
      }
    }
    responders.filter((r) => r.verification === "verified" && r.availability === "available").forEach((r) => markers.push({ id: r.id, kind: "responder", lat: r.lat, lng: r.lng, label: t(r.name), sub: t(SPECIALIZATIONS[r.specialization]) }));
    return { markers, lines };
  }, [active, responders, now, t]);

  const available = responders.filter((r) => r.verification === "verified" && r.availability === "available").length;
  const unitsMoving = active.reduce((n, i) => n + i.officials.filter((o) => o.status === "dispatched" || o.status === "en_route").length, 0);

  return (
    <PageShell demo>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-medical">{t("مركز عمليات الطوارئ", "Emergency Operations Center", "Centre d'opérations")}</p>
          <h1 className="mt-1 text-2xl font-bold md:text-3xl">{t("لوحة القيادة الوطنية", "National command dashboard", "Tableau de commandement national")}</h1>
        </div>
        <SimLabel>{t("محاكاة — لا اتصال فعلي بأنظمة الإرسال", "Simulation — no live dispatch connection", "Simulation — aucun lien réel")}</SimLabel>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label={t("بلاغات نشطة", "Active incidents", "Incidents actifs")} value={active.length} icon={Activity} tone="emergency" />
        <StatTile label={t("حالات حرجة", "Critical", "Critiques")} value={active.filter((i) => i.severity === "red").length} icon={Siren} tone="emergency" />
        <StatTile label={t("وحدات رسمية متحركة", "Official units moving", "Unités en mouvement")} value={unitsMoving} icon={Ambulance} tone="warning" />
        <StatTile label={t("مستجيبون موثّقون متاحون", "Verified responders available", "Intervenants disponibles")} value={available} icon={Users} tone="success" />
      </div>

      <div className="mt-5 grid gap-4 xl:grid-cols-[300px_1fr_400px]">
        <GlassCard className="max-h-[640px] overflow-y-auto p-3">
          <h2 className="px-2 pb-2 text-sm font-semibold">{t("قائمة البلاغات", "Incident queue", "File des incidents")}</h2>
          <ul className="space-y-2">
            {incidents.map((i) => (
              <li key={i.id}>
                <IncidentRow inc={i} selected={selected?.id === i.id} onClick={() => setSelectedId(i.id)} />
              </li>
            ))}
          </ul>
        </GlassCard>

        <GlassCard className="overflow-hidden p-0">
          <JordanMap markers={markers} lines={lines} focus={selected ? { lat: selected.lat, lng: selected.lng, zoom: 10 } : null} onMarkerClick={(id) => incidents.some((i) => i.id === id) && setSelectedId(id)} className="h-[420px] xl:h-[640px]" ariaLabel={t("خريطة البلاغات", "Incident map", "Carte des incidents")} />
        </GlassCard>

        {selected ? <IncidentPanel inc={selected} now={now} /> : <GlassCard className="p-6 text-sm text-muted-foreground">{t("لا توجد بلاغات", "No incidents", "Aucun incident")}</GlassCard>}
      </div>
    </PageShell>
  );
}

function IncidentRow({ inc, selected, onClick }: { inc: Incident; selected: boolean; onClick: () => void }) {
  const t = useT();
  const elapsed = useElapsed();
  return (
    <button onClick={onClick} className={cn("w-full rounded-xl border p-3 text-start text-sm transition-colors", selected ? "border-medical bg-medical/10" : "border-border hover:bg-accent", inc.status === "closed" && "opacity-60")}>
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-xs" dir="ltr">{inc.ref}</span>
        {inc.status === "closed" ? <span className="text-[11px] text-muted-foreground">{t("مغلق", "Closed", "Clôturé")}</span> : <SeverityBadge severity={inc.severity} short />}
      </div>
      <div className="mt-1.5"><CategoryLabel id={inc.category} /></div>
      <div className="mt-1 flex justify-between text-[11px] text-muted-foreground"><span>{t(govById(inc.governorate).name)}</span><span>{elapsed(inc.createdAt)}</span></div>
    </button>
  );
}

function IncidentPanel({ inc, now }: { inc: Incident; now: number }) {
  const t = useT();
  const clock = useClock();
  const responders = useDemoStore((s) => s.responders);
  const setSeverity = useDemoStore((s) => s.setSeverity);
  const advanceOfficial = useDemoStore((s) => s.advanceOfficial);
  const advanceResponder = useDemoStore((s) => s.advanceResponder);
  const closeIncident = useDemoStore((s) => s.closeIncident);
  const [verified, setVerified] = useState(true);
  const [compliant, setCompliant] = useState(true);
  const [quality, setQuality] = useState<1 | 2 | 3 | 4 | 5>(5);
  const responder = responders.find((r) => r.id === inc.responder?.id);
  const { matches, excluded } = useMemo(() => recommendResponders(responders, inc, { limit: 4 }), [responders, inc]);
  const a = inc.assessment;
  const closed = inc.status === "closed";

  return (
    <div className="space-y-3">
      <GlassCard className="p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-lg font-bold" dir="ltr">{inc.ref}</span>
          <SeverityBadge severity={inc.severity} />
        </div>
        <div className="mt-2 text-sm"><CategoryLabel id={inc.category} /> · {t(govById(inc.governorate).name)}</div>
        <p className="mt-2 rounded-lg bg-surface p-2.5 text-sm">“{inc.description}”</p>
        {inc.danger && <p className="mt-2 text-xs font-semibold text-emergency">{t("المبلّغ أفاد بخطر فوري", "Reporter indicated immediate danger", "Danger immédiat signalé")}</p>}
        {!closed && (
          <div className="mt-3">
            <p className="text-xs text-muted-foreground">{t("تعديل الخطورة (قرار مركز العمليات)", "Set severity (operations decision)", "Fixer la gravité")}</p>
            <div className="mt-1.5 grid grid-cols-3 gap-1.5">
              {(["red", "orange", "green"] as Severity[]).map((s) => (
                <button key={s} onClick={() => s !== inc.severity && setSeverity(inc.id, s)} className={cn("rounded-lg border py-1.5 text-xs font-semibold", inc.severity === s ? { red: "border-emergency bg-emergency/20 text-emergency", orange: "border-warning bg-warning/20 text-warning", green: "border-success bg-success/20 text-success" }[s] : "border-border text-muted-foreground hover:bg-accent")}>
                  {{ red: t("حرجة", "Critical", "Critique"), orange: t("متوسطة", "Moderate", "Modérée"), green: t("منخفضة", "Low", "Faible") }[s]}
                </button>
              ))}
            </div>
          </div>
        )}
      </GlassCard>

      <GlassCard className="p-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-sm font-semibold"><Brain className="size-4 text-medical" /> {t("التقييم الأولي", "Preliminary assessment", "Évaluation préliminaire")}</h3>
          <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold", a.source === "ai" ? "bg-medical/15 text-medical" : "bg-muted text-muted-foreground")}>
            {a.source === "ai" ? <Sparkles className="size-3" /> : <Cpu className="size-3" />}
            {a.source === "ai" ? t("ذكاء اصطناعي", "AI", "IA") : t("محرك مدمج", "Built-in", "Intégré")}
          </span>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{t(a.summary)}</p>
        {a.redFlags.length > 0 && <div className="mt-2 flex flex-wrap gap-1">{a.redFlags.map((f) => <span key={f} className="rounded-full bg-emergency/10 px-2 py-0.5 text-[10px] text-emergency">{f}</span>)}</div>}
        {inc.severity !== inc.aiSeverity && <p className="mt-2 text-[11px] text-warning">{t("مركز العمليات عدّل الخطورة عن اقتراح التقييم.", "Operations overrode the suggested severity.", "Le centre a modifié la gravité suggérée.")}</p>}
      </GlassCard>

      <GlassCard className="p-4">
        <h3 className="flex items-center gap-2 text-sm font-semibold"><ShieldHalf className="size-4 text-medical" /> {t("الإرسال الرسمي الفوري", "Immediate official dispatch", "Envoi officiel immédiat")}</h3>
        <ul className="mt-2 space-y-2">
          {inc.officials.map((o, k) => (
            <li key={k} className="flex items-center justify-between gap-2 rounded-lg bg-surface p-2.5 text-xs">
              <div className="min-w-0">
                <p className="truncate font-medium">{t(o.unitName)}</p>
                <p className="text-muted-foreground">{t(OFFICIAL_LABEL[o.status])}{o.status !== "on_scene" && o.status !== "cleared" ? ` · ~${officialRemaining(o, now)} ${t("د", "min", "min")}` : ""}</p>
              </div>
              {!closed && o.status !== "cleared" && <button onClick={() => advanceOfficial(inc.id, k)} className="shrink-0 rounded-md border border-border px-2 py-1 hover:bg-accent">{t("تقدّم", "Advance", "Avancer")}</button>}
            </li>
          ))}
        </ul>
      </GlassCard>

      <GlassCard className="p-4">
        <h3 className="flex items-center gap-2 text-sm font-semibold"><Radio className="size-4 text-success" /> {t("المستجيب الأول", "First responder", "Premier intervenant")}</h3>
        {responder && inc.responder ? (
          <div className="mt-2 flex items-center justify-between gap-2 rounded-lg bg-success/10 p-2.5 text-xs">
            <div>
              <p className="font-medium">{t(responder.name)} — {t(SPECIALIZATIONS[responder.specialization])} ✓</p>
              <p className="text-muted-foreground">{t(RESP_LABEL[inc.responder.status])} · {inc.responder.km.toFixed(1)} {t("كم", "km", "km")}</p>
            </div>
            {!closed && inc.responder.status !== "on_scene" && <button onClick={() => advanceResponder(inc.id)} className="rounded-md border border-border px-2 py-1 hover:bg-accent">{t("تقدّم", "Advance", "Avancer")}</button>}
          </div>
        ) : (
          <>
            <p className="mt-1 text-xs text-muted-foreground">{t(`تم تنبيه ${inc.notified.length} — بانتظار القبول`, `${inc.notified.length} alerted — awaiting acceptance`, `${inc.notified.length} alertés — en attente`)}</p>
            <ul className="mt-2 space-y-1.5">
              {matches.map((m) => (
                <li key={m.responder.id} className="flex justify-between gap-2 text-xs"><span>{t(m.responder.name)} · {t(SPECIALIZATIONS[m.responder.specialization])}</span><span className="font-mono text-muted-foreground">{m.km.toFixed(1)} km</span></li>
              ))}
            </ul>
            <p className="mt-2 text-[10px] text-muted-foreground">{t(`مستبعدون: غير موثّق ${excluded.not_verified} · خارج النطاق ${excluded.out_of_scope} · غير متاح ${excluded.unavailable} · بعيد ${excluded.too_far}`, `Excluded: unverified ${excluded.not_verified} · out of scope ${excluded.out_of_scope} · unavailable ${excluded.unavailable} · too far ${excluded.too_far}`, `Exclus : non vérifiés ${excluded.not_verified} · hors champ ${excluded.out_of_scope} · indisponibles ${excluded.unavailable} · trop loin ${excluded.too_far}`)}</p>
          </>
        )}
      </GlassCard>

      {!closed ? (
        <GlassCard className="p-4">
          <h3 className="text-sm font-semibold">{t("إغلاق البلاغ", "Close incident", "Clôturer l'incident")}</h3>
          {inc.responder && (
            <div className="mt-2 space-y-2 text-xs">
              <label className="flex items-center gap-2"><input type="checkbox" checked={verified} onChange={(e) => setVerified(e.target.checked)} /> {t("تأكيد حضور المستجيب في الموقع", "Responder presence on scene verified", "Présence sur place vérifiée")}</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={compliant} onChange={(e) => setCompliant(e.target.checked)} /> {t("التزام بالبروتوكول ونطاق الممارسة", "Protocol & scope compliant", "Conforme au protocole")}</label>
              <div className="flex items-center gap-2">{t("الجودة", "Quality", "Qualité")}: {([1, 2, 3, 4, 5] as const).map((q) => <button key={q} onClick={() => setQuality(q)} className={cn("size-6 rounded-md border text-[11px]", quality === q ? "border-medical bg-medical/20" : "border-border")}>{q}</button>)}</div>
            </div>
          )}
          <button onClick={() => closeIncident(inc.id, { verifiedOnScene: !!inc.responder && verified, protocolCompliant: compliant, quality })} className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-medical py-2.5 text-sm font-semibold text-medical-foreground">
            <CheckCircle2 className="size-4" /> {t("إغلاق وتوثيق", "Close & record", "Clôturer")}
          </button>
        </GlassCard>
      ) : (
        <GlassCard className="flex items-center gap-2 p-4 text-sm text-success"><XCircle className="size-4" /> {t("البلاغ مغلق", "Incident closed", "Incident clôturé")}{inc.pointsAwarded ? ` · +${inc.pointsAwarded} ${t("نقطة", "pts", "pts")}` : ""}</GlassCard>
      )}

      <GlassCard className="p-4">
        <h3 className="text-sm font-semibold">{t("سجل التدقيق", "Audit timeline", "Journal d'audit")}</h3>
        <ol className="mt-2 space-y-1.5 text-xs">
          {[...inc.timeline].reverse().map((e, k) => (
            <li key={k} className="flex gap-2"><span className="shrink-0 font-mono text-muted-foreground" dir="ltr">{clock(e.at)}</span><span>{t(e.text)}</span></li>
          ))}
        </ol>
      </GlassCard>
    </div>
  );
}
