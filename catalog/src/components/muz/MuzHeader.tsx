"use client";
// Шапка Muz Stone за макетами (темна смуга, знак ліворуч, меню, uk/en). На телефоні — бургер.
import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { withBase } from "@/lib/base";
import { muz } from "@/i18n/muz";

export default function MuzHeader() {
  const p = usePathname() ?? "/";
  const [open, setOpen] = useState(false);
  const active = p.startsWith("/muzstone/vydy-kamenyu") ? "stones" : "home";
  const links = muz.nav.map((n) => {
    const props = { onClick: () => setOpen(false), "aria-current": n.key === active ? ("page" as const) : undefined };
    return n.href.startsWith("#") ? <a key={n.key} href={n.href} {...props}>{n.label}</a> : <Link key={n.key} href={n.href} {...props}>{n.label}</Link>;
  });
  return (
    <header className="mz-header">
      <div className="mz-bar">
        <Link href="/muzstone/" className="mz-home" aria-label="MUZ STONE — головна"><img src={withBase("/muz/mark.png")} alt="" width={64} height={26} /></Link>
        <nav className="mz-nav" aria-label="Меню Muz Stone">{links}</nav>
        <span className="mz-lang"><b>uk</b>&nbsp;&nbsp;en</span>
        <button type="button" className="mz-burger" aria-expanded={open} aria-controls="mz-menu" aria-label="Меню" onClick={() => setOpen(!open)}>
          {open ? <svg aria-hidden viewBox="0 0 24 24" width="24" height="24"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="#fff" strokeWidth="1.4" /></svg>
                : <svg aria-hidden viewBox="0 0 24 24" width="24" height="24"><path d="M3 7h18M3 12h18M3 17h18" fill="none" stroke="#fff" strokeWidth="1.3" /></svg>}
        </button>
      </div>
      <nav id="mz-menu" className="mz-menu" aria-label="Меню Muz Stone" hidden={!open}>
        {links}
        <Link href="/" onClick={() => setOpen(false)} className="mz-back">ALTACO</Link>
      </nav>
    </header>
  );
}
