"use client";
// Презентація PDF. У браузері — звичайне завантаження. На iPhone з іконки PDF зайняв би весь екран
// без кнопки «Назад», тож там файл іде в меню «Поділитися» (Р-83).
import { useRef, useState } from "react";
import { withBase } from "@/lib/base";
import { isIosApp } from "@/lib/iosApp";
import { useLocale } from "@/i18n/useLocale";

export default function PresentationLink() {
  const { locale, t } = useLocale();
  const name = `ALTACO_presentation_${locale}.pdf`;
  const href = withBase(`/pdf/${name}`);
  const file = useRef<File | null>(null);
  const busy = useRef(false);
  const [again, setAgain] = useState(false);

  async function share() {
    if (busy.current) return;
    busy.current = true;
    try {
      if (file.current?.name !== name) {
        const res = await fetch(href);
        if (!res.ok) return;
        file.current = new File([await res.blob()], name, { type: "application/pdf" });
      }
      await navigator.share({ files: [file.current] });
      setAgain(false);
    } catch (e) {
      // Файл вантажився довше, ніж Safari пам'ятає дотик: він уже готовий, потрібен ще один дотик.
      if (e instanceof DOMException && e.name === "NotAllowedError") setAgain(true);
    } finally {
      busy.current = false;
    }
  }

  return (
    <a className="btn btn-line-dark" href={href} download={name} type="application/pdf"
      onClick={(e) => { if (isIosApp() && typeof navigator.share === "function") { e.preventDefault(); void share(); } }}>
      {again ? t.ui.pdfShare : t.ui.presentation}
    </a>
  );
}
