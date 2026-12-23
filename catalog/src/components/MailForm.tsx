"use client";
// Форми без бекенду: складають лист на пошту ALTACO у поштовій програмі (як «Запросити КП», Р-10).
import { useState, type ReactNode } from "react";
import { BUSINESS } from "@/config";
import { useLocale } from "@/i18n/useLocale";

export default function MailForm({ subject, note, children, extra, style }: { subject: string; note: string; children: ReactNode; extra?: () => string; style?: React.CSSProperties }) {
  const [sent, setSent] = useState(false);
  const { t } = useLocale();
  return (
    <form
      className="form"
      style={style}
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const body = [
          `${t.ui.mailName}: ${data.get("name") ?? ""}`,
          `${t.ui.mailContact}: ${data.get("contact") ?? ""}`,
          data.get("channel") ? `${t.ui.mailChannel}: ${data.get("channel")}` : "",
          String(data.get("text") ?? ""),
          extra ? `\n${extra()}` : "",
        ].filter(Boolean).join("\n");
        window.location.href = `mailto:${BUSINESS.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        setSent(true);
      }}
    >
      {children}
      <div className="send">
        <span>{note}</span>
        <button type="submit" className="btn btn-gold-ink">{t.ui.send}</button>
      </div>
      {sent && <p role="status" className="status-box">{t.ui.sentNote}</p>}
    </form>
  );
}

export function NameContact() {
  const u = useLocale().t.ui;
  return (
    <div className="two">
      <label>{u.name}<input type="text" name="name" autoComplete="name" /></label>
      <label>{u.contact}<input type="text" name="contact" autoComplete="tel" /></label>
    </div>
  );
}
