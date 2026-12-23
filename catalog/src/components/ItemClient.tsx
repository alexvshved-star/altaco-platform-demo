"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { addToCart } from "@/scripts/cart";
import { t } from "@/i18n/uk";

/** «Зробити прорахунок» і «Замовити» додають матеріал у заявку й відкривають її. */
export function AddButtons({ id, step }: { id: string; step: number }) {
  const router = useRouter();
  const go = () => { addToCart(id, step); router.push("/zayavka/"); };
  return (
    <div className="btn-row">
      <button type="button" className="btn btn-line" data-add={id} onClick={go}>{t.ui.calc}</button>
      <button type="button" className="btn btn-gold" data-add={id} onClick={go}>{t.ui.order}</button>
    </div>
  );
}

/** Головне фото й мініатюри (Р-18: «у картці всі фото»). */
export function Gallery({ photos, alt }: { photos: string[]; alt: string }) {
  const [i, setI] = useState(0);
  return (
    <div>
      <img src={photos[i]} alt={alt} className="sq" />
      {photos.length > 1 && (
        <div className="thumbs" role="group" aria-label="Фото матеріалу">
          {photos.map((src, j) => (
            <button key={src} type="button" aria-label={`Показати фото ${j + 1}`} aria-pressed={j === i} onClick={() => setI(j)}>
              <img src={src} alt="" loading="lazy" decoding="async" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
