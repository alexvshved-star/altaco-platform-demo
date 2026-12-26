// ЄДИНА функція форматування цін. Значення беруться з контракту.
// Тест порівнює очікуваний рядок з DOM — тож формат живе рівно тут.

import type { Locale } from "../i18n";

// Ціни на сайті — цілими євро; точна ціна €/м² лишається в контракті й JSON-LD.
const eurUk = new Intl.NumberFormat("uk-UA", { style: "decimal", maximumFractionDigits: 0 });
const eurEn = new Intl.NumberFormat("en-GB", { style: "decimal", maximumFractionDigits: 0 });
const eurF = (l: Locale) => (l === "en" ? eurEn : eurUk);
const eur = eurUk;

/** «€1 250 / м²» або «Ціна за запитом» якщо ціна не задана (0/null — плейсхолдер демо). */
export function formatPriceM2(value: number | null, l: Locale = "uk"): string {
  if (value == null || value <= 0) return l === "en" ? "Price on request" : PRICE_ON_REQUEST;
  return `€${eurF(l).format(value)} / ${l === "en" ? "m²" : "м²"}`;
}

/** Картка в сітці: «від €min / м²». */
export function formatPriceFrom(value: number | null): string {
  if (value == null || value <= 0) return PRICE_ON_REQUEST;
  return `від €${eur.format(value)} / м²`;
}

export const PRICE_ON_REQUEST = "Ціна за запитом";

const num2 = new Intl.NumberFormat("uk-UA", { minimumFractionDigits: 2, maximumFractionDigits: 3 });
const num2En = new Intl.NumberFormat("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 3 });

/**
 * Канонічний розрахунок сляба — ЄДИНЕ джерело для картки, модалки КП і PDF.
 * Площа округлюється до 2 знаків (як показано й як дефолт у модалці).
 * Разом = Площа × Кількість × Ціна/м², округлення до цілого євро на виводі.
 */
const round2 = (n: number) => Math.round(n * 100) / 100;

export function slabAreaM2(slabSize: { w: number; h: number } | undefined): number | null {
  if (!slabSize) return null;
  return round2((slabSize.h * slabSize.w) / 1_000_000);
}

/** Підпис площі — один для картки, JSON-LD і PDF (Р-46): «6,44 м²», SM «5,445 м²». */
/** Назва бренду не розривається між рядками (Р-64). */
export const keepBrand = (s: string) => s.replaceAll("Santa Margherita", "Santa\u00a0Margherita");

export function areaLabel(area: number, l: Locale = "uk"): string {
  return l === "en" ? `${num2En.format(area)} m²` : `${num2.format(area)} м²`;
}

export function slabTotal(areaM2: number, qty: number, pricePerM2: number): number {
  return Math.round((areaM2 * qty * pricePerM2) / 10) * 10; // до найближчих 10 €
}

export function slabPricing(
  slabSize: { w: number; h: number } | undefined,
  pricePerM2: number | null,
  l: Locale = "uk",
  exactArea?: number,
  quotedSlabPrice?: number,
): { areaDisplay: string | null; slabPriceDisplay: string | null } {
  const area = exactArea ?? slabAreaM2(slabSize);
  if (area == null) return { areaDisplay: null, slabPriceDisplay: null };
  const areaDisplay = areaLabel(area, l);
  // Santa Margherita: ціна за сляб — та, що в «Онлайн склад», без перерахунку.
  if (quotedSlabPrice) return { areaDisplay, slabPriceDisplay: `€${eurF(l).format(quotedSlabPrice)} ${l === "en" ? "/ slab" : "/ сляб"}` };
  if (exactArea != null || pricePerM2 == null || pricePerM2 <= 0) return { areaDisplay, slabPriceDisplay: null };
  // qty=1 для «ціна за сляб» на картці.
  return { areaDisplay, slabPriceDisplay: `€${eurF(l).format(slabTotal(area, 1, pricePerM2))} ${l === "en" ? "/ slab" : "/ сляб"}` };
}

/** Числове значення ціни для JSON-LD (тільки коли реальна ціна є). */
export function priceForSchema(value: number | null): string | null {
  if (value == null || value <= 0) return null;
  return value.toFixed(2);
}
