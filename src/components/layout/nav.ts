import type { L3 } from "@/lib/i18n";

export interface NavItem {
  to:
    | "/"
    | "/demo"
    | "/citizen"
    | "/responder"
    | "/operations"
    | "/map"
    | "/ai"
    | "/network"
    | "/rewards"
    | "/analytics"
    | "/security"
    | "/register";
  label: L3;
}

export const PRIMARY_NAV: NavItem[] = [
  { to: "/demo", label: { ar: "العرض التفاعلي", en: "Live Demo", fr: "Démo" } },
  { to: "/operations", label: { ar: "مركز العمليات", en: "Operations", fr: "Opérations" } },
  { to: "/map", label: { ar: "الخريطة", en: "Map", fr: "Carte" } },
  { to: "/ai", label: { ar: "الذكاء الاصطناعي", en: "AI", fr: "IA" } },
  { to: "/network", label: { ar: "الشبكة الوطنية", en: "Network", fr: "Réseau" } },
];

export const MORE_NAV: NavItem[] = [
  { to: "/citizen", label: { ar: "تطبيق المواطن", en: "Citizen app", fr: "App citoyen" } },
  { to: "/responder", label: { ar: "تطبيق المستجيب", en: "Responder app", fr: "App intervenant" } },
  { to: "/rewards", label: { ar: "المكافآت والتقدير", en: "Rewards", fr: "Récompenses" } },
  { to: "/analytics", label: { ar: "التحليلات والأثر", en: "Analytics", fr: "Analytique" } },
  { to: "/security", label: { ar: "الخصوصية والأمن", en: "Privacy & Security", fr: "Sécurité" } },
  { to: "/register", label: { ar: "التسجيل والدخول", en: "Register / Login", fr: "Inscription" } },
];
