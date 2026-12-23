"use client";
// «Контакти» + підвал Muz Stone за макетами. Форма без бекенду: лист у поштовій програмі (як у ALTACO, Р-10).
import { useState } from "react";
import { withBase } from "@/lib/base";
import { getMuz } from "@/i18n/muz";
import { useLocale } from "@/i18n/useLocale";

const grey = "#6b6e73";
export function Socials() {
  return (
    <div className="mz-icons" aria-hidden>
      <svg viewBox="0 0 24 24" width="34" height="34"><path d="M21.5 4.5L2.8 11.6c-.8.3-.8 1.4 0 1.6l4.6 1.5 1.8 5.6c.2.7 1.1.9 1.6.3l2.6-2.6 4.6 3.4c.6.4 1.4.1 1.6-.6L22.9 5.8c.2-.9-.6-1.6-1.4-1.3z" fill={grey} /></svg>
      <svg viewBox="0 0 24 24" width="34" height="34"><path d="M12 2.5c-5 0-8.5 2.6-8.5 8 0 3.3 1.3 5.3 3.4 6.4v3.6l3-2.2c.7.1 1.4.2 2.1.2 5 0 8.5-2.6 8.5-8s-3.5-8-8.5-8z" fill="none" stroke={grey} strokeWidth="1.6" /><path d="M9.2 7.6c.4-.3 1-.3 1.2.1l.8 1.4c.2.4.1.8-.2 1.1l-.4.3c.4 1 1.2 1.8 2.2 2.3l.3-.4c.3-.3.8-.4 1.1-.2l1.4.8c.4.2.5.8.1 1.2-.8.9-2 1.1-3.1.5-1.8-1-3.2-2.4-4.1-4.2-.5-1-.3-2.1.7-2.9z" fill={grey} /></svg>
      <svg viewBox="0 0 24 24" width="34" height="34"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke={grey} strokeWidth="1.8" /><circle cx="12" cy="12" r="4.2" fill="none" stroke={grey} strokeWidth="1.8" /><circle cx="17.3" cy="6.8" r="1.1" fill={grey} /></svg>
      <svg viewBox="0 0 24 24" width="34" height="34"><path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.9v3h2.6V21z" fill={grey} /></svg>
    </div>
  );
}

export default function MuzFooter({ ghost = false }: { ghost?: boolean }) {
  const c = getMuz(useLocale().locale).contacts;
  const [sent, setSent] = useState(false);
  return (
    <footer id="contacts" className="mz-footer">
      <div className="mz-in">
        {ghost && <h2 className="mz-ghost mz-ghost-dark mz-center">{c.ghost}</h2>}
        <div className="mz-contacts">
          <div className="mz-addr">
            <p>phone:<br />{c.phones.map((p) => <span key={p}><a href={`tel:${p.replace(/[^+\d]/g, "")}`}>{p}</a><br /></span>)}
              e-mail:<br /><a href={`mailto:${c.email}`}>{c.email}</a><br />
              address:<br />{c.address[0]}<br />{c.address[1]}</p>
            <Socials />
          </div>
          <form
            className="mz-form"
            onSubmit={(e) => {
              e.preventDefault();
              const d = new FormData(e.currentTarget);
              const body = [`${c.mailName}: ${d.get("name") ?? ""}`, `${c.mailContact}: ${d.get("contact") ?? ""}`, String(d.get("text") ?? "")].join("\n");
              window.location.href = `mailto:${c.email}?subject=${encodeURIComponent(c.subject)}&body=${encodeURIComponent(body)}`;
              setSent(true);
            }}
          >
            <div className="mz-two">
              <label>{c.name}<input name="name" autoComplete="name" /></label>
              <label>{c.contact}<input name="contact" autoComplete="tel" /></label>
            </div>
            <label>{c.question}<textarea name="text" rows={3} /></label>
            <div className="mz-send"><span>{c.note}</span><button type="submit" className="mz-btn mz-btn-or">{c.send}</button></div>
            {sent && <p role="status" className="mz-status">{c.sent}</p>}
          </form>
        </div>
        <img className="mz-flogo" src={withBase("/muz/logo-dark.png")} alt="MUZ STONE" width={231} height={50} />
        <p className="mz-copy">{c.copyright}</p>
      </div>
    </footer>
  );
}
