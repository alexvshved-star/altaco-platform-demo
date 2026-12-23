"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { getT, localeOf, type Locale } from "./index";

/** Мова поточної сторінки на клієнті (з адреси) і її рядки. Ставить <html lang>. */
export function useLocale(): { locale: Locale; t: ReturnType<typeof getT> } {
  const locale = localeOf(usePathname() ?? "/");
  useEffect(() => { document.documentElement.lang = locale; }, [locale]);
  return { locale, t: getT(locale) };
}
