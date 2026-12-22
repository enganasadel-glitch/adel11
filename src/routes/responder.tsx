import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { AlertTriangle, BellRing, CheckCircle2, MapPin, Navigation, ShieldAlert, ShieldCheck, Trophy, XCircle } from "lucide-react";
import { useT } from "@/lib/i18n";
import { PageShell } from "@/components/layout/PageShell";
import { CategoryLabel, GlassCard, SeverityBadge, SimLabel, useElapsed, useNow } from "@/components/demo/ui";
import { JordanMap, type MapLine, type MapMarker } from "@/components/demo/JordanMap";
import { useDemoStore } from "@/lib/demo/store";
import { govById, SPECIALIZATIONS, type Availability } from "@/lib/demo/data";
import { distanceKm, etaMinutes, isInScope } from "@/lib/demo/matching";
import { officialPosition, responderPosition } from "@/lib/demo/sim";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/responder")({
  head: () => ({
    meta: [
      { title: "First Responder App — Missions & Alerts | FIRST RESPONSE 911" },
      { name: "description", content: "Verified responders receive nearby alerts within their scope of practice, accept missions and navigate to the scene." },
      { property: "og:title", content: "FIRST RESPONSE 911 — Responder App" },
      { property: "og:description", content: "Receive nearby emergency alerts, accept the mission and track your route." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ResponderPage,
});

function ResponderPage() {
  const t = useT();
  const elapsed = useElapsed();
  const now = useNow(2000) ?? Date.now();
  const responders = useDemoStore((s) => s.responders);
  const incidents = useDemoStore((s) => s.incidents);
  const activeId = useDemoStore((s) => s.activeResponderId);
  const setActive = useDemoStore((s) => s.setActiveResponder);
  const setAvailability = useDemoStore((s) => s.setAvailability);
  const accept = useDemoStore((s) => s.acceptMission);
  const decline = useDemoStore((s) => s.declineMission);
  const advance = useDemoStore((s) => s.advanceResponder);
  const lastAward = useDemoStore((s) => s.lastAward);
  const me = (responders.find((r) => r.id === activeId) ?? responders[0])!;
  const verified = me.verification === "verified";

  const mission = incidents.find((i) => i.status === "active" && i.responder?.id === me.id);
  const alerts = verified && !mission ? incidents.filter((i) => i.status === "active" && !i.responder && i.notified.includes(me.id) && !i.declined.includes(me.id) && isInScope(me, i.category)) : [];

  const { markers, lines } = useMemo(() => {
    const markers: MapMarker[] = [];
    const lines: MapLine[] = [];
    if (mission) {
      const p = responderPosition(me, mission, now);
      markers.push({ id: mission.id, kind: "incident", lat: mission.lat, lng: mission.lng, severity: mission.severity, pulse: true, label: mission.ref });
      markers.push({ id: "me", kind: "responder", lat: p[0], lng: p[1], label: t(me.name) });
      if (mission.responder?.status !== "on_scene") lines.push({ id: "me-l", from: p, to: [mission.lat, mission.lng], tone: "responder" });
      mission.officials.forEach((o, k) => {
        const q = officialPosition(o, mission, now);
        markers.push({ id: `o${k}`, kind: o.service === "ambulance" ? "ambulance" : "station", lat: q[0], lng: q[1], label: t(o.unitName) });
      });
    } else {
      markers.push({ id: "me", kind: "responder", lat: me.lat, lng: me.lng, label: t(me.name) });
      alerts.forEach((i) => markers.push({ id: i.id, kind: "incident", lat: i.lat, lng: i.lng, severity: i.severity, pulse: true, label: i.ref }));
    }
    return { markers, lines };
  }, [mission, alerts, me, now, t]);

  const availOpts: { v: Availability; label: string }[] = [
    { v: "available", label: t("متاح", "Available", "Disponible") },
    { v: "off_duty", label: t("خارج الخدمة", "Off duty", "Hors service") },
  ];

  return (
    <PageShell demo>
      <div className="mt-4 grid gap-4 lg:grid-cols-[380px_1fr]">
        <div className="space-y-4">
          <GlassCard className="p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-medical">{t("تطبيق المستجيب", "Responder app", "App intervenant")}</p>
              <SimLabel />
            </div>
            <label className="mt-3 block text-xs text-muted-foreground">
              {t("الحساب التجريبي", "Demo account", "Compte démo")}
              <select value={me.id} onChange={(e) => setActive(e.target.value)} className="mt-1 w-full rounded-xl border border-border bg-surface p-2.5 text-sm text-foreground">
                {responders.map((r) => <option key={r.id} value={r.id}>{t(r.name)} — {t(SPECIALIZATIONS[r.specialization])}{r.verification !== "verified" ? ` (${r.verification})` : ""}</option>)}
              </select>
            </label>
            <div className="mt-4 flex items-center gap-3">
              <span className={cn("grid size-12 place-items-center rounded-2xl", verified ? "bg-success/20 text-success" : "bg-warning/20 text-warning")}>{verified ? <ShieldCheck className="size-6" /> : <ShieldAlert className="size-6" />}</span>
              <div>
                <p className="font-bold">{t(me.name)}</p>
                <p className="text-xs text-muted-foreground">{t(SPECIALIZATIONS[me.specialization])} · {t(govById(me.governorate).name)} · {me.experienceYears} {t("سنوات", "yrs", "ans")}</p>
              </div>
            </div>
            {!verified && <p className="mt-3 flex items-start gap-2 rounded-xl border border-warning/40 bg-warning/10 p-3 text-xs text-warning"><AlertTriangle className="mt-0.5 size-4 shrink-0" /> {t("الحساب غير موثّق — لا يستقبل تنبيهات ولا يمكنه قبول مهام حتى يكتمل التحقق المهني.", "Account not verified — receives no alerts and cannot accept missions until professional verification completes.", "Compte non vérifié — aucune alerte ni mission.")}</p>}
            {verified && me.availability !== "on_mission" && (
              <div className="mt-4 grid grid-cols-2 gap-2">
                {availOpts.map((o) => <button key={o.v} onClick={() => setAvailability(me.id, o.v)} className={cn("rounded-xl border py-2 text-sm font-semibold", me.availability === o.v ? (o.v === "available" ? "border-success bg-success/15 text-success" : "border-border bg-muted") : "border-border text-muted-foreground")}>{o.label}</button>)}
              </div>
            )}
            <div className="mt-4 flex items-center justify-between rounded-xl bg-surface p-3 text-sm">
              <span className="flex items-center gap-2"><Trophy className="size-4 text-warning" /> {t("النقاط", "Points", "Points")}</span>
              <span className="font-mono font-bold">{me.points}{lastAward?.responderId === me.id && <span className="ms-2 text-success">+{lastAward.points}</span>}</span>
            </div>
          </GlassCard>

          {mission ? (
            <GlassCard className="border-success/40 p-5">
              <p className="flex items-center gap-2 text-sm font-semibold text-success"><Navigation className="size-4" /> {t("مهمتك الحالية", "Your current mission", "Votre mission")}</p>
              <div className="mt-2 flex items-center justify-between"><span className="font-mono font-bold" dir="ltr">{mission.ref}</span><SeverityBadge severity={mission.severity} short /></div>
              <div className="mt-1 text-sm"><CategoryLabel id={mission.category} /></div>
              <p className="mt-2 rounded-lg bg-surface p-2 text-xs">“{mission.description}”</p>
              <p className="mt-2 text-xs text-muted-foreground">{mission.responder?.km.toFixed(1)} {t("كم", "km", "km")} · ~{mission.responder?.eta} {t("د", "min", "min")}</p>
              {mission.responder?.status !== "on_scene" ? (
                <button onClick={() => advance(mission.id)} className="mt-4 w-full rounded-xl bg-gradient-medical py-3 font-semibold text-medical-foreground">
                  {mission.responder?.status === "accepted" ? t("بدء التوجّه", "Start navigation", "Démarrer") : t("وصلت إلى الموقع", "I've arrived on scene", "Je suis arrivé")}
                </button>
              ) : (
                <p className="mt-4 flex items-center gap-2 rounded-xl bg-success/10 p-3 text-sm text-success"><CheckCircle2 className="size-4" /> {t("في الموقع — سلّم الحالة للفريق الرسمي عند وصوله.", "On scene — hand over to the official team on arrival.", "Sur place — relève à l'équipe officielle.")}</p>
              )}
              <p className="mt-3 text-[11px] text-muted-foreground">{t("تصرّف ضمن نطاق ممارستك الموثّق فقط. الإرسال الرسمي مستمر.", "Act only within your verified scope of practice. Official dispatch continues.", "Agissez dans votre champ vérifié.")}</p>
            </GlassCard>
          ) : (
            <GlassCard className="p-5">
              <p className="flex items-center gap-2 text-sm font-semibold"><BellRing className="size-4 text-emergency" /> {t("تنبيهات قريبة", "Nearby alerts", "Alertes proches")} ({alerts.length})</p>
              {alerts.length === 0 && <p className="mt-3 text-xs text-muted-foreground">{verified ? t("لا توجد تنبيهات الآن. أنشئ بلاغاً من واجهة المواطن قرب موقعك.", "No alerts right now. Create a report from the citizen app near your location.", "Aucune alerte. Créez un signalement côté citoyen.") : t("لا تنبيهات للحسابات غير الموثّقة.", "No alerts for unverified accounts.", "Aucune alerte pour comptes non vérifiés.")}</p>}
              <ul className="mt-3 space-y-3">
                {alerts.map((i) => {
                  const km = distanceKm(me, i);
                  return (
                    <li key={i.id} className="rounded-xl border border-emergency/40 bg-emergency/5 p-3">
                      <div className="flex items-center justify-between"><span className="font-mono text-sm font-bold" dir="ltr">{i.ref}</span><SeverityBadge severity={i.severity} short /></div>
                      <div className="mt-1 text-sm"><CategoryLabel id={i.category} /></div>
                      <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="size-3" /> {km.toFixed(1)} {t("كم", "km", "km")} · ~{etaMinutes(km)} {t("د", "min", "min")} · {elapsed(i.createdAt)}</p>
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <button onClick={() => accept(i.id, me.id)} className="rounded-lg bg-gradient-emergency py-2 text-sm font-bold text-emergency-foreground">{t("قبول", "Accept", "Accepter")}</button>
                        <button onClick={() => decline(i.id, me.id)} className="inline-flex items-center justify-center gap-1 rounded-lg border border-border py-2 text-sm"><XCircle className="size-4" /> {t("اعتذار", "Decline", "Refuser")}</button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </GlassCard>
          )}
        </div>
        <GlassCard className="overflow-hidden p-0">
          <JordanMap markers={markers} lines={lines} focus={{ lat: (mission ?? me).lat, lng: (mission ?? me).lng, zoom: 11 }} className="h-[460px] lg:h-[720px]" ariaLabel={t("خريطة المستجيب", "Responder map", "Carte de l'intervenant")} />
        </GlassCard>
      </div>
    </PageShell>
  );
}
