"use client";
// «← Каталог» на сторінці матеріалу (Р-39): якщо відвідувач прийшов сюди з каталогу,
// посилання веде назад до того самого відфільтрованого й відсортованого списку.
// Якщо картку відкрито напряму — до звичайного каталогу.
import Link from "next/link";
import { useEffect, useState } from "react";

export const CATALOG_RETURN_KEY = "altaco.catalogReturn";

/** Каталог запам'ятовує, з якого списку відкрили картку (викликається при кліку на картку). */
export function rememberCatalogReturn(id: string, search: string) {
  try {
    sessionStorage.setItem(CATALOG_RETURN_KEY, JSON.stringify({ id, search }));
  } catch { /* приватний режим без сховища — просто звичайне посилання */ }
}

function readReturn(id: string): string {
  try {
    const raw = sessionStorage.getItem(CATALOG_RETURN_KEY);
    if (!raw) return "";
    const v = JSON.parse(raw) as { id?: string; search?: string };
    // Лише для тієї картки, яку відкрили з каталогу, і лише безпечний рядок запиту.
    if (v.id !== id || typeof v.search !== "string" || !/^\?[\w=&%.-]*$/.test(v.search)) return "";
    return v.search;
  } catch {
    return "";
  }
}

export default function CatalogBackLink({ id, href, label, className, style }: {
  id: string; href: string; label: string; className?: string; style?: React.CSSProperties;
}) {
  const [search, setSearch] = useState("");
  useEffect(() => { setSearch(readReturn(id)); }, [id]);
  return <Link href={`${href}${search}`} className={className} style={style} data-role="back-to-catalog">{label}</Link>;
}
