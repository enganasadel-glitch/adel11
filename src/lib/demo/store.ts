/**
 * Shared demo state for all three simulation roles (Citizen, Responder, Operations Center).
 * Persisted to localStorage and synced across browser tabs so roles can run on separate screens.
 * Prototype only — no real dispatch, government or hospital connectivity.
 */
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { L3 } from "@/lib/i18n";
import { assessIncident, type Assessment } from "./ai";
import {
  categoryById,
  DEMO_RESPONDER_ID,
  govById,
  nearestGovernorate,
  SEED_RESPONDERS,
  SEVERITY_LABEL,
  type CategoryId,
  type Responder,
  type Severity,
  type Availability,
} from "./data";
import { distanceKm, etaMinutes, isInScope, nearestFacility, recommendResponders } from "./matching";
import { computeMissionPoints, type ContributionReview } from "./rewards";

export type OfficialStatus = "dispatched" | "en_route" | "on_scene" | "cleared";
export type ResponderMissionStatus = "accepted" | "en_route" | "on_scene";
export type EventKind = "system" | "official" | "responder" | "ai" | "ops" | "citizen";

export interface TimelineEvent {
  at: number;
  kind: EventKind;
  text: L3;
}

export interface OfficialDispatch {
  service: "ambulance" | "civil_defense";
  unitId: string;
  unitName: L3;
  dispatchedAt: number;
  etaMin: number;
  status: OfficialStatus;
}

export interface Incident {
  id: string;
  ref: string;
  category: CategoryId;
  description: string;
  lat: number;
  lng: number;
  governorate: string;
  danger: boolean | null;
  severity: Severity;
  aiSeverity: Severity;
  assessment: Assessment;
  reporter: "citizen" | "visitor" | "seed";
  createdAt: number;
  officials: OfficialDispatch[];
  notified: string[];
  declined: string[];
  responder?: { id: string; acceptedAt: number; status: ResponderMissionStatus; km: number; eta: number };
  status: "active" | "closed";
  closedAt?: number;
  pointsAwarded?: number;
  timeline: TimelineEvent[];
}

export interface DemoEvent {
  id: number;
  at: number;
  tone: "critical" | "info" | "success" | "warning";
  text: L3;
  audience: "all" | "responder" | "ops" | "citizen";
}

export interface NewIncidentInput {
  category: CategoryId;
  description: string;
  lat: number;
  lng: number;
  danger: boolean | null;
  reporter?: "citizen" | "visitor";
}

interface DemoState {
  incidents: Incident[];
  responders: Responder[];
  activeResponderId: string;
  citizenIncidentId: string | null;
  refCounter: number;
  events: DemoEvent[];
  lastAward: { responderId: string; points: number; ref: string; at: number } | null;
  createIncident: (input: NewIncidentInput) => Incident;
  acceptMission: (incidentId: string, responderId: string) => boolean;
  declineMission: (incidentId: string, responderId: string) => void;
  advanceResponder: (incidentId: string) => void;
  advanceOfficial: (incidentId: string, index: number) => void;
  setSeverity: (incidentId: string, severity: Severity) => void;
  applyAiAssessment: (incidentId: string, assessment: Assessment) => void;
  closeIncident: (incidentId: string, review: ContributionReview) => number;
  setAvailability: (responderId: string, availability: Availability) => void;
  setActiveResponder: (id: string) => void;
  clearCitizenIncident: () => void;
  reset: () => void;
}

const sevText = (s: Severity) => SEVERITY_LABEL[s];

function makeOfficials(category: CategoryId, p: { lat: number; lng: number }, now: number): OfficialDispatch[] {
  const svc = categoryById(category).official;
  const list: OfficialDispatch[] = [];
  if (svc === "ambulance" || svc === "both") {
    const { facility, eta } = nearestFacility("ambulance", p);
    list.push({ service: "ambulance", unitId: facility.id, unitName: facility.name, dispatchedAt: now, etaMin: eta + 2, status: "dispatched" });
  }
  if (svc === "civil_defense" || svc === "both") {
    const { facility, eta } = nearestFacility("station", p);
    list.push({ service: "civil_defense", unitId: facility.id, unitName: facility.name, dispatchedAt: now, etaMin: eta + 3, status: "dispatched" });
  }
  return list;
}

function buildIncident(input: NewIncidentInput & { reporter: Incident["reporter"] }, ref: string, responders: Responder[], now: number): Incident {
  const assessment = assessIncident({ description: input.description, selectedCategory: input.category, danger: input.danger });
  const gov = nearestGovernorate(input.lat, input.lng);
  const officials = makeOfficials(input.category, input, now);
  const { matches } = recommendResponders(responders, input, { limit: 6 });
  const notified = matches.map((m) => m.responder.id);
  const cat = categoryById(input.category);
  return {
    id: `inc-${now}-${Math.floor(Math.random() * 1e4)}`,
    ref,
    category: input.category,
    description: input.description,
    lat: input.lat,
    lng: input.lng,
    governorate: gov.id,
    danger: input.danger,
    severity: assessment.severity,
    aiSeverity: assessment.severity,
    assessment,
    reporter: input.reporter,
    createdAt: now,
    officials,
    notified,
    declined: [],
    status: "active",
    timeline: [
      { at: now, kind: "citizen", text: { ar: `استُلم بلاغ: ${cat.label.ar} — ${gov.name.ar}`, en: `Report received: ${cat.label.en} — ${gov.name.en}`, fr: `Signalement reçu : ${cat.label.fr} — ${gov.name.fr}` } },
      ...officials.map((o) => ({ at: now, kind: "official" as const, text: { ar: `إرسال رسمي فوري (محاكاة): ${o.unitName.ar}`, en: `Immediate official dispatch (sim): ${o.unitName.en}`, fr: `Envoi officiel immédiat (sim) : ${o.unitName.fr}` } })),
      { at: now, kind: "ai", text: { ar: `تقييم ذكاء اصطناعي أولي: ${sevText(assessment.severity).ar}`, en: `Preliminary AI assessment: ${sevText(assessment.severity).en}`, fr: `Évaluation IA préliminaire : ${sevText(assessment.severity).fr}` } },
      { at: now, kind: "responder", text: { ar: `تنبيه ${notified.length} مستجيبين مؤهلين قريبين`, en: `${notified.length} nearby qualified responders alerted`, fr: `${notified.length} intervenants qualifiés alertés` } },
    ],
  };
}

function seedIncidents(responders: Responder[]): { incidents: Incident[]; refCounter: number } {
  const now = Date.now();
  const seeds: (NewIncidentInput & { minsAgo: number })[] = [
    { category: "traffic", description: "حادث تصادم على الطريق الصحراوي، مصابان", lat: 31.62, lng: 35.98, danger: true, minsAgo: 14 },
    { category: "breathing", description: "Elderly woman with breathing difficulty, history of asthma", lat: 32.548, lng: 35.862, danger: false, minsAgo: 6 },
    { category: "fracture", description: "سقوط عامل من سلم وألم في الساق", lat: 29.54, lng: 35.01, danger: false, minsAgo: 22 },
    { category: "fire", description: "دخان كثيف من مستودع صغير", lat: 32.08, lng: 36.1, danger: true, minsAgo: 3 },
  ];
  let counter = 4810;
  const incidents = seeds.map((s, i) => {
    counter++;
    const inc = buildIncident({ ...s, reporter: "seed" }, `FR-2026-${counter}`, responders, now - s.minsAgo * 60000);
    inc.id = `seed-${i}`;
    if (i === 0) {
      inc.officials.forEach((o) => (o.status = "on_scene"));
      inc.responder = { id: "r14", acceptedAt: inc.createdAt + 60000, status: "on_scene", km: 4.2, eta: 7 };
    }
    if (i === 2) inc.officials.forEach((o) => (o.status = "en_route"));
    return inc;
  });
  return { incidents, refCounter: counter };
}

function initial() {
  const responders = SEED_RESPONDERS.map((r) => ({ ...r, badges: [...r.badges] }));
  const { incidents, refCounter } = seedIncidents(responders);
  return {
    incidents,
    responders,
    activeResponderId: DEMO_RESPONDER_ID,
    citizenIncidentId: null as string | null,
    refCounter,
    events: [] as DemoEvent[],
    lastAward: null as DemoState["lastAward"],
  };
}

let eventSeq = 0;

export const useDemoStore = create<DemoState>()(
  persist(
    (set, get) => {
      const pushEvent = (e: Omit<DemoEvent, "id" | "at">) => {
        eventSeq = Math.max(eventSeq, ...get().events.map((x) => x.id)) + 1;
        return [...get().events.slice(-30), { ...e, id: eventSeq, at: Date.now() }];
      };
      const patch = (id: string, fn: (i: Incident) => Incident) => get().incidents.map((i) => (i.id === id ? fn(i) : i));

      return {
        ...initial(),

        createIncident: (input) => {
          const now = Date.now();
          const counter = get().refCounter + 1;
          const inc = buildIncident({ ...input, reporter: input.reporter ?? "citizen" }, `FR-2026-${counter}`, get().responders, now);
          const cat = categoryById(inc.category);
          set({
            incidents: [inc, ...get().incidents],
            refCounter: counter,
            citizenIncidentId: inc.id,
            events: pushEvent({
              tone: inc.severity === "red" ? "critical" : "warning",
              audience: "all",
              text: { ar: `بلاغ جديد ${inc.ref}: ${cat.label.ar} — ${govById(inc.governorate).name.ar}`, en: `New incident ${inc.ref}: ${cat.label.en} — ${govById(inc.governorate).name.en}`, fr: `Nouvel incident ${inc.ref} : ${cat.label.fr}` },
            }),
          });
          return inc;
        },

        acceptMission: (incidentId, responderId) => {
          const inc = get().incidents.find((i) => i.id === incidentId);
          const r = get().responders.find((x) => x.id === responderId);
          if (!inc || !r || inc.status !== "active" || inc.responder) return false;
          // Safety rules: only verified responders, alerted for this incident, within scope of practice.
          if (r.verification !== "verified" || !inc.notified.includes(responderId) || !isInScope(r, inc.category)) return false;
          const km = distanceKm(r, inc);
          const now = Date.now();
          set({
            incidents: patch(incidentId, (i) => ({
              ...i,
              responder: { id: responderId, acceptedAt: now, status: "accepted", km, eta: etaMinutes(km) },
              timeline: [...i.timeline, { at: now, kind: "responder", text: { ar: `قَبِل ${r.name.ar} المهمة (${km.toFixed(1)} كم)`, en: `${r.name.en} accepted the mission (${km.toFixed(1)} km)`, fr: `${r.name.en} a accepté la mission (${km.toFixed(1)} km)` } }],
            })),
            responders: get().responders.map((x) => (x.id === responderId ? { ...x, availability: "on_mission" } : x)),
            events: pushEvent({ tone: "success", audience: "all", text: { ar: `${inc.ref}: مستجيب في الطريق — ${r.name.ar}`, en: `${inc.ref}: responder accepted — ${r.name.en}`, fr: `${inc.ref} : intervenant en route — ${r.name.en}` } }),
          });
          return true;
        },

        declineMission: (incidentId, responderId) => {
          const now = Date.now();
          set({
            incidents: patch(incidentId, (i) => ({
              ...i,
              declined: [...new Set([...i.declined, responderId])],
              timeline: [...i.timeline, { at: now, kind: "responder", text: { ar: "اعتذر أحد المستجيبين — يبقى الإرسال الرسمي مستمراً", en: "A responder declined — official dispatch continues unaffected", fr: "Un intervenant a refusé — l'envoi officiel continue" } }],
            })),
          });
        },

        advanceResponder: (incidentId) => {
          const now = Date.now();
          const next: Record<ResponderMissionStatus, ResponderMissionStatus> = { accepted: "en_route", en_route: "on_scene", on_scene: "on_scene" };
          const label: Record<ResponderMissionStatus, L3> = {
            accepted: { ar: "تم القبول", en: "Accepted", fr: "Acceptée" },
            en_route: { ar: "المستجيب في الطريق", en: "Responder en route", fr: "Intervenant en route" },
            on_scene: { ar: "المستجيب وصل إلى الموقع وبدأ الاستجابة الأولية", en: "Responder on scene — first response started", fr: "Intervenant sur place — premiers secours" },
          };
          set({
            incidents: patch(incidentId, (i) => {
              if (!i.responder) return i;
              const status = next[i.responder.status];
              return { ...i, responder: { ...i.responder, status }, timeline: [...i.timeline, { at: now, kind: "responder", text: label[status] }] };
            }),
            events: pushEvent({ tone: "info", audience: "ops", text: { ar: "تحديث حالة المستجيب", en: "Responder status updated", fr: "Statut de l'intervenant mis à jour" } }),
          });
        },

        advanceOfficial: (incidentId, index) => {
          const now = Date.now();
          const next: Record<OfficialStatus, OfficialStatus> = { dispatched: "en_route", en_route: "on_scene", on_scene: "cleared", cleared: "cleared" };
          const label: Record<OfficialStatus, L3> = {
            dispatched: { ar: "أُرسلت", en: "Dispatched", fr: "Envoyée" },
            en_route: { ar: "الفريق الرسمي في الطريق", en: "Official team en route", fr: "Équipe officielle en route" },
            on_scene: { ar: "وصل الفريق الرسمي وتسلّم الحالة", en: "Official team arrived and took over", fr: "Équipe officielle arrivée, prise en charge" },
            cleared: { ar: "أنهى الفريق الرسمي مهمته", en: "Official team cleared", fr: "Équipe officielle libérée" },
          };
          set({
            incidents: patch(incidentId, (i) => {
              const officials = i.officials.map((o, k) => (k === index ? { ...o, status: next[o.status] } : o));
              return { ...i, officials, timeline: [...i.timeline, { at: now, kind: "official", text: label[officials[index].status] }] };
            }),
          });
        },

        setSeverity: (incidentId, severity) => {
          const now = Date.now();
          const inc = get().incidents.find((i) => i.id === incidentId);
          set({
            incidents: patch(incidentId, (i) => ({
              ...i,
              severity,
              timeline: [...i.timeline, { at: now, kind: "ops", text: { ar: `مركز العمليات عدّل الخطورة إلى: ${sevText(severity).ar}`, en: `Operations center set severity to: ${sevText(severity).en}`, fr: `Le centre a fixé la gravité : ${sevText(severity).fr}` } }],
            })),
            events: pushEvent({ tone: severity === "red" ? "critical" : "info", audience: "all", text: { ar: `${inc?.ref}: تحديث الخطورة — ${sevText(severity).ar}`, en: `${inc?.ref}: severity updated — ${sevText(severity).en}`, fr: `${inc?.ref} : gravité mise à jour` } }),
          });
        },

        applyAiAssessment: (incidentId, assessment) => {
          const inc = get().incidents.find((i) => i.id === incidentId);
          if (!inc || inc.status === "closed") return;
          const now = Date.now();
          // Operations-center overrides win; otherwise follow the refined AI suggestion.
          const opsOverride = inc.severity !== inc.aiSeverity;
          const severity = opsOverride ? inc.severity : assessment.severity;
          set({
            incidents: patch(incidentId, (i) => ({
              ...i,
              assessment,
              aiSeverity: assessment.severity,
              severity,
              timeline: [...i.timeline, { at: now, kind: "ai", text: { ar: `تقييم الذكاء الاصطناعي المحسّن: ${sevText(assessment.severity).ar}`, en: `Refined AI assessment: ${sevText(assessment.severity).en}`, fr: `Évaluation IA affinée : ${sevText(assessment.severity).fr}` } }],
            })),
            events:
              severity !== inc.severity
                ? pushEvent({ tone: severity === "red" ? "critical" : "info", audience: "all", text: { ar: `${inc.ref}: الذكاء الاصطناعي عدّل الخطورة — ${sevText(severity).ar}`, en: `${inc.ref}: AI refined severity — ${sevText(severity).en}`, fr: `${inc.ref} : gravité affinée par l'IA — ${sevText(severity).fr}` } })
                : get().events,
          });
        },

        closeIncident: (incidentId, review) => {
          const inc = get().incidents.find((i) => i.id === incidentId);
          if (!inc || inc.status === "closed") return 0;
          const now = Date.now();
          const rid = inc.responder?.id;
          const points = rid ? computeMissionPoints(inc.severity, review) : 0;
          set({
            incidents: patch(incidentId, (i) => ({
              ...i,
              status: "closed",
              closedAt: now,
              pointsAwarded: points,
              officials: i.officials.map((o) => ({ ...o, status: "cleared" as const })),
              timeline: [...i.timeline, { at: now, kind: "ops", text: { ar: `أُغلق البلاغ من مركز العمليات${points ? ` — منح ${points} نقطة بعد التحقق` : ""}`, en: `Incident closed by operations center${points ? ` — ${points} verified points awarded` : ""}`, fr: `Incident clôturé${points ? ` — ${points} points vérifiés attribués` : ""}` } }],
            })),
            responders: get().responders.map((r) =>
              r.id === rid ? { ...r, availability: "available", points: r.points + points, missions: r.missions + (points > 0 ? 1 : 0) } : r,
            ),
            lastAward: rid && points > 0 ? { responderId: rid, points, ref: inc.ref, at: now } : get().lastAward,
            events: pushEvent({ tone: "success", audience: "all", text: { ar: `${inc.ref}: أُغلق البلاغ${points ? ` (+${points} نقطة)` : ""}`, en: `${inc.ref}: incident closed${points ? ` (+${points} pts)` : ""}`, fr: `${inc.ref} : incident clôturé${points ? ` (+${points} pts)` : ""}` } }),
          });
          return points;
        },

        setAvailability: (responderId, availability) =>
          set({ responders: get().responders.map((r) => (r.id === responderId ? { ...r, availability } : r)) }),
        setActiveResponder: (id) => set({ activeResponderId: id }),
        clearCitizenIncident: () => set({ citizenIncidentId: null }),
        reset: () => set({ ...initial(), events: [] }),
      };
    },
    {
      name: "fr911-demo",
      version: 1,
      skipHydration: true,
      partialize: (s) => ({
        incidents: s.incidents,
        responders: s.responders,
        activeResponderId: s.activeResponderId,
        citizenIncidentId: s.citizenIncidentId,
        refCounter: s.refCounter,
        events: s.events,
        lastAward: s.lastAward,
      }),
    },
  ),
);

export const useHydratedDemo = () => {
  return useDemoStore.persist?.hasHydrated?.() ?? false;
};
