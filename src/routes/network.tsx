import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Network, ShieldCheck, Landmark } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { GlassCard, PageHeader, SimLabel, useNum } from "@/components/demo/ui";
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from "@/components/ui/accordion";
import { useT } from "@/lib/i18n";
import {
  GOVERNORATES, SPECIALIZATIONS, govById, type Specialization,
} from "@/lib/demo/data";
import { useDemoStore } from "@/lib/demo/store";

export const Route = createFileRoute("/network")({
  head: () => ({
    meta: [
      { title: "National Responder Network | FIRST RESPONSE 911" },
      { name: "description", content: "الشبكة الوطنية الأردنية للمستجيبين الأوائل — simulated professional registry and proposed verification policies." },
      { property: "og:title", content: "Jordan National First Responder Network" },
      { property: "og:description", content: "Explore a simulated responder registry, verification pipeline, and proposed institutional integrations." },
    ],
  }),
  component: NetworkPage,
});

const field = "w-full rounded-xl border bg-surface px-3 py-2 text-sm text-foreground";
const verificationStyle = {
  verified: "bg-success/15 text-success",
  pending: "bg-warning/15 text-warning",
  unverified: "bg-emergency/15 text-emergency",
};

function NetworkPage() {
  return <PageShell><Registry /></PageShell>;
}

function Registry() {
  const t = useT();
  const num = useNum();
  const responders = useDemoStore((s) => s.responders);
  const [search, setSearch] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [governorate, setGovernorate] = useState("");
  const [verification, setVerification] = useState("");
  const specs = Object.keys(SPECIALIZATIONS) as Specialization[];
  const statuses = ["verified", "pending", "unverified"] as const;
  const statusLabel = {
    verified: t("موثّق", "Verified", "Vérifié"),
    pending: t("قيد المراجعة", "Pending", "En attente"),
    unverified: t("غير موثّق", "Unverified", "Non vérifié"),
  };
  const availability = {
    available: t("متاح", "Available", "Disponible"),
    off_duty: t("خارج الخدمة", "Off duty", "Hors service"),
    on_mission: t("في مهمة", "On mission", "En mission"),
  };
  const query = search.trim().toLocaleLowerCase();
  const filtered = responders.filter((r) =>
    (!query || [r.name.ar, r.name.en, r.name.fr ?? ""].some((name) => name.toLocaleLowerCase().includes(query))) &&
    (!specialization || r.specialization === specialization) &&
    (!governorate || r.governorate === governorate) &&
    (!verification || r.verification === verification),
  );
  const pipeline = [
    t("تقديم الهوية", "Submit ID", "Soumettre l’identité"),
    t("فحص الترخيص", "License check", "Contrôle de licence"),
    t("تأكيد جهة العمل", "Employer confirmation", "Confirmation employeur"),
    t("مراجعة الخلفية والمؤهلات", "Background & credential review", "Examen des antécédents et titres"),
    t("موثّق", "Verified", "Vérifié"),
  ];
  const institutions = [
    t("الدفاع المدني", "Civil Defense", "Protection civile"),
    t("وزارة الصحة", "Ministry of Health", "Ministère de la Santé"),
    t("المجالس الطبية والتمريضية الأردنية", "Jordan Medical & Nursing Councils", "Conseils médicaux et infirmiers jordaniens"),
    t("وزارة الاقتصاد الرقمي — هوية رقمية على نمط سند", "Ministry of Digital Economy — Sanad-style digital ID", "Ministère de l’Économie numérique — identité de type Sanad"),
  ];
  const policies = [
    [
      t("التوافر الطوعي", "Voluntary availability", "Disponibilité volontaire"),
      t("يحدد المستجيب نوافذ توافر اختيارية ويمكنه إيقافها؛ خارج الخدمة لا يعني متاحاً تلقائياً.", "Responders opt into availability windows and may pause them; off duty never means automatically available.", "Les intervenants choisissent leurs créneaux et peuvent les suspendre ; être hors service ne signifie pas être disponible."),
    ],
    [
      t("النشر المصرّح", "Authorized deployment", "Déploiement autorisé"),
      t("التكليف عبر مركز العمليات فقط وضمن نطاق الممارسة والمؤهلات الموثّقة.", "Deployment is authorized by operations only and remains within verified credentials and scope of practice.", "Le déploiement est autorisé par le centre, dans les limites des qualifications et du champ de pratique vérifiés."),
    ],
    [
      t("الحماية القانونية", "Legal protection", "Protection juridique"),
      t("حماية مقترحة على نمط السامري الصالح، رهن التشريع والمراجعة القانونية؛ لا توجد حصانة مضمونة.", "Good Samaritan-style protection is proposed, pending legislation and legal review; no immunity is guaranteed.", "Une protection de type bon samaritain est proposée, sous réserve de législation et d’examen juridique ; aucune immunité n’est garantie."),
    ],
    [
      t("التأمين", "Insurance", "Assurance"),
      t("تغطية مقترحة أثناء المهمات المصرّح بها، تتطلب اتفاقيات تأمين وموافقات رسمية.", "Coverage during authorized missions is proposed and requires insurance agreements and official approval.", "Une couverture des missions autorisées est proposée, sous réserve d’accords d’assurance et d’autorisation officielle."),
    ],
    [
      t("التزامات الاستجابة المعتمدة", "Approved response obligations", "Obligations de réponse approuvées"),
      t("تحدد الاتفاقيات المعتمدة التزامات المهمة المقبولة والتسليم الآمن؛ لا تفرض هذه المحاكاة واجباً قانونياً عاماً.", "Approved agreements would define obligations for accepted missions and safe handover; this prototype creates no general legal duty.", "Les accords approuvés définiraient les obligations des missions acceptées et la relève sécurisée ; ce prototype ne crée aucun devoir juridique général."),
    ],
  ];

  return (
    <div className="space-y-8 animate-float-up">
      <PageHeader
        eyebrow={t("أفراد مؤهلون • استجابة منسّقة", "Qualified people • Coordinated response", "Personnel qualifié • Réponse coordonnée")}
        title={t("الشبكة الوطنية الأردنية للمستجيبين الأوائل", "JORDAN NATIONAL FIRST RESPONDER NETWORK", "RÉSEAU NATIONAL JORDANIEN DES PREMIERS INTERVENANTS")}
        subtitle={t("سجل تجريبي للكوادر المهنية، وليس اتصالاً حكومياً أو اعتماداً رسمياً.", "A demonstration professional registry, not government connectivity or official accreditation.", "Un registre professionnel de démonstration, sans connexion gouvernementale ni accréditation officielle.")}
        actions={<SimLabel />}
      />

      <section aria-label={t("أعداد الفئات المهنية", "Professional category counts", "Effectifs par profession")} className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {specs.map((spec) => {
          const group = responders.filter((r) => r.specialization === spec);
          return (
            <GlassCard key={spec} className="p-4">
              <Network aria-hidden className="mb-3 size-5 text-medical" />
              <h2 className="text-sm">{t(SPECIALIZATIONS[spec])}</h2>
              <p className="my-2 text-3xl font-bold tabular-nums">{num(group.length)}</p>
              <div className="flex flex-wrap gap-2 text-xs">
                {statuses.map((status) => (
                  <span key={status} className={`rounded-md px-2 py-1 ${verificationStyle[status]}`}>
                    {statusLabel[status]}: {num(group.filter((r) => r.verification === status).length)}
                  </span>
                ))}
              </div>
            </GlassCard>
          );
        })}
      </section>

      <GlassCard className="p-4 md:p-6">
        <h2 className="mb-4 text-xl font-semibold">{t("سجل المستجيبين", "Responder registry", "Registre des intervenants")}</h2>
        <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="space-y-2 text-sm">
            <span>{t("البحث بالاسم", "Search by name", "Rechercher par nom")}</span>
            <input className={field} type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
          </label>
          <label className="space-y-2 text-sm">
            <span>{t("التخصص", "Specialization", "Spécialité")}</span>
            <select className={field} value={specialization} onChange={(e) => setSpecialization(e.target.value)}>
              <option value="">{t("كل التخصصات", "All specializations", "Toutes les spécialités")}</option>
              {specs.map((spec) => <option key={spec} value={spec}>{t(SPECIALIZATIONS[spec])}</option>)}
            </select>
          </label>
          <label className="space-y-2 text-sm">
            <span>{t("المحافظة", "Governorate", "Gouvernorat")}</span>
            <select className={field} value={governorate} onChange={(e) => setGovernorate(e.target.value)}>
              <option value="">{t("كل المحافظات", "All governorates", "Tous les gouvernorats")}</option>
              {GOVERNORATES.map((gov) => <option key={gov.id} value={gov.id}>{t(gov.name)}</option>)}
            </select>
          </label>
          <label className="space-y-2 text-sm">
            <span>{t("حالة التحقق", "Verification", "Vérification")}</span>
            <select className={field} value={verification} onChange={(e) => setVerification(e.target.value)}>
              <option value="">{t("كل الحالات", "All statuses", "Tous les statuts")}</option>
              {statuses.map((status) => <option key={status} value={status}>{statusLabel[status]}</option>)}
            </select>
          </label>
        </div>
        <p className="mb-3 text-sm text-muted-foreground" role="status">
          {t(`${num(filtered.length)} نتيجة`, `${num(filtered.length)} results`, `${num(filtered.length)} résultats`)}
        </p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-start text-sm">
            <caption className="sr-only">{t("سجل مهني ببيانات محاكاة", "Professional registry with simulated data", "Registre professionnel aux données simulées")}</caption>
            <thead className="bg-surface-2 text-muted-foreground">
              <tr>{[
                t("الاسم", "Name", "Nom"), t("التخصص", "Specialization", "Spécialité"),
                t("المحافظة", "Governorate", "Gouvernorat"), t("الخبرة", "Experience", "Expérience"),
                t("التحقق", "Verification", "Vérification"), t("التوافر", "Availability", "Disponibilité"),
              ].map((label) => <th key={label} scope="col" className="p-3 text-start">{label}</th>)}</tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id} className="border-b hover:bg-medical/5">
                  <th scope="row" className="p-3 text-start font-medium">{t(r.name)}</th>
                  <td className="p-3">{t(SPECIALIZATIONS[r.specialization])}</td>
                  <td className="p-3">{t(govById(r.governorate).name)}</td>
                  <td className="p-3">{t(`${num(r.experienceYears)} سنة`, `${num(r.experienceYears)} years`, `${num(r.experienceYears)} ans`)}</td>
                  <td className="p-3"><span className={`rounded-full px-2 py-1 text-xs ${verificationStyle[r.verification]}`}>{statusLabel[r.verification]}</span></td>
                  <td className="p-3">{availability[r.availability]}</td>
                </tr>
              ))}
              {!filtered.length && <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">{t("لا توجد نتائج مطابقة.", "No matching responders.", "Aucun intervenant correspondant.")}</td></tr>}
            </tbody>
          </table>
        </div>
      </GlassCard>

      <GlassCard className="p-5 md:p-6">
        <h2 className="mb-2 flex items-center gap-2 text-xl font-semibold"><ShieldCheck aria-hidden className="text-medical" />{t("مسار التحقق", "Verification pipeline", "Parcours de vérification")}</h2>
        <SimLabel>{t("تحقق بالمحاكاة", "Simulated verification", "Vérification simulée")}</SimLabel>
        <ol className="mt-5 grid gap-3 sm:grid-cols-5">
          {pipeline.map((step, index) => <li key={step} className="rounded-xl border bg-surface/70 p-4">
            <span className="mb-3 grid size-8 place-items-center rounded-full bg-medical/15 font-mono text-medical">{num(index + 1)}</span>
            <p className="text-sm">{step}</p>
          </li>)}
        </ol>
      </GlassCard>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">{t("التكامل الحكومي — قدرة مقترحة", "Government integration — proposed capability", "Intégration gouvernementale — capacité proposée")}</h2>
        <p className="text-sm text-muted-foreground">{t("لا توجد اتصالات حكومية فعلية. يتطلب أي ربط تفويضاً رسمياً واتفاقيات مؤسسية وتكاملاً تقنياً.", "There are no live government connections. Any integration requires official authorization, institutional agreements, and technical integration.", "Aucune connexion gouvernementale réelle. Tout raccordement exige une autorisation officielle, des accords institutionnels et une intégration technique.")}</p>
        <div className="grid gap-4 md:grid-cols-2">
          {institutions.map((name) => <GlassCard key={name} className="space-y-3 p-5">
            <Landmark aria-hidden className="size-6 text-medical" />
            <h3 className="font-semibold">{name}</h3>
            <p className="text-xs text-warning">{t("مقترح — يتطلب تفويضاً رسمياً واتفاقيات", "Proposed — requires official authorization & agreements", "Proposé — autorisation officielle et accords requis")}</p>
            <p className="text-sm text-muted-foreground">{t("غير متصل (نموذج أولي)", "Not connected (prototype)", "Non connecté (prototype)")}</p>
          </GlassCard>)}
        </div>
      </section>

      <GlassCard className="p-5 md:p-6">
        <h2 className="text-xl font-semibold">{t("سياسة المستجيبين خارج الخدمة", "Off-duty responder policy", "Politique des intervenants hors service")}</h2>
        <p className="my-4 rounded-xl border border-warning/30 bg-warning/10 p-4 text-sm text-warning">
          {t("لا يُعد أي موظف حكومي متاحاً تلقائياً، ولا يُلزم قانوناً بالاستجابة لكل حادث بموجب هذا النموذج.", "No government employee is automatically available or legally required to respond to every incident under this prototype.", "Aucun agent public n’est automatiquement disponible ni légalement tenu de répondre à chaque incident au titre de ce prototype.")}
        </p>
        <Accordion type="multiple">
          {policies.map(([title, body], index) => <AccordionItem key={index} value={`policy-${index}`}>
            <AccordionTrigger className="text-start">{title}</AccordionTrigger>
            <AccordionContent className="text-muted-foreground">{body}</AccordionContent>
          </AccordionItem>)}
        </Accordion>
      </GlassCard>
    </div>
  );
}
