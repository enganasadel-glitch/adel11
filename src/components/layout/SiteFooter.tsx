import { Link } from "@tanstack/react-router";
import { Logo } from "./Logo";
import { MORE_NAV, PRIMARY_NAV } from "./nav";
import { useT } from "@/lib/i18n";

export function SiteFooter() {
  const t = useT();
  return (
    <footer className="mt-24 border-t border-border bg-surface/40">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-4 py-12 md:grid-cols-[1.4fr_1fr_1fr] md:px-6">
        <div>
          <Logo />
          <p className="mt-4 max-w-md text-sm text-muted-foreground">
            {t(
              "FIRST RESPONSE 911 — نربط الناس والمهنيين وخدمات الطوارئ لإنقاذ الأرواح.",
              "FIRST RESPONSE 911 — Connecting People, Professionals and Emergency Services to Save Lives.",
              "FIRST RESPONSE 911 — Relier citoyens, professionnels et services d'urgence pour sauver des vies.",
            )}
          </p>
          <p className="mt-4 text-xs text-muted-foreground">
            {t(
              "منصة داعمة لمنظومة الطوارئ الرسمية في الأردن ولا تحل محلها. أي تكامل حكومي هو قدرة مقترحة تتطلب تفويضاً واتفاقيات رسمية.",
              "Supports — never replaces — Jordan's official emergency infrastructure. Any government integration is a proposed capability requiring official authorization and agreements.",
              "Soutient — sans remplacer — l'infrastructure officielle. Toute intégration gouvernementale nécessite une autorisation officielle.",
            )}
          </p>
        </div>
        <ul className="space-y-2 text-sm">
          {PRIMARY_NAV.map((n) => (
            <li key={n.to}><Link to={n.to} className="text-muted-foreground hover:text-foreground">{t(n.label)}</Link></li>
          ))}
        </ul>
        <ul className="space-y-2 text-sm">
          {MORE_NAV.map((n) => (
            <li key={n.to}><Link to={n.to} className="text-muted-foreground hover:text-foreground">{t(n.label)}</Link></li>
          ))}
        </ul>
      </div>
      <div className="border-t border-border py-4 text-center text-[11px] text-muted-foreground">
        © 2026 FIRST RESPONSE 911 · {t("نموذج أولي — بيانات محاكاة", "Prototype — simulated data", "Prototype — données simulées")}
      </div>
    </footer>
  );
}
