import { Link } from "@tanstack/react-router";
import { ChevronDown, Globe, Menu, Phone } from "lucide-react";
import { Logo } from "./Logo";
import { MORE_NAV, PRIMARY_NAV } from "./nav";
import { LANGS, useLangStore, useT } from "@/lib/i18n";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export function LanguageSwitcher({ className }: { className?: string }) {
  const lang = useLangStore((s) => s.lang);
  const setLang = useLangStore((s) => s.setLang);
  return (
    <div className={cn("flex items-center gap-0.5 rounded-full border border-border bg-surface/70 p-0.5", className)} role="group" aria-label="Language">
      <Globe className="mx-1.5 size-3.5 text-muted-foreground" aria-hidden />
      {LANGS.map((l) => (
        <button
          key={l.code}
          onClick={() => setLang(l.code)}
          aria-pressed={lang === l.code}
          title={l.label}
          className={cn(
            "rounded-full px-2.5 py-1 text-xs font-semibold transition-colors",
            lang === l.code ? "bg-medical text-medical-foreground" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {l.short}
        </button>
      ))}
    </div>
  );
}

export function AppHeader() {
  const t = useT();
  const linkCls = "rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground";
  const activeCls = "!text-foreground bg-accent";
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/75 backdrop-blur-xl">
      <div className="bg-warning/10 px-4 py-1 text-center text-[11px] text-warning">
        {t(
          "نموذج أولي للعرض — جميع البيانات محاكاة ولا يوجد اتصال فعلي بالدفاع المدني أو المستشفيات أو الأنظمة الحكومية. في الطوارئ الحقيقية اتصل بـ 911.",
          "Prototype for demonstration — all data is simulated; no live connection to Civil Defense, hospitals or government systems. In a real emergency call 911.",
          "Prototype de démonstration — données simulées, aucune connexion réelle aux services officiels. En cas d'urgence réelle, appelez le 911.",
        )}
      </div>
      <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-3 px-4 md:px-6">
        <Link to="/" aria-label="FIRST RESPONSE 911">
          <Logo />
        </Link>
        <nav className="ms-6 hidden items-center gap-1 lg:flex" aria-label={t("التنقل الرئيسي", "Main navigation", "Navigation principale")}>
          {PRIMARY_NAV.map((n) => (
            <Link key={n.to} to={n.to} className={linkCls} activeProps={{ className: activeCls }}>
              {t(n.label)}
            </Link>
          ))}
          <DropdownMenu>
            <DropdownMenuTrigger className={cn(linkCls, "inline-flex items-center gap-1")}>
              {t("المزيد", "More", "Plus")} <ChevronDown className="size-3.5" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="min-w-52">
              {MORE_NAV.map((n) => (
                <DropdownMenuItem key={n.to} asChild>
                  <Link to={n.to}>{t(n.label)}</Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </nav>
        <div className="ms-auto flex items-center gap-2">
          <LanguageSwitcher className="hidden sm:flex" />
          <a href="tel:911" className="hidden items-center gap-1.5 rounded-full bg-gradient-emergency px-3.5 py-2 text-xs font-bold text-emergency-foreground shadow-emergency md:inline-flex">
            <Phone className="size-3.5" /> 911
          </a>
          <Sheet>
            <SheetTrigger className="grid size-10 place-items-center rounded-lg border border-border lg:hidden" aria-label={t("القائمة", "Menu", "Menu")}>
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent side="right" className="w-80 border-border bg-background">
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <div className="mt-6 flex flex-col gap-1">
                <LanguageSwitcher className="mb-4 self-start" />
                {[...PRIMARY_NAV, ...MORE_NAV].map((n) => (
                  <Link key={n.to} to={n.to} className={linkCls} activeProps={{ className: activeCls }}>
                    {t(n.label)}
                  </Link>
                ))}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
