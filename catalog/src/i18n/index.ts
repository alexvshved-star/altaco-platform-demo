// Мови сайту (Р-36): українська без префікса, англійська — під /en/.
import { t as uk, type Dict } from "./uk";
import { en } from "./en";

export type Locale = "uk" | "en";
export const LOCALES: Locale[] = ["uk", "en"];

export function getT(locale: Locale): Dict {
  return locale === "en" ? en : uk;
}

/** Шлях сторінки для мови: "/katalog/x/" → "/en/katalog/x/". */
export function localePath(locale: Locale, path: string): string {
  if (locale === "uk") return path;
  return path === "/" ? "/en/" : `/en${path}`;
}

/** Мова за шляхом (без basePath). */
export function localeOf(pathname: string): Locale {
  return pathname === "/en" || pathname.startsWith("/en/") ? "en" : "uk";
}

/** Той самий шлях іншою мовою. */
export function switchPath(pathname: string, to: Locale): string {
  const bare = localeOf(pathname) === "en" ? pathname.replace(/^\/en(?=\/|$)/, "") || "/" : pathname;
  // Сторінка 404 збирається як /_not-found: перемикач мови веде на головну.
  if (/^\/(_not-found|404)(\/|$)/.test(bare)) return localePath(to, "/");
  return localePath(to, bare);
}

export function pluralMaterials(n: number, locale: Locale): string {
  const d = getT(locale).catalog;
  if (locale === "en") return n === 1 ? d.countOne : d.countMany;
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return d.countOne;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return d.countFew;
  return d.countMany;
}
