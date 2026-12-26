"use client";
import { usePathname } from "next/navigation";
import { Mark, Wordmark } from "./Brand";
import { withBase } from "@/lib/base";
import MailForm, { NameContact } from "./MailForm";
import { BUSINESS } from "@/config";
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
        <div className="cols">
          <div className="contacts">
            <span>{t.footer.company}</span>
            <span>{t.footer.code}</span>
            <span><b>phone:</b> <a href={`tel:${tel}`}>{BUSINESS.phone}</a></span>
            <span><b>e-mail:</b> <a href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a></span>
            <span><b>address:</b> {t.footer.address}</span>
            <div className="icons">
              <a href={BUSINESS.telegram} rel="noopener" aria-label="Telegram"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden><path d="M21.5 4.5L2.8 11.6c-.8.3-.8 1.4 0 1.6l4.6 1.5 1.8 5.6c.2.7 1.1.9 1.6.3l2.6-2.6 4.6 3.4c.6.4 1.4.1 1.6-.6L22.9 5.8c.2-.9-.6-1.6-1.4-1.3z" fill="#9EA3AA" /></svg></a>
            </div>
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
