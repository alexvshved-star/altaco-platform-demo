"use client";
import { usePathname } from "next/navigation";
import { Mark, Wordmark } from "./Brand";
import { withBase } from "@/lib/base";
import MailForm, { NameContact } from "./MailForm";
import Socials from "./Socials";
import { BUSINESS, SOCIALS } from "@/config";
import { useLocale } from "@/i18n/useLocale";

export default function Footer() {
  const { locale, t } = useLocale();
  const u = t.ui;
  // На «Заявці» вже є своя форма, друга у футері зайва (Р-73).
  const ownForm = /^(\/en)?\/zayavka(\/|$)/.test(usePathname() ?? "/");
  const tel = BUSINESS.phone.replace(/[^+\d]/g, "");
  return (
    <footer id="contacts" className="site-footer">
      <div className="footer-pattern" aria-hidden style={{ backgroundImage: `url(${withBase("/img/ornament.webp")})` }} />
      <div className="in">
        <div className="top">
          <div className="footer-brand"><Mark width={40} /><Wordmark width={218} label={t.site.name} /></div>
          <a className="btn btn-line-dark" href={withBase(`/pdf/ALTACO_presentation_${locale}.pdf`)} download={`ALTACO_presentation_${locale}.pdf`} type="application/pdf">{u.presentation}</a>
        </div>
        <div className={ownForm ? "cols solo" : "cols"}>
          <div className="contacts">
            <span>{t.footer.company}</span>
            <span>{t.footer.code}</span>
            <span><b>phone:</b> <a href={`tel:${tel}`}>{BUSINESS.phone}</a></span>
            <span><b>e-mail:</b> <a href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a></span>
            <span><b>address:</b> {t.footer.address}</span>
            <Socials links={SOCIALS.altaco} className="icons" />
          </div>
          {!ownForm && <MailForm subject={u.mailSubjectQuestion} note={u.sendMsg}>
            <NameContact />
            <label>{u.question}<textarea name="text" rows={4} /></label>
          </MailForm>}
        </div>
        <p className="legal">© ALTACO · {t.footer.legal}</p>
      </div>
    </footer>
  );
}
