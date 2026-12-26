"use client";
// «Контакти» + підвал Muz Stone за макетами. Форма без бекенду: лист у поштовій програмі (як у ALTACO, Р-10).
import { useState } from "react";
import PreparedMail from "../PreparedMail";
import Socials from "../Socials";
import { SOCIALS } from "@/config";
import { withBase } from "@/lib/base";
import { getMuz } from "@/i18n/muz";
import { useLocale } from "@/i18n/useLocale";
import { mailtoUrl } from "@/lib/mailto";

export default function MuzFooter() {
  const c = getMuz(useLocale().locale).contacts;
  const [sent, setSent] = useState<string | null>(null);
  return (
    <footer id="contacts" className="mz-footer">
      <div className="mz-in">
        <h2 className="mz-ghost mz-ghost-dark mz-center">{c.ghost}</h2>
        <div className="mz-contacts">
          <div className="mz-addr">
            <p>phone:<br />{c.phones.map((p) => <span key={p}><a href={`tel:${p.replace(/[^+\d]/g, "")}`}>{p}</a><br /></span>)}
              e-mail:<br /><a href={`mailto:${c.email}`}>{c.email}</a><br />
              address:<br />{c.address[0]}<br />{c.address[1]}</p>
            <Socials links={SOCIALS.muz} className="mz-icons" />
          </div>
          <form
            className="mz-form"
            onChange={() => setSent(null)}
            onSubmit={(e) => {
              e.preventDefault();
              const d = new FormData(e.currentTarget);
              const body = [`${c.mailName}: ${d.get("name") ?? ""}`, `${c.mailContact}: ${d.get("contact") ?? ""}`, String(d.get("text") ?? "")].join("\n");
              setSent(body);
              window.location.href = mailtoUrl(c.email, c.subject, body);
            }}
          >
            <div className="mz-two">
              <label>{c.name}<input name="name" autoComplete="name" /></label>
              <label>{c.contact}<input name="contact" autoComplete="tel" /></label>
            </div>
            <label>{c.question}<textarea name="text" rows={3} /></label>
            <div className="mz-send"><span>{c.note}</span><button type="submit" className="mz-btn mz-btn-or">{c.send}</button></div>
            {sent != null && (
              <PreparedMail
                className="mz-status"
                email={c.email}
                subject={c.subject}
                body={sent}
                linkClassName=""
                linkStyle={{ color: "#fff", textDecoration: "underline", fontSize: 13 }}
                text={{ note: c.sent, copy: c.copy, copied: c.copied, copyFailed: c.copyFailed }}
              />
            )}
          </form>
        </div>
        <img className="mz-flogo" src={withBase("/muz/logo-dark.png")} alt="MUZ STONE" width={231} height={50} />
        <p className="mz-copy">{c.copyright}</p>
      </div>
    </footer>
  );
}
