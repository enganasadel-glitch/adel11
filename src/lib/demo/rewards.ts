/**
 * Reward points are granted ONLY when the operations center closes an incident with a
 * verified contribution. Accepting an alert alone earns nothing.
 */
import type { Severity } from "./data";

export const BASE_POINTS: Record<Severity, number> = { green: 20, orange: 40, red: 60 };

export interface ContributionReview {
  verifiedOnScene: boolean; // operations center confirmed the responder was on scene
  protocolCompliant: boolean; // followed approved protocol / scope of practice
  quality: 1 | 2 | 3 | 4 | 5; // quality rating from the operations center
}

export function computeMissionPoints(severity: Severity, review: ContributionReview): number {
  if (!review.verifiedOnScene) return 0;
  const compliance = review.protocolCompliant ? 15 : 0;
  const quality = review.quality * 5;
  return BASE_POINTS[severity] + compliance + quality;
}

export const TRAINING_POINTS_PER_HOUR = 2;
