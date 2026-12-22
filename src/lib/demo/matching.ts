/**
 * Geographic responder matching. Recommends only VERIFIED, AVAILABLE responders whose
 * verified scope of practice covers the incident category — never beyond scope.
 */
import { categoryById, FACILITIES, type CategoryId, type Facility, type Responder } from "./data";

export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

/** Rough urban ETA in minutes (simulated). */
export const etaMinutes = (km: number, speedKmh = 40) => Math.max(1, Math.round((km / speedKmh) * 60 + 1));

export type ExclusionReason = "not_verified" | "unavailable" | "out_of_scope" | "too_far";

export interface Match {
  responder: Responder;
  km: number;
  eta: number;
  score: number;
}

export function isInScope(r: Responder, category: CategoryId) {
  return categoryById(category).scope.includes(r.specialization);
}

export function exclusionReason(r: Responder, category: CategoryId, km: number, maxKm: number): ExclusionReason | null {
  if (r.verification !== "verified") return "not_verified";
  if (!isInScope(r, category)) return "out_of_scope";
  if (r.availability !== "available") return "unavailable";
  if (km > maxKm) return "too_far";
  return null;
}

export function recommendResponders(
  responders: Responder[],
  incident: { lat: number; lng: number; category: CategoryId },
  opts: { limit?: number; maxKm?: number } = {},
): { matches: Match[]; excluded: Record<ExclusionReason, number> } {
  const { limit = 5, maxKm = 25 } = opts;
  const excluded: Record<ExclusionReason, number> = { not_verified: 0, unavailable: 0, out_of_scope: 0, too_far: 0 };
  const matches: Match[] = [];
  for (const r of responders) {
    const km = distanceKm(r, incident);
    const reason = exclusionReason(r, incident.category, km, maxKm);
    if (reason) {
      excluded[reason]++;
      continue;
    }
    const score = 100 - km * 3 + Math.min(r.experienceYears, 15) + r.rating * 2;
    matches.push({ responder: r, km, eta: etaMinutes(km), score });
  }
  matches.sort((a, b) => b.score - a.score);
  return { matches: matches.slice(0, limit), excluded };
}

export function nearestFacility(kind: Facility["kind"], p: { lat: number; lng: number }) {
  let best = FACILITIES.find((f) => f.kind === kind)!;
  let bestKm = Infinity;
  for (const f of FACILITIES) {
    if (f.kind !== kind) continue;
    const km = distanceKm(f, p);
    if (km < bestKm) {
      bestKm = km;
      best = f;
    }
  }
  return { facility: best, km: bestKm, eta: etaMinutes(bestKm, 55) };
}
