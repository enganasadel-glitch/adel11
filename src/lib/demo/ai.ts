/**
 * Simulated AI emergency assessment (rule-based, deterministic) for the prototype.
 * Output is PRELIMINARY decision support only: it never diagnoses, authorizes treatment,
 * cancels dispatch or overrides medical professionals.
 */
import type { L3 } from "@/lib/i18n";
import { CATEGORIES, categoryById, SEVERITY_LABEL, SPECIALIZATIONS, type CategoryId, type Severity, type Specialization } from "./data";

const LEXICON: Record<CategoryId, string[]> = {
  traffic: ["حادث", "سيارة", "سيارات", "تصادم", "دهس", "سير", "طريق", "accident", "car", "crash", "collision", "vehicle", "road", "voiture", "collision", "route"],
  cardiac: ["قلب", "صدر", "ألم في الصدر", "جلطة", "نوبة", "chest", "heart", "cardiac", "attack", "cœur", "poitrine", "cardiaque"],
  unconscious: ["فاقد", "وعي", "مغمى", "إغماء", "لا يستجيب", "سقط فجأة", "unconscious", "fainted", "unresponsive", "collapsed", "inconscient", "évanoui", "effondré"],
  breathing: ["تنفس", "يتنفس", "ضيق", "ربو", "breath", "breathing", "asthma", "respir", "souffle", "asthme"],
  choking: ["اختناق", "يختنق", "غصة", "choking", "choke", "étouffe", "étouffement"],
  bleeding: ["نزيف", "ينزف", "دم", "جرح", "طعن", "bleeding", "blood", "wound", "cut", "saigne", "sang", "blessure", "hémorragie"],
  fracture: ["كسر", "سقوط", "سقط", "التواء", "fracture", "fell", "fall", "broken", "chute", "cassé", "tombé"],
  fire: ["حريق", "نار", "دخان", "اشتعال", "fire", "smoke", "burning", "flames", "feu", "fumée", "incendie"],
  rescue: ["محاصر", "عالق", "غرق", "بئر", "انهيار", "trapped", "stuck", "drowning", "collapse", "coincé", "noyade", "piégé"],
  disaster: ["زلزال", "فيضان", "سيول", "عاصفة", "earthquake", "flood", "storm", "séisme", "inondation", "tempête"],
  other: ["مريض", "حرارة", "تسمم", "سكري", "ill", "fever", "poison", "diabetic", "malade", "fièvre", "intoxication"],
};

const RED_FLAGS = [
  "لا يتنفس", "لا يستجيب", "فاقد الوعي", "نزيف شديد", "ألم شديد في الصدر", "طفل", "محاصر", "دخان كثيف", "لا يستطيع الكلام", "لا يستطيع التنفس",
  "not breathing", "unresponsive", "severe", "heavy bleeding", "child", "trapped", "thick smoke", "cannot speak", "can't breathe",
  "ne respire pas", "inconscient", "grave", "enfant", "piégé", "fumée épaisse",
];

export interface AssessmentCategory {
  id: CategoryId;
  confidence: number; // 0..1
  matched: string[];
}

export interface Assessment {
  categories: AssessmentCategory[];
  severity: Severity;
  redFlags: string[];
  specializations: Specialization[];
  summary: L3;
  protocols: L3[];
  preliminary: true;
  /** "ai" = real language-model assessment, "rules" (or missing) = built-in keyword engine. */
  source?: "ai" | "rules";
}

export const PROTOCOLS: L3[] = [
  { ar: "مرجع: إرشادات الرعاية الطارئة الأساسية لمنظمة الصحة العالمية (WHO BEC)", en: "Reference: WHO Basic Emergency Care (BEC) guidance", fr: "Référence : Soins d'urgence de base de l'OMS (BEC)" },
  { ar: "بروتوكول وطني معتمد — يتطلب اعتماداً رسمياً قبل التشغيل", en: "Approved national protocol — requires official adoption before go-live", fr: "Protocole national approuvé — adoption officielle requise" },
];

const order: Severity[] = ["green", "orange", "red"];
const maxSev = (a: Severity, b: Severity) => (order.indexOf(a) >= order.indexOf(b) ? a : b);

export function assessIncident(input: { description: string; selectedCategory?: CategoryId | null; danger?: boolean | null }): Assessment {
  const text = input.description.toLowerCase();
  const scored: AssessmentCategory[] = CATEGORIES.map((c) => {
    const matched = LEXICON[c.id].filter((k) => text.includes(k.toLowerCase()));
    let score = matched.length * 0.28;
    if (input.selectedCategory === c.id) score += 0.45;
    return { id: c.id, confidence: Math.min(0.97, score), matched };
  })
    .filter((c) => c.confidence > 0)
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 3);

  if (scored.length === 0) scored.push({ id: input.selectedCategory ?? "other", confidence: 0.35, matched: [] });

  const redFlags = RED_FLAGS.filter((k) => text.includes(k.toLowerCase()));
  let severity: Severity = categoryById(scored[0].id).baseSeverity;
  for (const s of scored.slice(1)) if (s.confidence >= 0.5) severity = maxSev(severity, categoryById(s.id).baseSeverity);
  if (redFlags.length > 0 || input.danger === true) severity = "red";

  const specs = new Set<Specialization>();
  for (const s of scored) categoryById(s.id).scope.slice(0, 3).forEach((x) => specs.add(x));
  const specializations = [...specs].slice(0, 4);

  const top = categoryById(scored[0].id);
  const summary: L3 = {
    ar: `تقييم أولي: ${top.label.ar} (ثقة ${Math.round(scored[0].confidence * 100)}٪). الخطورة المقترحة: ${SEVERITY_LABEL[severity].ar}. ${redFlags.length ? `مؤشرات خطر: ${redFlags.join("، ")}. ` : ""}${input.danger ? "أفاد المبلّغ بوجود خطر فوري. " : ""}التخصصات المقترحة: ${specializations.map((s) => SPECIALIZATIONS[s].ar).join("، ")}.`,
    en: `Preliminary assessment: ${top.label.en} (${Math.round(scored[0].confidence * 100)}% confidence). Suggested severity: ${SEVERITY_LABEL[severity].en}. ${redFlags.length ? `Red flags: ${redFlags.join(", ")}. ` : ""}${input.danger ? "Reporter indicates immediate danger. " : ""}Suggested specializations: ${specializations.map((s) => SPECIALIZATIONS[s].en).join(", ")}.`,
    fr: `Évaluation préliminaire : ${top.label.fr} (confiance ${Math.round(scored[0].confidence * 100)} %). Gravité suggérée : ${SEVERITY_LABEL[severity].fr}. ${redFlags.length ? `Signaux d'alerte : ${redFlags.join(", ")}. ` : ""}${input.danger ? "Danger immédiat signalé. " : ""}Spécialités suggérées : ${specializations.map((s) => SPECIALIZATIONS[s].fr).join(", ")}.`,
  };

  return { categories: scored, severity, redFlags, specializations, summary, protocols: PROTOCOLS, preliminary: true, source: "rules" };
}
