"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { addToCart, MAX_LINES, type AddResult } from "@/scripts/cart";
import { BUSINESS } from "@/config";
import { localePath } from "@/i18n";
import { useLocale } from "@/i18n/useLocale";

/** «Зробити прорахунок» і «Замовити» додають матеріал у заявку й відкривають її.
 *  Якщо додати не вдалося — лишаємось на сторінці й пояснюємо чому (Р-48). */
export function AddButtons({ id, step }: { id: string; step: number }) {
  const router = useRouter();
  const { locale, t } = useLocale();
  const [fail, setFail] = useState<Exclude<AddResult, "ok"> | null>(null);
  const request = localePath(locale, "/zayavka/");
  const go = () => {
    const r = addToCart(id, step);
    if (r === "ok") router.push(request);
    else setFail(r);
  };
  return (
    <>
    <div className="btn-row">
      <button type="button" className="btn btn-line" data-add={id} onClick={go}>{t.ui.calc}</button>
      <button type="button" className="btn btn-gold" data-add={id} onClick={go}>{t.ui.order}</button>
    </div>
    <div role="status">
      {fail === "full" && <p className="msg err" data-add-fail>{t.ui.cartFull.replace("{n}", String(MAX_LINES))} <Link href={request} className="ulink">{t.ui.openRequest}</Link></p>}
      {fail === "blocked" && <p className="msg err" data-add-fail>{t.ui.cartBlocked} <a href={`mailto:${BUSINESS.email}`} className="ulink">{BUSINESS.email}</a></p>}
    </div>
    </>
  );
}

/** Головне фото й мініатюри (Р-18: «у картці всі фото»). */
export function Gallery({ photos, alt }: { photos: string[]; alt: string }) {
  const [i, setI] = useState(0);
  const { t } = useLocale();
  return (
    <div>
      <img src={photos[i]} alt={alt} className="sq" />
      {photos.length > 1 && (
        <div className="thumbs" role="group" aria-label={t.ui.photosAria}>
          {photos.map((src, j) => (
            <button key={src} type="button" aria-label={t.ui.showPhoto.replace("{n}", String(j + 1))} aria-pressed={j === i} onClick={() => setI(j)}>
              <img src={src} alt="" loading="lazy" decoding="async" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
