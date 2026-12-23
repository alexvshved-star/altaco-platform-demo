"use client";
// Шапка за макетами FINAL; на телефоні — як на aquamarine-fairy (бургер + «Заявка»).
import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { Wordmark } from "./Brand";
import { useCart } from "./useCart";
import { t } from "@/i18n/uk";

export type NavKey = "catalog" | "about" | "request" | undefined;

export default function Header() {
  const p = usePathname() ?? "/";
  const current: NavKey = p.startsWith("/pro-nas") ? "about" : p.startsWith("/zayavka") ? "request" : p === "/" || p.startsWith("/katalog") ? "catalog" : undefined;
  const [open, setOpen] = useState(false);
  const n = useCart()?.length ?? 0;
  const u = t.ui;
  const cur = (k: NavKey) => (current === k ? ("page" as const) : undefined);
  return (
    <header className="site-header">
      <div className="bar">
        <Link href="/" className="home" aria-label={u.homeAria}><Wordmark width={110} /></Link>
        <nav className="nav-desk" aria-label="Головне меню">
          <span>{u.navCollab}</span>
          <Link href="/pro-nas/" aria-current={cur("about")}>{u.navAbout}</Link>
          <Link href="/" aria-current={cur("catalog")}>{u.navCatalog}</Link>
          <span>{u.navDesign}</span>
          <span>{u.navReviews}</span>
          <a href="#contacts">{u.navContacts}</a>
          <Link href="/zayavka/" aria-current={cur("request")}>{u.navRequest} · <span data-cart-count>{n}</span></Link>
          <span className="lang-on">UK</span>
          <span className="lang">EN</span>
        </nav>
        <div className="nav-mob">
          <Link className="cart-link" href="/zayavka/">{u.navRequest}<span className={`badge${n > 0 ? " on" : ""}`}><span>{n}</span></span></Link>
          <button type="button" className="burger" aria-expanded={open} aria-controls="menu-mob" aria-label={u.menu} onClick={() => setOpen(!open)}>
            {open ? (
              <svg aria-hidden viewBox="0 0 24 24" width="24" height="24"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="#AD8B4F" strokeWidth="1.4" /></svg>
            ) : (
              <svg aria-hidden viewBox="0 0 24 24" width="24" height="24"><path d="M3 7h18M3 12h18M3 17h18" fill="none" stroke="#AD8B4F" strokeWidth="1.2" /></svg>
            )}
          </button>
        </div>
      </div>
      <nav id="menu-mob" className="menu-mob" aria-label={u.menu} hidden={!open}>
        <Link href="/muzstone/">{u.menuMuzstone}</Link>
        <span className="sub">{u.menuServices}</span>
        <Link className="sub" href="/muzstone/vydy-kamenyu/">{u.menuStones}</Link>
        <span className="sub">{u.menuProduction}</span>
        <Link href="/pro-nas/" aria-current={cur("about")}>{u.navAbout}</Link>
        <Link href="/" aria-current={cur("catalog")}>{u.navCatalog}</Link>
        <span>{u.navDesign}</span>
        <span>{u.navReviews}</span>
        <Link href="/zayavka/" aria-current={cur("request")}>{u.navRequest} · {n}</Link>
        <a href="#contacts" onClick={() => setOpen(false)}>{u.navContacts}</a>
        <span><span style={{ color: "#fff" }}>UK</span>&nbsp;&nbsp;&nbsp;EN</span>
      </nav>
    </header>
  );
}
