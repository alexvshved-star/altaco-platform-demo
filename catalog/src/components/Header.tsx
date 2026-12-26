"use client";
// Шапка за макетами FINAL; на телефоні — як на aquamarine-fairy (бургер + «Заявка»). Перемикач UK/EN (Р-36).
import Link from "next/link";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Wordmark } from "./Brand";
import { useCart } from "./useCart";
import { useMenu } from "./useMenu";
import { localeOf, localePath, switchPath } from "@/i18n";
import { categoryBySlug } from "@/lib/categories";
import { useLocale } from "@/i18n/useLocale";
import { currentCatalogReturn, rememberCatalogReturn } from "./CatalogBackLink";

export type NavKey = "catalog" | "about" | "request" | undefined;

export default function Header() {
  const full = usePathname() ?? "/";
  const { locale, t } = useLocale();
  const p = localeOf(full) === "en" ? full.replace(/^\/en(?=\/|$)/, "") || "/" : full;
  const L = (path: string) => localePath(locale, path);
  const current: NavKey = p.startsWith("/pro-nas") ? "about" : p.startsWith("/zayavka") ? "request" : p.startsWith("/katalog") ? "catalog" : undefined;
  const { open, setOpen, toggle, headerProps, menuStyle } = useMenu();
  useEffect(() => { setOpen(false); }, [full, setOpen]);
  const n = useCart()?.length ?? 0;
  const u = t.ui;
  const router = useRouter();
  // У каталозі фільтри живуть в адресі (?line=…); значення однакові для обох мов,
  // тож при зміні мови переносимо їх разом зі шляхом (Р-39).
  const keepQuery = (href: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    // На картці матеріалу: передаємо повернення до відфільтрованого списку сторінці іншою мовою (Р-40).
    const card = p.match(/^\/katalog\/([a-z0-9-]+)\/?$/);
    const category = card && categoryBySlug(card[1]); // сторінка категорії — той самий каталог (Р-80)
    if (card && !category) {
      const back = currentCatalogReturn();
      if (back) rememberCatalogReturn(card[1], back);
      return;
    }
    if (current !== "catalog" || !(category || /^\/katalog\/?$/.test(p)) || !window.location.search) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    router.push(`${href}${window.location.search}`);
  };
  const cur = (k: NavKey) => (current === k ? ("page" as const) : undefined);
  const lang = (cls?: string) => (
    <span className={cls} role="group" aria-label={u.langSwitch}>
      <Link href={switchPath(full, "uk")} onClick={keepQuery(switchPath(full, "uk"))} hrefLang="uk" lang="uk" className={locale === "uk" ? "lang-on" : "lang"} aria-current={locale === "uk" ? "true" : undefined}>{u.langUk}</Link>
      <Link href={switchPath(full, "en")} onClick={keepQuery(switchPath(full, "en"))} hrefLang="en" lang="en" className={locale === "en" ? "lang-on" : "lang"} aria-current={locale === "en" ? "true" : undefined}>{u.langEn}</Link>
    </span>
  );
  return (
    <header className="site-header" {...headerProps}>
      <div className="bar">
        <Link href={L("/")} className="home" aria-label={t.site.name}><Wordmark width={110} /></Link>
        <nav className="nav-desk" aria-label={u.menu}>
          <Link href={L("/#collaboration")}>{u.navCollab}</Link>
          <Link href={L("/muzstone/")}>Muz Stone</Link>
          <Link href={L("/pro-nas/")} aria-current={cur("about")}>{u.navAbout}</Link>
          <Link href={L("/katalog/")} aria-current={cur("catalog")}>{u.navCatalog}</Link>
          <Link href={L("/#design")}>{u.navDesign}</Link>
          <a href="#contacts">{u.navContacts}</a>
          <Link href={L("/zayavka/")} aria-current={cur("request")}>{u.navRequest} · <span data-cart-count>{n}</span></Link>
          {lang("langs")}
        </nav>
        <div className="nav-mob">
          <Link className="cart-link" href={L("/zayavka/")}>{u.navRequest}<span className={`badge${n > 0 ? " on" : ""}`}><span>{n}</span></span></Link>
          <button type="button" className="burger" aria-expanded={open} aria-controls="menu-mob" aria-label={u.menu} onClick={toggle}>
            {open ? (
              <svg aria-hidden viewBox="0 0 24 24" width="24" height="24"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="#AD8B4F" strokeWidth="1.4" /></svg>
            ) : (
              <svg aria-hidden viewBox="0 0 24 24" width="24" height="24"><path d="M3 7h18M3 12h18M3 17h18" fill="none" stroke="#AD8B4F" strokeWidth="1.2" /></svg>
            )}
          </button>
        </div>
      </div>
      <nav id="menu-mob" className="menu-mob" aria-label={u.menu} style={menuStyle} hidden={!open} onClick={() => setOpen(false)}>
        <Link href={L("/katalog/")} aria-current={cur("catalog")}>{u.navCatalog}</Link>
        <Link href={L("/pro-nas/")} aria-current={cur("about")}>{u.navAbout}</Link>
        <Link href={L("/#design")}>{u.navDesign}</Link>
        <Link href={L("/muzstone/")}>{u.menuMuzstone}</Link>
        <Link className="sub" href={L("/muzstone/#services")}>{u.menuServices}</Link>
        <Link className="sub" href={L("/muzstone/vydy-kamenyu/")}>{u.menuStones}</Link>
        <Link className="sub" href={L("/muzstone/vyrobnytstvo/")}>{u.menuProduction}</Link>
        <Link href={L("/#collaboration")}>{u.navCollab}</Link>
        <a href="#contacts" onClick={() => setOpen(false)}>{u.navContacts}</a>
        {lang("langs-mob")}
      </nav>
    </header>
  );
}
