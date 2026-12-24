// Публічна проєкція контракту → /catalog.json.
// Тільки published. ЛИШЕ безпечні публічні поля. Жодних внутрішніх (qty_slabs,
// notes_internal, todo_manual, $comment*, availability_overlay, закупівельні ціни тощо).
// Той самий фід їсть консультант Фази 2 і зовнішні агенти (GPTBot/ClaudeBot/PerplexityBot).

import {
  getLines,
  getPublishedMaterials,
  getLineName,
  typeLabel,
  finishLabel,
  materialColors,
  colorLabel,
  getDataDates,
  orderStep,
  publishedSlabPrice,
  displayName,
  formatLabel,
} from "./catalog";
import { withBase } from "./base";
import { slabAreaM2 } from "./format";
import { BUSINESS } from "../config";
import { t } from "../i18n/uk";
import type { Material } from "./types";

export interface PublicMaterial {
  id: string;
  name: string;
  /** Лише для не цілого сляба: piece — шматок, sample — зразковий сляб (Р-43). */
  format?: "piece" | "sample";
  format_label?: string;
  slug: string;
  type: string;
  type_label: string;
  line: string;
  line_name: string;
  brand: string;
  color?: string;
  finish?: string;
  finish_label?: string;
  finish_normalized?: string;
  thickness_mm?: number;
  size?: string;
  area_m2?: number;
  price_m2: number | null;
  price_slab: number | null;
  /** price_list — ціна сляба з прайсу як є; calculated — площа × ціна/м², до найближчих 10 €. */
  price_slab_source?: "price_list" | "calculated";
  /** Мінімальна кількість і крок у заявці, у слябах. */
  min_order_slabs: number;
  order_step_slabs: number;
  currency: "EUR";
  availability: "InStock" | "PreOrder";
  availability_status: string;
  city?: string;
  image_url?: string;
  page_url: string;
  applications?: string[];
  short_description?: string;
}

export interface PublicFeed {
  version: string;
  /** Час збірки сайту — не свіжість даних. */
  generated_at: string;
  /** Дата звірки наявності з таблицею складу (YYYY-MM-DD, без часу). */
  stock_as_of: string | null;
  /** Дата звірки цін із прайсом (YYYY-MM-DD, без часу). */
  prices_as_of: string | null;
  business: { name: string; url: string; address: string; city: string };
  lines: { id: string; name: string; description?: string }[];
  materials: PublicMaterial[];
}

// Нормалізований фініш для агентів (стабільний англ. ключ; комерційну назву лишаємо у finish_label).
const FINISH_NORMALIZED: Record<string, string> = {
  polished: "polished",
  satinato: "satin",
  levigato: "honed",
  spazzolato: "brushed",
  "flamed-brushed": "flamed_brushed",
  honed: "honed",
  pec: "textured",
  brushed: "brushed",
  matte: "matte",
  leathered: "leathered",
};

function availabilityStatus(m: Material): { status: string; city?: string } {
  if (m.stockLocation === "kyiv") return { status: t.card.inStockKyiv, city: "Київ" };
  if (m.stockLocation === "dnipro") return { status: t.card.inStockDnipro, city: "Дніпро" };
  return { status: t.card.preOrder };
}

function firstSentence(text: string): string | undefined {
  if (!text) return undefined;
  const i = text.indexOf(". ");
  return i > 0 ? text.slice(0, i + 1) : text;
}

function toPublic(m: Material, siteUrl: string): PublicMaterial {
  const colors = materialColors(m).map((v) => colorLabel(v));
  const area = m.quotedSlab?.area ?? slabAreaM2(m.slabSize) ?? undefined;
  // Та сама ціна сляба, що на картці, у заявці й PDF (для Santa Margherita — з прайсу «Онлайн склад»).
  const priceSlab = publishedSlabPrice(m);
  const step = orderStep(m);
  const avail = availabilityStatus(m);
  const photo = m.photos[0] ?? null;

  return {
    id: m.id,
    name: displayName(m),
    slug: m.id,
    ...(m.format ? { format: m.format, format_label: formatLabel(m) } : {}),
    type: m.type,
    type_label: typeLabel(m.type),
    line: m.line,
    line_name: m.lineName,
    brand: m.lineName,
    ...(colors.length ? { color: colors.join(", ") } : {}),
    ...(m.finish
      ? {
          finish: m.finish,
          finish_label: finishLabel(m.finish),
          finish_normalized: FINISH_NORMALIZED[m.finish] ?? m.finish,
        }
      : {}),
    ...(m.thicknesses_mm.length ? { thickness_mm: m.thicknesses_mm[0] } : {}),
    ...(m.slabSize ? { size: `${m.slabSize.h} × ${m.slabSize.w} мм` } : {}),
    ...(area != null ? { area_m2: area } : {}),
    price_m2: m.priceFromEurM2,
    price_slab: priceSlab,
    ...(priceSlab != null ? { price_slab_source: m.quotedSlab ? ("price_list" as const) : ("calculated" as const) } : {}),
    min_order_slabs: step,
    order_step_slabs: step,
    currency: "EUR" as const,
    availability: m.availability,
    availability_status: avail.status,
    ...(avail.city ? { city: avail.city } : {}),
    ...(photo ? { image_url: new URL(photo, siteUrl).href } : {}),
    page_url: new URL(m.url, siteUrl).href,
    ...(m.applications.length ? { applications: m.applications } : {}),
    ...(firstSentence(m.description) ? { short_description: firstSentence(m.description) } : {}),
  };
}

export function buildPublicFeed(siteUrl: string): PublicFeed {
  const root = new URL(withBase("/"), siteUrl).href;
  return {
    version: "1.2.0",
    generated_at: new Date().toISOString(),
    stock_as_of: getDataDates().stockAsOf,
    prices_as_of: getDataDates().pricesAsOf,
    business: {
      name: BUSINESS.name,
      url: root,
      address: BUSINESS.street,
      city: BUSINESS.city,
    },
    lines: getLines().map((l) => ({
      id: l.id,
      name: getLineName(l.id),
      ...(l.description ? { description: l.description } : {}),
    })),
    materials: getPublishedMaterials().map((m) => toPublic(m, siteUrl)),
  };
}
