import { createFileRoute } from "@tanstack/react-router";
import { ArrowDown, Fingerprint, LockKeyhole, ShieldCheck } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { GlassCard, PageHeader, SimLabel } from "@/components/demo/ui";
import { useT } from "@/lib/i18n";

export const Route = createFileRoute("/security")({
  head: () => ({
    meta: [
      { title: "Privacy & Security Architecture | FIRST RESPONSE 911" },
      { name: "description", content: "الخصوصية والأمن — proposed encryption, least-privilege access, auditability, and data protection architecture." },
      { property: "og:title", content: "FIRST RESPONSE 911 — Privacy & Security" },
      { property: "og:description", content: "Explore the proposed security architecture and privacy controls of this emergency-response prototype." },
    ],
  }),
  component: SecurityPage,
});

function SecurityPage() {
  return <PageShell><SecurityArchitecture /></PageShell>;
}

function SecurityArchitecture() {
  const t = useT();
  const cards = [
    {
      icon: LockKeyhole,
      title: t("تشفير المعلومات الشخصية", "Encrypted personal information", "Chiffrement des données personnelles"),
      body: t("تصميم مستهدف: AES-256 للبيانات المخزنة وTLS 1.3 أثناء النقل، مع إدارة مفاتيح مركزية وتدويرها. هذه ضوابط مقترحة وليست ضمانات منفّذة في النموذج.", "Target design: AES-256 at rest and TLS 1.3 in transit, with centralized key management and rotation. These are proposed controls, not implemented prototype guarantees.", "Architecture cible : AES-256 au repos et TLS 1.3 en transit, avec gestion centralisée et rotation des clés. Contrôles proposés, non garantis par ce prototype."),
    },
    {
      icon: Fingerprint,
      title: t("مصادقة آمنة", "Secure authentication", "Authentification sécurisée"),
      body: t("مصادقة متعددة العوامل للجلسات الحساسة، انتهاء جلسات وإلغاء صلاحيات. الهوية الرقمية الوطنية مقترحة وتتطلب تفويضاً رسمياً واتفاقيات وتكاملاً تقنياً.", "MFA for sensitive sessions, session expiry, and access revocation. National digital ID is proposed and requires official authorization, agreements, and technical integration.", "MFA pour les sessions sensibles, expiration des sessions et révocation des accès. Identité numérique nationale proposée, sous réserve d’autorisation officielle, d’accords et d’intégration technique."),
    },
    {
      icon: ShieldCheck,
      title: t("مؤهلات مهنية موثّقة", "Verified professional credentials", "Qualifications professionnelles vérifiées"),
      body: t("مراجعة الهوية والترخيص وجهة العمل ونطاق الممارسة، وإعادة التحقق عند انتهاء الصلاحية. جميع عمليات التحقق الحالية محاكاة.", "Identity, license, employer, and scope-of-practice review, with re-verification on expiry. All current verification is simulated.", "Contrôle de l’identité, de la licence, de l’employeur et du champ de pratique, renouvelé à expiration. Les vérifications actuelles sont simulées."),
    },
    {
      icon: LockKeyhole,
      title: t("حماية بيانات الموقع", "Protected location data", "Protection de la géolocalisation"),
      body: t("مقترح: مشاركة الموقع مع الأطراف المكلّفة فقط أثناء الحادث النشط، وانتهاء الوصول تلقائياً عند إغلاقه؛ لا تتبع مستمر خارج التوافر الموافق عليه.", "Proposed: location is shared only with assigned parties during an active incident, with automatic access expiry at closure; no continuous tracking outside consented availability.", "Proposé : localisation partagée uniquement avec les acteurs affectés pendant l’incident actif, avec expiration automatique à la clôture ; aucun suivi continu hors disponibilité consentie."),
    },
    {
      icon: ShieldCheck,
      title: t("تكامل حكومي آمن — مقترح", "Secure government integration — proposed", "Intégration gouvernementale sécurisée — proposée"),
      body: t("بوابة API ومصادقة mTLS بين الأنظمة، تحديد معدلات الطلبات وتدقيق الصلاحيات. غير متصل في النموذج؛ يلزم تفويض رسمي واتفاقيات مؤسسية وتكامل تقني.", "API gateway, system-to-system mTLS, rate limits, and authorization auditing. Not connected in this prototype; official authorization, institutional agreements, and technical integration are required.", "Passerelle API, mTLS intersystèmes, limitation des requêtes et audit des autorisations. Non connecté ; autorisation officielle, accords institutionnels et intégration technique requis."),
    },
    {
      icon: Fingerprint,
      title: t("إدارة الموافقة والتوافر", "Consent & availability management", "Gestion du consentement et de la disponibilité"),
      body: t("موافقات واضحة ومحددة الغرض ونوافذ توافر اختيارية قابلة للإيقاف، مع سجل لتغييرات الموافقة. لا يُعد الموظف الحكومي متاحاً تلقائياً.", "Clear, purpose-specific consent and voluntary availability windows that can be paused, with a consent-change record. Government employees are not automatically available.", "Consentement explicite par finalité et créneaux volontaires pouvant être suspendus, avec historique des changements. Les agents publics ne sont pas automatiquement disponibles."),
    },
    {
      icon: LockKeyhole,
      title: t("الحد الأدنى من المعلومات الطبية", "Limited sensitive medical access", "Accès médical sensible limité"),
      body: t("تصميم قائم على الحاجة إلى المعرفة: ملاحظات طبية ضرورية للمهمة فقط، إخفاء الحقول غير اللازمة، وتسجيل كل وصول استثنائي مع سببه.", "Need-to-know design: only mission-essential medical notes, masking unnecessary fields, and logging every exceptional access with its justification.", "Accès selon le besoin d’en connaître : seules les notes essentielles à la mission, masquage des champs inutiles et journalisation motivée de tout accès exceptionnel."),
    },
  ];
  const permissions = [
    t("موقع الحادث", "Incident location", "Lieu de l’incident"),
    t("الملاحظات الطبية", "Medical notes", "Notes médicales"),
    t("تكليف الوحدات", "Assign units", "Affecter des unités"),
    t("تصدير التقارير", "Export reports", "Exporter les rapports"),
  ];
  const own = t("حادثه فقط", "Own incident only", "Son incident uniquement");
  const assigned = t("المهمة المكلّفة فقط", "Assigned mission only", "Mission affectée uniquement");
  const necessary = t("حسب الحاجة للمهمة", "Mission need-to-know", "Besoin lié à la mission");
  const no = t("غير مسموح", "Not permitted", "Non autorisé");
  const authorized = t("ضمن الصلاحية", "Within authorization", "Selon autorisation");
  const redacted = t("منقّحة وبموافقة", "Redacted, with approval", "Expurgés, sur approbation");
  const matrix = [
    { role: t("مواطن", "Citizen", "Citoyen"), values: [own, no, no, no] },
    { role: t("زائر", "Visitor", "Visiteur"), values: [own, no, no, no] },
    { role: t("مستجيب", "Responder", "Intervenant"), values: [assigned, necessary, no, no] },
    { role: t("مرسل العمليات", "Ops dispatcher", "Régulateur opérationnel"), values: [authorized, necessary, authorized, no] },
    { role: t("مشرف", "Supervisor", "Superviseur"), values: [authorized, necessary, authorized, redacted] },
    { role: t("مدقق", "Auditor", "Auditeur"), values: [no, no, no, redacted] },
  ];
  const services = [
    t("إدارة المستخدمين", "User management", "Gestion des utilisateurs"),
    t("التحقق من المستجيبين", "Responder verification", "Vérification des intervenants"),
    t("بلاغات الطوارئ", "Emergency reporting", "Signalement d’urgence"),
    t("الإرسال", "Dispatch", "Régulation"),
    t("تحديد الموقع", "Geolocation", "Géolocalisation"),
    t("تقييم الذكاء الاصطناعي", "AI assessment", "Évaluation IA"),
    t("المكافآت", "Rewards", "Récompenses"),
    t("التحليلات", "Analytics", "Analyses"),
  ];
  const logs = [
    { time: "09:42:18", body: t("مرسل عمليات اطّلع على موقع حادث مكلّف به.", "Dispatcher viewed an assigned incident location.", "Un régulateur a consulté le lieu d’un incident affecté.") },
    { time: "09:43:06", body: t("مستجيب موثّق اطّلع على ملاحظات طبية لازمة للمهمة.", "Verified responder accessed mission-essential medical notes.", "Un intervenant vérifié a consulté les notes médicales nécessaires.") },
    { time: "09:51:30", body: t("إغلاق حادث وانتهاء صلاحية الوصول إلى الموقع.", "Incident closed; location access expired.", "Incident clôturé ; accès à la localisation expiré.") },
    { time: "10:05:12", body: t("مشرف وافق على تصدير تقرير منقّح.", "Supervisor approved a redacted report export.", "Un superviseur a approuvé l’export d’un rapport expurgé.") },
  ];
  const retention = [
    [
      t("مشاركة الموقع المباشر", "Live location sharing", "Partage de localisation en direct"),
      t("تنتهي عند إغلاق الحادث", "Expires at incident closure", "Expire à la clôture de l’incident"),
      t("إلغاء الوصول؛ حفظ الحد الأدنى لسجل الحادث فقط", "Revoke access; retain only minimum incident record", "Révoquer l’accès ; conserver le minimum du dossier"),
    ],
    [
      t("ملاحظات الحادث الطبية", "Incident medical notes", "Notes médicales d’incident"),
      t("12 شهراً — مقترح", "12 months — proposed", "12 mois — proposé"),
      t("حذف آمن أو إخفاء هوية بعد مراجعة الالتزامات", "Secure deletion or anonymization after obligations review", "Suppression sécurisée ou anonymisation après examen des obligations"),
    ],
    [
      t("وثائق المؤهلات", "Credential documents", "Documents de qualification"),
      t("مدة الحساب + 90 يوماً — مقترح", "Account lifetime + 90 days — proposed", "Durée du compte + 90 jours — proposé"),
      t("حذف آمن مع مراعاة أي حفظ قانوني", "Secure deletion subject to legal holds", "Suppression sécurisée sous réserve de conservation légale"),
    ],
    [
      t("سجلات التدقيق", "Audit logs", "Journaux d’audit"),
      t("24 شهراً — مقترح", "24 months — proposed", "24 mois — proposé"),
      t("تخزين مقاوم للعبث ثم حذف مضبوط", "Tamper-resistant storage, then controlled deletion", "Stockage résistant à l’altération, puis suppression contrôlée"),
    ],
  ];

  return (
    <div className="space-y-8 animate-float-up">
      <PageHeader
        eyebrow={t("الثقة بالتصميم", "Trust by design", "La confiance dès la conception")}
        title={t("معمارية الخصوصية والأمن", "Privacy & Security Architecture", "Architecture de confidentialité et de sécurité")}
        subtitle={t("معمارية مستهدفة وليست شهادة أمنية أو إثبات امتثال. يخزن هذا النموذج حالة المحاكاة محلياً؛ لا تُدخل بيانات شخصية أو طبية حقيقية.", "A target architecture, not security certification or proof of compliance. This prototype stores demo state locally; do not enter real personal or medical data.", "Architecture cible, sans certification de sécurité ni preuve de conformité. Le prototype stocke l’état de démonstration localement ; ne saisissez aucune donnée personnelle ou médicale réelle.")}
        actions={<SimLabel />}
      />

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" aria-label={t("ضوابط الأمن المقترحة", "Proposed security controls", "Contrôles de sécurité proposés")}>
        {cards.map(({ icon: Icon, title, body }) => <GlassCard key={title} className="p-5">
          <span className="mb-4 grid size-11 place-items-center rounded-xl bg-medical/15 text-medical"><Icon aria-hidden className="size-6" /></span>
          <h2 className="font-semibold">{title}</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{body}</p>
        </GlassCard>)}
      </section>

      <GlassCard className="p-5 md:p-6">
        <h2 className="text-xl font-semibold">{t("التحكم بالوصول حسب الدور", "Role-based access control", "Contrôle d’accès par rôle")}</h2>
        <p className="my-3 text-sm text-muted-foreground">{t("مصفوفة مقترحة بمبدأ أقل صلاحية. كل وصول مشروط بالهوية والسياق والتكليف؛ التدقيق لا يمنح وصولاً طبياً عاماً.", "Proposed least-privilege matrix. Every access depends on identity, context, and assignment; auditing does not grant general medical access.", "Matrice proposée de moindre privilège. Tout accès dépend de l’identité, du contexte et de l’affectation ; l’audit ne donne aucun accès médical général.")}</p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-start text-sm">
            <caption className="sr-only">{t("مصفوفة الصلاحيات المقترحة", "Proposed permission matrix", "Matrice des autorisations proposées")}</caption>
            <thead className="bg-surface-2 text-muted-foreground"><tr>
              <th scope="col" className="p-3 text-start">{t("الدور", "Role", "Rôle")}</th>
              {permissions.map((permission) => <th key={permission} scope="col" className="p-3 text-start">{permission}</th>)}
            </tr></thead>
            <tbody>{matrix.map((row) => <tr key={row.role} className="border-b">
              <th scope="row" className="p-3 text-start font-medium">{row.role}</th>
              {row.values.map((value, index) => <td key={index} className={`p-3 ${value === no ? "text-muted-foreground" : "text-medical"}`}>{value}</td>)}
            </tr>)}</tbody>
          </table>
        </div>
      </GlassCard>

      <GlassCard className="p-5 md:p-6">
        <h2 className="mb-2 text-xl font-semibold">{t("المعمارية متعددة الطبقات", "Layered architecture", "Architecture en couches")}</h2>
        <p className="mb-5 text-sm text-muted-foreground">{t("تصميم مقترح؛ ليست خدمات إنتاجية متصلة.", "Proposed design; these are not connected production services.", "Conception proposée ; il ne s’agit pas de services de production connectés.")}</p>
        <div className="space-y-3 text-center">
          <div className="rounded-xl border border-medical/30 bg-medical/10 p-4 font-semibold">{t("تطبيقات العميل — مواطن، زائر، مستجيب، عمليات", "Client apps — citizen, visitor, responder, operations", "Applications clientes — citoyen, visiteur, intervenant, opérations")}</div>
          <ArrowDown aria-hidden className="mx-auto size-5 text-muted-foreground" />
          <div className="rounded-xl border bg-surface-2 p-4 font-semibold">{t("بوابة API — مصادقة، تفويض، تحديد الطلبات", "API gateway — authentication, authorization, rate limiting", "Passerelle API — authentification, autorisation, limitation")}</div>
          <ArrowDown aria-hidden className="mx-auto size-5 text-muted-foreground" />
          <section className="rounded-xl border bg-surface/60 p-4">
            <h3 className="mb-3 text-sm text-muted-foreground">{t("طبقة الخدمات", "Services layer", "Couche de services")}</h3>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">{services.map((service) => <div key={service} className="rounded-lg border bg-medical/10 p-3 text-sm">{service}</div>)}</div>
          </section>
          <ArrowDown aria-hidden className="mx-auto size-5 text-muted-foreground" />
          <div className="rounded-xl border border-success/30 bg-success/10 p-4">
            <h3 className="font-semibold">{t("طبقة البيانات", "Data layer", "Couche de données")}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{t("سجلات مشفّرة • مخزن مؤهلات • سجل تدقيق مقاوم للعبث • إدارة مفاتيح", "Encrypted records • Credential store • Tamper-resistant audit log • Key management", "Dossiers chiffrés • Stockage des qualifications • Journal d’audit résistant à l’altération • Gestion des clés")}</p>
          </div>
        </div>
      </GlassCard>

      <GlassCard className="p-5 md:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">{t("سجلات تدقيق الحوادث", "Incident audit logs", "Journaux d’audit des incidents")}</h2>
          <SimLabel />
        </div>
        <p className="mb-4 text-xs text-muted-foreground">{t("أمثلة ثابتة وليست سجلاً حقيقياً للنشاط.", "Static examples, not an actual activity record.", "Exemples statiques, non un journal réel d’activité.")}</p>
        <ol className="space-y-3">{logs.map((log) => <li key={log.time} className="flex flex-col gap-2 rounded-xl border bg-surface p-4 sm:flex-row sm:items-start">
          <time dateTime={`2026-01-15T${log.time}+03:00`} dir="ltr" className="shrink-0 font-mono text-xs text-medical">{log.time}</time>
          <p className="text-sm">{log.body}</p>
        </li>)}</ol>
      </GlassCard>

      <GlassCard className="p-5 md:p-6">
        <h2 className="text-xl font-semibold">{t("سياسات الاحتفاظ والحذف", "Retention & deletion policies", "Politiques de conservation et de suppression")}</h2>
        <p className="my-3 text-sm text-warning">{t("كل المدد مقترحة وتخضع للمراجعة القانونية ومتطلبات السجلات الطبية والحفظ القضائي. النسخ الاحتياطية تُحذف وفق دورة معتمدة، لا فورياً بالضرورة.", "All periods are proposed, subject to legal review, medical-record requirements, and legal holds. Backups expire on an approved cycle, not necessarily immediately.", "Toutes les durées sont proposées, sous réserve d’examen juridique, des obligations médicales et de conservation légale. Les sauvegardes expirent selon un cycle approuvé, pas nécessairement immédiatement.")}</p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[660px] text-start text-sm">
            <caption className="sr-only">{t("مدد الاحتفاظ المقترحة وإجراءات الحذف", "Proposed retention periods and deletion actions", "Durées de conservation et suppressions proposées")}</caption>
            <thead className="bg-surface-2 text-muted-foreground"><tr>
              {[t("نوع البيانات", "Data type", "Type de données"), t("الاحتفاظ — مقترح", "Retention — proposed", "Conservation — proposée"), t("الإجراء", "Action", "Action")].map((label) => <th key={label} scope="col" className="p-3 text-start">{label}</th>)}
            </tr></thead>
            <tbody>{retention.map(([name, period, action]) => <tr key={name} className="border-b">
              <th scope="row" className="p-3 text-start font-medium">{name}</th>
              <td className="p-3">{period}</td><td className="p-3 text-muted-foreground">{action}</td>
            </tr>)}</tbody>
          </table>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">{t("يُقترح مسار لطلبات الوصول والتصحيح والحذف، مع التحقق من الهوية وتوثيق القرار والاستثناءات القانونية.", "A request process is proposed for access, correction, and deletion, with identity verification and documented decisions and legal exceptions.", "Un processus de demande d’accès, de rectification et de suppression est proposé, avec vérification d’identité et décisions et exceptions légales documentées.")}</p>
      </GlassCard>

      <aside className="rounded-2xl border border-warning/30 bg-warning/10 p-5">
        <h2 className="mb-2 font-semibold text-warning">{t("الامتثال — رهن المراجعة القانونية", "Compliance — subject to legal review", "Conformité — sous réserve d’examen juridique")}</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">{t("صُممت المعمارية لاستهداف التوافق مع قانون حماية البيانات الشخصية الأردني (2023) والأنظمة المنطبقة للأمن السيبراني والطب وخدمات الطوارئ. يلزم تقييم قانوني وأمني مستقل وتحديد مسؤوليات الجهات قبل أي تشغيل فعلي؛ لا يمثل النموذج شهادة امتثال.", "The architecture is designed to align with the applicable Jordanian Personal Data Protection Law (2023), cybersecurity, medical, and emergency-service regulations. Independent legal and security review and defined institutional responsibilities are required before deployment; this prototype is not a compliance certification.", "L’architecture vise l’alignement avec la loi jordanienne sur la protection des données personnelles (2023) et les règles applicables de cybersécurité, de médecine et de services d’urgence. Un examen juridique et sécuritaire indépendant et des responsabilités institutionnelles définies sont requis avant déploiement ; ce prototype ne constitue pas une certification de conformité.")}</p>
      </aside>
    </div>
  );
}
