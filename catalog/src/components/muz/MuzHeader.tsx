"use client";
// Шапка Muz Stone за макетами (темна смуга, знак ліворуч, меню, uk/en). На телефоні — бургер.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { withBase } from "@/lib/base";
import { getMuz } from "@/i18n/muz";
import { localeOf, localePath, switchPath } from "@/i18n";
import { useLocale } from "@/i18n/useLocale";
import { useMenu } from "../useMenu";

export default function MuzHeader() {
  const full = usePathname() ?? "/";
  const { locale } = useLocale();
  const muz = getMuz(locale);
  const c = muz.contacts;
  const p = localeOf(full) === "en" ? full.replace(/^\/en(?=\/|$)/, "") || "/" : full;
  const { open, setOpen, toggle, headerProps, menuStyle } = useMenu();
  // «Види каменю» немає в меню (Р-82), тож там жоден пункт не поточний.
  const active = p.startsWith("/muzstone/vydy-kamenyu") ? "stones" : p.startsWith("/muzstone/vyrobnytstvo") ? "production" : "home";
  const links = muz.nav.map((n) => {
    const props = { onClick: () => setOpen(false), "aria-current": n.key === active ? ("page" as const) : undefined };
    return n.href.startsWith("#") ? <a key={n.key} href={n.href} {...props}>{n.label}</a> : <Link key={n.key} href={localePath(locale, n.href)} {...props}>{n.label}</Link>;
  });
  return (
    <header className="mz-header" {...headerProps}>
      <div className="mz-bar">
        <Link href={localePath(locale, "/muzstone/")} className="mz-home" aria-label={c.homeAria}><img src={withBase("/muz/mark.png")} alt="" width={64} height={26} /></Link>
        <nav className="mz-nav" aria-label={c.menuAria}>{links}<Link className="mz-back" href={localePath(locale, "/")}>ALTACO</Link></nav>
        <span className="mz-lang" role="group" aria-label={c.langSwitch}>
          <Link href={switchPath(full, "uk")} hrefLang="uk" lang="uk" aria-current={locale === "uk" ? "true" : undefined}>uk</Link>
          <Link href={switchPath(full, "en")} hrefLang="en" lang="en" aria-current={locale === "en" ? "true" : undefined}>en</Link>
        </span>
        <button type="button" className="mz-burger" aria-expanded={open} aria-controls="mz-menu" aria-label={c.menu} onClick={toggle}>
          {open ? <svg aria-hidden viewBox="0 0 24 24" width="24" height="24"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="#fff" strokeWidth="1.4" /></svg>
                : <svg aria-hidden viewBox="0 0 24 24" width="24" height="24"><path d="M3 7h18M3 12h18M3 17h18" fill="none" stroke="#fff" strokeWidth="1.3" /></svg>}
        </button>
      </div>
      <nav id="mz-menu" className="mz-menu" onClick={() => setOpen(false)} aria-label={c.menuAria} style={menuStyle} hidden={!open}>
        {links}
        <span className="mz-menu-lang">
          <Link href={switchPath(full, "uk")} hrefLang="uk" lang="uk" aria-current={locale === "uk" ? "true" : undefined}>uk</Link>
          <Link href={switchPath(full, "en")} hrefLang="en" lang="en" aria-current={locale === "en" ? "true" : undefined}>en</Link>
        </span>
        <Link href={localePath(locale, "/")} onClick={() => setOpen(false)} className="mz-back">ALTACO</Link>
      </nav>
    </header>
  );
}
