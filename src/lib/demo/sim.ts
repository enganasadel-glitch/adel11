import { FACILITIES, type Responder } from "./data";
import type { Incident, OfficialDispatch } from "./store";

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** Simulated live position of an official unit for map display. */
export function officialPosition(o: OfficialDispatch, inc: Incident, now: number): [number, number] {
  const f = FACILITIES.find((x) => x.id === o.unitId);
  if (!f) return [inc.lat, inc.lng];
  if (o.status === "on_scene" || o.status === "cleared") return [inc.lat, inc.lng];
  const k = o.status === "dispatched" ? 0.08 : Math.min(0.92, 0.15 + (now - o.dispatchedAt) / (o.etaMin * 60000));
  return [lerp(f.lat, inc.lat, k), lerp(f.lng, inc.lng, k)];
}

export function responderPosition(r: Responder, inc: Incident, now: number): [number, number] {
  const m = inc.responder;
  if (!m || m.id !== r.id) return [r.lat, r.lng];
  if (m.status === "on_scene") return [inc.lat, inc.lng];
  const k = m.status === "accepted" ? 0.05 : Math.min(0.9, 0.1 + (now - m.acceptedAt) / (m.eta * 60000));
  return [lerp(r.lat, inc.lat, k), lerp(r.lng, inc.lng, k)];
}

/** Remaining minutes for an official unit (simulated). */
export function officialRemaining(o: OfficialDispatch, now: number) {
  if (o.status === "on_scene" || o.status === "cleared") return 0;
  return Math.max(1, Math.ceil(o.etaMin - (now - o.dispatchedAt) / 60000));
}
