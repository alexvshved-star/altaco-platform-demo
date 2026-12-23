// Базовий шлях розгортання. GitHub Pages project-site віддає сайт за префіксом
// /altaco-platform-demo/, тож усі ВНУТРІШНІ абсолютні шляхи й шляхи до ассетів
// мусять його враховувати. Next.js: basePath з env BASE_PATH (next.config.mjs
// прокидає його як NEXT_PUBLIC_BASE_PATH і в клієнтський код); локально — "".
const BASE = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/$/, "");

export const BASE_PATH = BASE;

/** Канонічний домен сайту (canonical, sitemap, JSON-LD, фіди). */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://altaco.example").replace(/\/$/, "");

/** Префіксує внутрішній абсолютний шлях («/katalog/x») базою розгортання. */
export function withBase(path: string): string {
  const rel = path.startsWith("/") ? path : `/${path}`;
  return `${BASE}${rel}`;
}

/** Абсолютна адреса внутрішнього шляху: домен + база + шлях. */
export function absoluteUrl(path: string): string {
  return `${SITE_URL}${withBase(path)}`;
}
