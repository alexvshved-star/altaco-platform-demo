// Фото матеріалу за індексом або, якщо файлів немає, генерований SVG-плейсхолдер (Р-07).
import { placeholderSvg } from "@/lib/placeholder";
import { imageAlt } from "@/lib/catalog";
import type { Material } from "@/lib/types";

export default function MaterialImage({ material: m, index = 0, className, eager = false }: { material: Material; index?: number; className?: string; eager?: boolean }) {
  const src = m.photos[index] ?? null;
  if (src) return <img src={src} alt={imageAlt(m)} className={className} loading={eager ? "eager" : "lazy"} decoding="async" />;
  return <div className={className} dangerouslySetInnerHTML={{ __html: placeholderSvg(m.id, m.name) }} />;
}
