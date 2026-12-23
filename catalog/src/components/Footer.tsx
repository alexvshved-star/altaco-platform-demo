"use client";
import { useState } from "react";
import { Mark } from "./Brand";
import MailForm, { NameContact } from "./MailForm";
import { BUSINESS } from "@/config";
import { useLocale } from "@/i18n/useLocale";

export default function Footer() {
  const { t } = useLocale();
  const u = t.ui;
  const [pres, setPres] = useState(false);
  const tel = BUSINESS.phone.replace(/[^+\d]/g, "");
  return (
    <footer id="contacts" className="site-footer">
      <div className="in">
        <div className="top">
          <Mark width={44} />
          <button type="button" className="btn btn-line-dark" onClick={() => setPres(true)}>{u.presentation}</button>
          {pres && <span role="status" style={{ fontSize: 13, color: "#9ea3aa" }}>{u.presentationNote}</span>}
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
              <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden><path d="M12 2.5c-5 0-8.5 2.6-8.5 8 0 3.3 1.3 5.3 3.4 6.4v3.6l3-2.2c.7.1 1.4.2 2.1.2 5 0 8.5-2.6 8.5-8s-3.5-8-8.5-8z" fill="none" stroke="#9EA3AA" strokeWidth="1.6" /><path d="M9.2 7.6c.4-.3 1-.3 1.2.1l.8 1.4c.2.4.1.8-.2 1.1l-.4.3c.4 1 1.2 1.8 2.2 2.3l.3-.4c.3-.3.8-.4 1.1-.2l1.4.8c.4.2.5.8.1 1.2-.8.9-2 1.1-3.1.5-1.8-1-3.2-2.4-4.1-4.2-.5-1-.3-2.1.7-2.9z" fill="#9EA3AA" /></svg>
              <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="#9EA3AA" strokeWidth="1.8" /><circle cx="12" cy="12" r="4.2" fill="none" stroke="#9EA3AA" strokeWidth="1.8" /><circle cx="17.3" cy="6.8" r="1.1" fill="#9EA3AA" /></svg>
              <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden><path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.9v3h2.6V21z" fill="#AD8B4F" /></svg>
            </div>
          </div>
          <MailForm subject={u.mailSubjectQuestion} note={u.sendMsg}>
            <NameContact />
            <label>{u.question}<textarea name="text" rows={4} /></label>
          </MailForm>
        </div>
        <p className="legal">© ALTACO · {t.footer.legal}</p>
      </div>
    </footer>
  );
}
