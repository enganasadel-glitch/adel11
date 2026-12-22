/**
 * Simulated reference data for the FIRST RESPONSE 911 prototype.
 * Every facility, unit and person here is fictional demo data — NOT real operational locations.
 */
import type { L3 } from "@/lib/i18n";

export type Severity = "green" | "orange" | "red";

export type Specialization =
  | "gp"
  | "specialist"
  | "nurse"
  | "paramedic"
  | "ambulance"
  | "rescue"
  | "firefighter"
  | "civil_defense";

export type CategoryId =
  | "traffic"
  | "cardiac"
  | "unconscious"
  | "breathing"
  | "choking"
  | "bleeding"
  | "fracture"
  | "fire"
  | "rescue"
  | "disaster"
  | "other";

export const SEVERITY_LABEL: Record<Severity, L3> = {
  green: { ar: "أخضر — أولوية منخفضة", en: "GREEN — Low priority", fr: "VERT — Priorité faible" },
  orange: { ar: "برتقالي — أولوية متوسطة", en: "ORANGE — Moderate priority", fr: "ORANGE — Priorité modérée" },
  red: { ar: "أحمر — حرجة / مهددة للحياة", en: "RED — Critical / life-threatening", fr: "ROUGE — Critique / vitale" },
};

export const SPECIALIZATIONS: Record<Specialization, L3> = {
  gp: { ar: "طبيب عام", en: "General practitioner", fr: "Médecin généraliste" },
  specialist: { ar: "طبيب اختصاصي", en: "Medical specialist", fr: "Médecin spécialiste" },
  nurse: { ar: "ممرض/ة", en: "Nurse", fr: "Infirmier/ère" },
  paramedic: { ar: "مسعف", en: "Paramedic", fr: "Ambulancier paramédical" },
  ambulance: { ar: "كادر إسعاف", en: "Ambulance personnel", fr: "Personnel d'ambulance" },
  rescue: { ar: "اختصاصي إنقاذ", en: "Rescue specialist", fr: "Spécialiste sauvetage" },
  firefighter: { ar: "إطفائي", en: "Firefighter", fr: "Pompier" },
  civil_defense: { ar: "كادر دفاع مدني", en: "Civil Defense personnel", fr: "Protection civile" },
};

export interface Category {
  id: CategoryId;
  label: L3;
  icon: string; // lucide icon name key, see components/demo/icons
  baseSeverity: Severity;
  /** Specializations whose verified scope of practice covers this category. */
  scope: Specialization[];
  official: "ambulance" | "civil_defense" | "both";
}

export const CATEGORIES: Category[] = [
  { id: "traffic", label: { ar: "حادث سير", en: "Road traffic accident", fr: "Accident de la route" }, icon: "car", baseSeverity: "orange", scope: ["paramedic", "ambulance", "gp", "nurse", "rescue", "civil_defense"], official: "both" },
  { id: "cardiac", label: { ar: "طارئ قلبي", en: "Cardiac emergency", fr: "Urgence cardiaque" }, icon: "heart", baseSeverity: "red", scope: ["gp", "specialist", "nurse", "paramedic", "ambulance"], official: "ambulance" },
  { id: "unconscious", label: { ar: "فقدان وعي", en: "Unconsciousness", fr: "Perte de connaissance" }, icon: "user-x", baseSeverity: "red", scope: ["gp", "specialist", "nurse", "paramedic", "ambulance"], official: "ambulance" },
  { id: "breathing", label: { ar: "صعوبة تنفس", en: "Breathing difficulty", fr: "Difficulté respiratoire" }, icon: "wind", baseSeverity: "red", scope: ["gp", "specialist", "nurse", "paramedic", "ambulance"], official: "ambulance" },
  { id: "choking", label: { ar: "اختناق", en: "Choking", fr: "Étouffement" }, icon: "hand", baseSeverity: "red", scope: ["gp", "specialist", "nurse", "paramedic", "ambulance", "civil_defense", "firefighter"], official: "ambulance" },
  { id: "bleeding", label: { ar: "نزيف وإصابات", en: "Bleeding & injuries", fr: "Hémorragie et blessures" }, icon: "droplet", baseSeverity: "orange", scope: ["gp", "specialist", "nurse", "paramedic", "ambulance", "civil_defense", "rescue"], official: "ambulance" },
  { id: "fracture", label: { ar: "سقوط وكسور", en: "Falls & fractures", fr: "Chutes et fractures" }, icon: "bone", baseSeverity: "green", scope: ["gp", "specialist", "nurse", "paramedic", "ambulance"], official: "ambulance" },
  { id: "fire", label: { ar: "حريق", en: "Fire", fr: "Incendie" }, icon: "flame", baseSeverity: "red", scope: ["firefighter", "civil_defense"], official: "civil_defense" },
  { id: "rescue", label: { ar: "عملية إنقاذ", en: "Rescue operation", fr: "Opération de sauvetage" }, icon: "life-buoy", baseSeverity: "orange", scope: ["rescue", "civil_defense", "firefighter"], official: "civil_defense" },
  { id: "disaster", label: { ar: "كارثة طبيعية", en: "Natural disaster", fr: "Catastrophe naturelle" }, icon: "mountain", baseSeverity: "red", scope: ["civil_defense", "rescue", "firefighter", "paramedic"], official: "both" },
  { id: "other", label: { ar: "طارئ طبي آخر", en: "Other medical emergency", fr: "Autre urgence médicale" }, icon: "stethoscope", baseSeverity: "green", scope: ["gp", "specialist", "nurse", "paramedic"], official: "ambulance" },
];

export const categoryById = (id: CategoryId) => CATEGORIES.find((c) => c.id === id)!;

export interface Governorate {
  id: string;
  name: L3;
  lat: number;
  lng: number;
}

export const GOVERNORATES: Governorate[] = [
  { id: "amman", name: { ar: "عمّان", en: "Amman", fr: "Amman" }, lat: 31.9539, lng: 35.9106 },
  { id: "zarqa", name: { ar: "الزرقاء", en: "Zarqa", fr: "Zarqa" }, lat: 32.0728, lng: 36.088 },
  { id: "irbid", name: { ar: "إربد", en: "Irbid", fr: "Irbid" }, lat: 32.5556, lng: 35.85 },
  { id: "balqa", name: { ar: "البلقاء", en: "Balqa", fr: "Balqa" }, lat: 32.0392, lng: 35.7272 },
  { id: "madaba", name: { ar: "مادبا", en: "Madaba", fr: "Madaba" }, lat: 31.716, lng: 35.7939 },
  { id: "mafraq", name: { ar: "المفرق", en: "Mafraq", fr: "Mafraq" }, lat: 32.3434, lng: 36.208 },
  { id: "jerash", name: { ar: "جرش", en: "Jerash", fr: "Jerash" }, lat: 32.2747, lng: 35.8961 },
  { id: "ajloun", name: { ar: "عجلون", en: "Ajloun", fr: "Ajloun" }, lat: 32.3326, lng: 35.7517 },
  { id: "karak", name: { ar: "الكرك", en: "Karak", fr: "Karak" }, lat: 31.1853, lng: 35.7048 },
  { id: "tafilah", name: { ar: "الطفيلة", en: "Tafilah", fr: "Tafilah" }, lat: 30.8375, lng: 35.6044 },
  { id: "maan", name: { ar: "معان", en: "Ma'an", fr: "Ma'an" }, lat: 30.1962, lng: 35.7341 },
  { id: "aqaba", name: { ar: "العقبة", en: "Aqaba", fr: "Aqaba" }, lat: 29.5321, lng: 35.0063 },
];

export const govById = (id: string) => GOVERNORATES.find((g) => g.id === id) ?? GOVERNORATES[0];

export function nearestGovernorate(lat: number, lng: number): Governorate {
  let best = GOVERNORATES[0];
  let bestD = Infinity;
  for (const g of GOVERNORATES) {
    const d = (g.lat - lat) ** 2 + (g.lng - lng) ** 2;
    if (d < bestD) {
      bestD = d;
      best = g;
    }
  }
  return best;
}

export type FacilityKind = "hospital" | "station" | "ambulance";
export interface Facility {
  id: string;
  kind: FacilityKind;
  name: L3;
  governorate: string;
  lat: number;
  lng: number;
}

/** Deterministic pseudo-random offset so SSR and client agree. */
function jitter(seed: number, scale = 0.05) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return (x - Math.floor(x) - 0.5) * scale;
}

export const FACILITIES: Facility[] = GOVERNORATES.flatMap((g, i) => {
  const items: Facility[] = [
    {
      id: `hos-${g.id}`,
      kind: "hospital",
      name: { ar: `مستشفى مرجعي (محاكاة) — ${g.name.ar}`, en: `Reference Hospital (sim) — ${g.name.en}`, fr: `Hôpital de référence (sim) — ${g.name.fr}` },
      governorate: g.id,
      lat: g.lat + jitter(i + 1, 0.04),
      lng: g.lng + jitter(i + 2, 0.04),
    },
    {
      id: `cd-${g.id}`,
      kind: "station",
      name: { ar: `مركز دفاع مدني (محاكاة) — ${g.name.ar}`, en: `Civil Defense Station (sim) — ${g.name.en}`, fr: `Caserne protection civile (sim) — ${g.name.fr}` },
      governorate: g.id,
      lat: g.lat + jitter(i + 3, 0.05),
      lng: g.lng + jitter(i + 4, 0.05),
    },
  ];
  const ambCount = g.id === "amman" ? 3 : g.id === "irbid" || g.id === "zarqa" ? 2 : 1;
  for (let k = 0; k < ambCount; k++) {
    items.push({
      id: `amb-${g.id}-${k + 1}`,
      kind: "ambulance",
      name: { ar: `وحدة إسعاف ${g.name.ar}-${k + 1} (محاكاة)`, en: `Ambulance ${g.name.en}-${k + 1} (sim)`, fr: `Ambulance ${g.name.fr}-${k + 1} (sim)` },
      governorate: g.id,
      lat: g.lat + jitter(i * 7 + k + 5, 0.07),
      lng: g.lng + jitter(i * 11 + k + 6, 0.07),
    });
  }
  return items;
});

export type Availability = "available" | "on_mission" | "off_duty";
export type VerificationStatus = "verified" | "pending" | "unverified";

export interface Responder {
  id: string;
  name: L3;
  specialization: Specialization;
  employer: L3;
  governorate: string;
  lat: number;
  lng: number;
  experienceYears: number;
  verification: VerificationStatus;
  availability: Availability;
  points: number;
  missions: number;
  rating: number;
  trainingHours: number;
  badges: string[];
}

type Seed = [string, string, Specialization, string, number, VerificationStatus, Availability, number];
// Fictional people — demo accounts only.
const SEEDS: Seed[] = [
  ["د. ليث الحمدان", "Dr. Laith Hamdan", "gp", "amman", 9, "verified", "available", 1240],
  ["سلمى العلي", "Salma Al-Ali", "nurse", "amman", 6, "verified", "available", 980],
  ["عمر الزعبي", "Omar Zoubi", "paramedic", "amman", 11, "verified", "available", 1610],
  ["د. رنا خليل", "Dr. Rana Khalil", "specialist", "amman", 14, "verified", "off_duty", 870],
  ["يزن القضاة", "Yazan Qudah", "firefighter", "amman", 8, "verified", "available", 1120],
  ["هبة النعيمات", "Heba Nuaimat", "nurse", "amman", 3, "pending", "available", 120],
  ["خالد الشوبكي", "Khaled Shobaki", "civil_defense", "zarqa", 12, "verified", "available", 1390],
  ["آية المومني", "Aya Momani", "paramedic", "zarqa", 5, "verified", "available", 760],
  ["محمد بني هاني", "Mohammad Bani Hani", "gp", "irbid", 7, "verified", "available", 910],
  ["دانة العمري", "Dana Omari", "nurse", "irbid", 4, "verified", "on_mission", 640],
  ["فراس الربابعة", "Firas Rababa'a", "rescue", "irbid", 10, "verified", "available", 1280],
  ["سامي العدوان", "Sami Adwan", "ambulance", "balqa", 6, "verified", "available", 700],
  ["نور الفايز", "Nour Fayez", "specialist", "balqa", 15, "unverified", "available", 0],
  ["إياد الشمايلة", "Iyad Shamayleh", "paramedic", "madaba", 9, "verified", "available", 1010],
  ["رامي الخوالدة", "Rami Khawaldeh", "civil_defense", "mafraq", 13, "verified", "available", 1450],
  ["لينا عبيدات", "Lina Obeidat", "gp", "jerash", 5, "verified", "available", 590],
  ["باسل الصمادي", "Basel Smadi", "firefighter", "ajloun", 7, "verified", "available", 830],
  ["عبدالله المجالي", "Abdullah Majali", "paramedic", "karak", 10, "verified", "available", 1180],
  ["رهف الطراونة", "Rahaf Tarawneh", "nurse", "karak", 6, "verified", "off_duty", 520],
  ["حمزة العوران", "Hamza Awran", "rescue", "tafilah", 8, "verified", "available", 690],
  ["معاذ آل خطاب", "Moath Al-Khattab", "civil_defense", "maan", 11, "verified", "available", 940],
  ["ريم الحسنات", "Reem Hasanat", "gp", "aqaba", 6, "verified", "available", 610],
  ["طارق الرواشدة", "Tareq Rawashdeh", "paramedic", "aqaba", 12, "verified", "available", 1330],
  ["جود المصري", "Joud Masri", "nurse", "amman", 2, "unverified", "available", 0],
];

const EMPLOYER: Record<Specialization, L3> = {
  gp: { ar: "منشأة صحية (محاكاة)", en: "Healthcare facility (sim)", fr: "Établissement de santé (sim)" },
  specialist: { ar: "مستشفى (محاكاة)", en: "Hospital (sim)", fr: "Hôpital (sim)" },
  nurse: { ar: "مستشفى (محاكاة)", en: "Hospital (sim)", fr: "Hôpital (sim)" },
  paramedic: { ar: "خدمة إسعاف (محاكاة)", en: "Ambulance service (sim)", fr: "Service ambulancier (sim)" },
  ambulance: { ar: "خدمة إسعاف (محاكاة)", en: "Ambulance service (sim)", fr: "Service ambulancier (sim)" },
  rescue: { ar: "فريق إنقاذ (محاكاة)", en: "Rescue team (sim)", fr: "Équipe de sauvetage (sim)" },
  firefighter: { ar: "دفاع مدني — إطفاء (محاكاة)", en: "Civil Defense — Fire (sim)", fr: "Protection civile — Feu (sim)" },
  civil_defense: { ar: "مديرية دفاع مدني (محاكاة)", en: "Civil Defense directorate (sim)", fr: "Direction protection civile (sim)" },
};

export const SEED_RESPONDERS: Responder[] = SEEDS.map(([ar, en, spec, gov, exp, ver, av, pts], i) => {
  const g = govById(gov);
  return {
    id: `r${i + 1}`,
    name: { ar, en, fr: en },
    specialization: spec,
    employer: EMPLOYER[spec],
    governorate: gov,
    lat: g.lat + jitter(i * 3 + 101, 0.06),
    lng: g.lng + jitter(i * 5 + 77, 0.06),
    experienceYears: exp,
    verification: ver,
    availability: av,
    points: pts,
    missions: Math.round(pts / 45),
    rating: ver === "verified" ? 4.2 + ((i * 7) % 8) / 10 : 0,
    trainingHours: 20 + ((i * 13) % 60),
    badges: pts > 1300 ? ["lifesaver", "trainer", "rapid"] : pts > 900 ? ["lifesaver", "rapid"] : pts > 500 ? ["rapid"] : [],
  };
});

/** Default responder account used by the demo responder role (verified paramedic in Amman). */
export const DEMO_RESPONDER_ID = "r3";

export const DEMO_CITIZEN = {
  name: { ar: "مواطن تجريبي", en: "Demo Citizen", fr: "Citoyen démo" },
  lat: 31.9632,
  lng: 35.9304,
  governorate: "amman",
};

export const SAMPLE_DESCRIPTIONS: { category: CategoryId; text: L3 }[] = [
  { category: "cardiac", text: { ar: "رجل في الستين سقط فجأة ويشكو من ألم شديد في الصدر ولا يستطيع التنفس جيداً", en: "A man in his sixties collapsed suddenly with severe chest pain and can't breathe well", fr: "Un homme d'une soixantaine d'années s'est effondré avec une douleur thoracique intense" } },
  { category: "traffic", text: { ar: "حادث تصادم بين سيارتين على الطريق، يوجد مصاب ينزف من رأسه", en: "Two-car collision on the road, one injured person bleeding from the head", fr: "Collision entre deux voitures, un blessé saigne de la tête" } },
  { category: "fire", text: { ar: "حريق في مطبخ شقة في الطابق الثالث ودخان كثيف", en: "Kitchen fire in a third-floor apartment with thick smoke", fr: "Feu de cuisine au troisième étage avec fumée épaisse" } },
  { category: "choking", text: { ar: "طفل يختنق بقطعة طعام ولا يستطيع الكلام", en: "A child is choking on food and cannot speak", fr: "Un enfant s'étouffe avec de la nourriture" } },
];
