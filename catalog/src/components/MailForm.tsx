"use client";
// Форми без бекенду: складають лист на пошту ALTACO у поштовій програмі (як «Запросити КП», Р-10).
// Кнопка чесно каже «Підготувати лист»; після неї — копіювання тексту й Telegram (Р-39).
// Підготовлений лист — знімок форми на момент натискання. Будь-яка зміна полів чи заявки
// (resetKey) ховає його, щоб не скопіювати застарілі дані (Р-40).
import { useEffect, useState, type ReactNode } from "react";
import PreparedMail from "./PreparedMail";
import { BUSINESS } from "@/config";
import { useLocale } from "@/i18n/useLocale";
import { openMailto } from "@/lib/mailto";

export default function MailForm({ subject, note, children, extra, style, resetKey }: { subject: string; note: string; children: ReactNode; extra?: () => string; style?: React.CSSProperties; resetKey?: string }) {
  const [sent, setSent] = useState<string | null>(null);
  const { t } = useLocale();
  // Змінився вміст заявки чи вибраний спосіб зв'язку — підготовлений лист уже не той.
  useEffect(() => { setSent(null); }, [resetKey]);
  return (
    <form
      className="form"
      style={style}
      onChange={() => setSent(null)}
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
        setSent(body);
        openMailto(`mailto:${BUSINESS.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
      }}
    >
      {children}
      <div className="send">
        <span>{note}</span>
        <button type="submit" className="btn btn-gold-ink">{t.ui.send}</button>
      </div>
      {sent != null && (
        <PreparedMail
          className="status-box"
          email={BUSINESS.email}
          subject={subject}
          body={sent}
          telegramUrl={BUSINESS.telegram}
          text={{ note: t.ui.sentNote, copy: t.ui.mailCopy, copied: t.ui.mailCopied, copyFailed: t.ui.mailCopyFailed, telegram: t.ui.mailTelegram }}
        />
      )}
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
