"use client";
// «← Каталог» на сторінці матеріалу (Р-39, Р-40): якщо відвідувач прийшов сюди з каталогу,
// посилання веде назад до того самого відфільтрованого й відсортованого списку.
// Якщо картку відкрито напряму — до звичайного каталогу.
//
// Як це влаштовано: клік по картці в каталозі лишає в sessionStorage одноразову «перепустку»
// {id, search}. Картка забирає її при відкритті (і стирає), а список кладе в history.state
// саме цього запису історії. Тож перезавантаження чи «Назад/Вперед» зберігають повернення,
// а пізніше пряме відкриття тієї самої картки в цій вкладці вже веде до звичайного каталогу.
import Link from "next/link";
import { useEffect, useState } from "react";

export const CATALOG_RETURN_KEY = "altaco.catalogReturn";
const STATE_KEY = "altacoCatalogReturn";
const SAFE_SEARCH = /^\?[\w=&%.-]*$/;

/** Каталог (клік по картці) або перемикач мови на картці лишає одноразову перепустку. */
export function rememberCatalogReturn(id: string, search: string) {
  try {
    // Без фільтрів (або з дивним рядком) — повертати нема куди, тож і стару перепустку прибираємо.
    if (!SAFE_SEARCH.test(search)) { sessionStorage.removeItem(CATALOG_RETURN_KEY); return; }
    sessionStorage.setItem(CATALOG_RETURN_KEY, JSON.stringify({ id, search }));
  } catch { /* приватний режим без сховища — просто звичайне посилання */ }
}

/** Повернення, прив'язане до поточного запису історії (для перемикача мови на картці). */
export function currentCatalogReturn(): string {
  try {
    const v = (window.history.state as Record<string, unknown> | null)?.[STATE_KEY];
    return typeof v === "string" && SAFE_SEARCH.test(v) ? v : "";
  } catch {
    return "";
  }
}

function takePass(id: string): string {
  try {
    const raw = sessionStorage.getItem(CATALOG_RETURN_KEY);
    if (!raw) return "";
    sessionStorage.removeItem(CATALOG_RETURN_KEY); // одноразова: стираємо, хоч би для якої картки була
    const v = JSON.parse(raw) as { id?: string; search?: string };
    return v.id === id && typeof v.search === "string" && SAFE_SEARCH.test(v.search) ? v.search : "";
  } catch {
    return "";
  }
}

export default function CatalogBackLink({ id, href, label, className, style }: {
  id: string; href: string; label: string; className?: string; style?: React.CSSProperties;
}) {
  const [search, setSearch] = useState("");
  useEffect(() => {
    const fromPass = takePass(id);
    if (fromPass) {
      try {
        window.history.replaceState({ ...(window.history.state ?? {}), [STATE_KEY]: fromPass }, "");
      } catch { /* без history.state посилання просто працює до перезавантаження */ }
      setSearch(fromPass);
      return;
    }
    setSearch(currentCatalogReturn());
  }, [id]);
  return <Link href={`${href}${search}`} className={className} style={style} data-role="back-to-catalog">{label}</Link>;
}
