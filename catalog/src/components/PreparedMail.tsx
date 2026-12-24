"use client";
// Після «Підготувати лист»: форма без бекенду лише відкриває поштову програму (Р-10, Р-39).
// Якщо програма не відкрилась або не налаштована, текст можна скопіювати й надіслати самому,
// тож звернення не губиться мовчки.
import { useState } from "react";
import { mailtoUrl } from "@/lib/mailto";

export interface PreparedMailText {
  note: string;      // що сталося і що робити далі
  copy: string;      // «Скопіювати текст»
  copied: string;    // «Текст скопійовано»
  copyFailed: string; // коли буфер обміну недоступний
  telegram?: string; // «Написати в Telegram»
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch { /* нижче — запасний шлях */ }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

export default function PreparedMail({
  email, subject, body, text, telegramUrl, className, linkClassName = "ulink", linkStyle,
}: {
  email: string; subject: string; body: string; text: PreparedMailText;
  telegramUrl?: string; className?: string; linkClassName?: string; linkStyle?: React.CSSProperties;
}) {
  const [state, setState] = useState<"" | "ok" | "fail">("");
  const full = `${subject}\n\n${body}`;
  return (
    <div role="status" className={className} data-role="mail-prepared" data-mailto={mailtoUrl(email, subject, body)}>
      <p style={{ margin: 0 }}>{text.note} <a href={`mailto:${email}`} style={linkStyle}>{email}</a></p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 10, alignItems: "center" }}>
        <button
          type="button"
          className={`lnk ${linkClassName}`}
          // Базові стилі тут, бо на сторінках Muz Stone класу .lnk немає (інакше — сіра системна кнопка).
          style={{ minHeight: 44, padding: "0 4px", background: "none", border: 0, font: "inherit", cursor: "pointer", textDecoration: "underline", color: "inherit", ...linkStyle }}
          data-role="mail-copy"
          onClick={async () => setState((await copyText(full)) ? "ok" : "fail")}
        >
          {text.copy}
        </button>
        {telegramUrl && text.telegram && (
          <a href={telegramUrl} rel="noopener" target="_blank" className={linkClassName} style={{ minHeight: 44, display: "inline-flex", alignItems: "center", ...linkStyle }}>{text.telegram}</a>
        )}
      </div>
      {state === "ok" && <p style={{ margin: "6px 0 0" }} data-role="mail-copied">{text.copied}</p>}
      {state === "fail" && (
        <>
          <p style={{ margin: "6px 0 0" }}>{text.copyFailed}</p>
          <textarea readOnly rows={5} value={full} style={{ width: "100%", marginTop: 6, boxSizing: "border-box" }} onFocus={(e) => e.currentTarget.select()} />
        </>
      )}
    </div>
  );
}
