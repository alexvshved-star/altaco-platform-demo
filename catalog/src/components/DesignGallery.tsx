"use client";

import Link from "next/link";
import { useState } from "react";
import s from "@/views/Home.module.css";

type Slide = { name: string; href: string; text: string; image: string };
export default function DesignGallery({ items }: { items: Slide[] }) {
  const [index, select] = useState(0);
  const item = items[index];
  return (
    <div className={s.dark}>
      <div className={`wide ${s.gallery}`}>
        <img src={item.image} alt={item.name} loading="lazy" width="1280" height="722" />
        <Link href={item.href} aria-live="polite">
          <strong>{item.name}</strong>
          <span>{item.text}</span>
        </Link>
        {items.length > 1 && <>
          {[-1, 1].map(step => {
            const next = (index + items.length + step) % items.length;
            return <button type="button" key={step} aria-label={items[next].name} className={step < 0 ? s.prev : s.next} onClick={() => select(next)}>
              <svg width="20" height="38" viewBox="0 0 20 38" aria-hidden><path d="M1 1L19 19 1 37" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
            </button>;
          })}
          <div className={s.dots}>
            {items.map((slide, i) => <button type="button" key={slide.name} aria-label={slide.name} aria-pressed={index === i} onClick={() => select(i)} />)}
          </div>
        </>}
      </div>
    </div>
  );
}
