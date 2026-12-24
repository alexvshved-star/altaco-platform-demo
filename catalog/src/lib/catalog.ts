// ЄДИНИЙ шар доступу до даних. Лише цей файл читає контракт.
// Компоненти імпортують звідси — завтра fs-read підміняється на API без зміни UI.
// Канонічне джерело читається build-time через fs (не bundled import), щоб лишитись
// єдиним джерелом істини в ../data і пройти grep `import.*altaco_materials лише в src/lib/`.

import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { SHOW_DRAFTS } from "../config";
import { withBase } from "./base";
import type { Locale } from "../i18n";
import { slabAreaM2, slabTotal } from "./format";
import type {
  Availability,
  Line,
  Material,
  RawContract,
  RawMaterial,
  SlabGroup,
  StockLocation,
} from "./types";

// DATA_FILE — лише для тестових білдів (test-marketplace) з тимчасовою КОПІЄЮ контракту;
// канон у production — завжди ../data/altaco_materials.json.
// Next.js збирає з робочої теки catalog/, тож шляхи — від process.cwd().
const DATA_PATH = process.env.DATA_FILE ?? path.join(process.cwd(), "..", "data", "altaco_materials.json");
// Фото: файлова система — source of truth (CLAUDE.md №2, PHOTO_GUIDE.md).
// Лежать у catalog/public/photos/{id}/ і потрапляють у білд як /photos/{id}/...
const PHOTOS_DIR = path.join(process.cwd(), "public", "photos");

function loadContract(): RawContract {
  const raw = readFileSync(DATA_PATH, "utf-8");
  return JSON.parse(raw) as RawContract;
}

const contract = loadContract();
const lineById = new Map<string, Line>(contract.lines.map((l) => [l.id, l]));

function minPositive(...vals: Array<number | undefined>): number | null {
  const positives = vals.filter((v): v is number => typeof v === "number" && v > 0);
  return positives.length ? Math.min(...positives) : null;
}

/** Ціна «від» по матеріалу: мінімум з груп або базового price_eur_m2. 0/відсутність → null. */
function priceFrom(m: RawMaterial): number | null {
  const groupPrices = (m.slab_groups ?? []).map((g: SlabGroup) => g.price_eur_m2);
  return minPositive(m.price_eur_m2, ...groupPrices);
}

/** Наявність із поля stock_location (зашите в даних). on_order → PreOrder, інакше InStock. */
function stockOf(m: RawMaterial): { location: StockLocation; availability: Availability } {
  const location = m.stock_location ?? "on_order";
  return { location, availability: location === "on_order" ? "PreOrder" : "InStock" };
}

// Фото нумеруються 1..N за PHOTO_GUIDE.md. Файлова система — source of truth;
// поле photo в JSON ігнорується (Р-07). Сітка бере photos[0], картка — усі.
const MAX_PHOTOS = 8;

function findPhoto(id: string, n: number): string | null {
  for (const ext of ["webp", "jpg", "jpeg"]) {
    const rel = `${id}/${n}.${ext}`;
    if (existsSync(path.join(PHOTOS_DIR, rel))) return withBase(`/photos/${rel}`);
  }
  return null;
}

function resolvePhotos(id: string): string[] {
  const found: string[] = [];
  for (let n = 1; n <= MAX_PHOTOS; n++) {
    const p = findPhoto(id, n);
    if (p) found.push(p);
    else if (n > 1) break; // нумерація суцільна: зупиняємось на першій дірці
  }
  return found;
}

function normalize(m: RawMaterial): Material {
  const line = lineById.get(m.line);
  const stock = stockOf(m);
  const group = m.type === "sm-quartz" && m.slab_groups?.length === 1 ? m.slab_groups[0] : undefined;
  const finishes = m.finishes?.length
    ? m.finishes
    : m.finish
      ? [m.finish]
      : [];
  return {
    id: m.id,
    name: m.name,
    type: m.type,
    line: m.line,
    lineName: line?.name ?? m.line,
    finish: m.finish,
    finishes,
    thicknesses_mm: m.thicknesses_mm ?? [],
    priceFromEurM2: priceFrom(m),
    quotedSlab: group?.price_eur_slab && group.slab_area_m2
      ? { price: group.price_eur_slab, area: group.slab_area_m2 } : undefined,
    tags: m.tags ?? [],
    applications: m.applications ?? [],
    availability: stock.availability,
    stockLocation: stock.location,
    published: m.published === true,
    photos: resolvePhotos(m.id),
    origin: m.origin,
    color: m.color,
    slabSize: m.slab_size_mm,
    format: m.format,
    description: m.description ?? "",
    url: withBase(`/katalog/${m.id}/`),
  };
}

/** Чи рендериться позиція у поточному білді (production: лише published). */
function isVisible(m: RawMaterial): boolean {
  if (m.published === true) return true;
  return SHOW_DRAFTS; // локально показуємо не-published з плейсхолдером
}

const all: Material[] = contract.materials.map(normalize);

/** Видимі в поточному білді (published, + не-published якщо SHOW_DRAFTS). */
export function getMaterials(): Material[] {
  return contract.materials.filter(isVisible).map(normalize);
}

/** Тільки published — публічні артефакти (sitemap, /catalog.json, JSON-LD). Ніколи не залежить від SHOW_DRAFTS. */
export function getPublishedMaterials(): Material[] {
  return contract.materials.filter((m) => m.published === true).map(normalize);
}

export function getMaterialById(id: string): Material | undefined {
  const m = contract.materials.find((x) => x.id === id);
  if (!m || !isVisible(m)) return undefined;
  return normalize(m);
}

export function getLines(): Line[] {
  return contract.lines;
}

export function getLineName(id: string): string {
  return lineById.get(id)?.name ?? id;
}

export function getSchemaVersion(): string {
  return contract.$schema_version ?? "unknown";
}

/** Дати звірки з «Онлайн склад» (лише дата: точного часу джерело не дає). */
export function getDataDates(): { stockAsOf: string | null; pricesAsOf: string | null } {
  return { stockAsOf: contract.stock_as_of ?? null, pricesAsOf: contract.prices_as_of ?? null };
}

/**
 * Опублікована ціна одного сляба — ЄДИНЕ джерело для фіда, заявки й PDF (Р-39).
 * Santa Margherita — ціна сляба з прайсу як є; решта — площа × ціна/м², до найближчих 10 €.
 */
/** Площа одиниці товару — ЄДИНЕ джерело для картки, фіда, JSON-LD, заявки й КП (Р-46).
 *  Santa Margherita — прайсова площа з «Онлайн склад» (5,445 м²), решта — h × w, до 0,01 м². */
export function materialAreaM2(m: Pick<Material, "quotedSlab" | "slabSize">): number | null {
  return m.quotedSlab?.area ?? slabAreaM2(m.slabSize);
}

export function publishedSlabPrice(m: Material): number | null {
  if (m.quotedSlab) return m.quotedSlab.price;
  const area = slabAreaM2(m.slabSize);
  if (area == null || m.priceFromEurM2 == null || m.priceFromEurM2 <= 0) return null;
  return slabTotal(area, 1, m.priceFromEurM2);
}

/** Мінімум і крок у заявці, у слябах: Santa Margherita продається від 0,5 сляба (рішення Олександра, Р-38). */
export function orderStep(m: { line: string }): number {
  return m.line === "santa-margherita" ? 0.5 : 1;
}

// ── Фасети фільтрів за Р-28. ──
// Канонічні значення фіксовані, лічильники залежать від видимих матеріалів.

export interface Facet {
  key: string;
  label: string;
  /** Текст першого пункту селекта (стан «усі значення»). */
  placeholder: string;
  values: { value: string; label: string; count: number }[];
}

// ── Канонічні таксономії: ФІКСОВАНИЙ склад і порядок, показуються завжди (з 0 теж).
// Належність позиції та лічильник (N) НІКОЛИ не вшиваються в розмітку — рахуються з
// атрибутів матеріалів. Підвʼязати до реального складу = просто оновити дані матеріалів.
interface TaxoEntry { value: string; label: string; en: string; }

const TYPE_TAXONOMY: TaxoEntry[] = [
  { value: "sm-quartz", label: "sm кварц", en: "SM quartz" },
  { value: "sm-marble", label: "sm мармур", en: "SM marble" },
  { value: "marble", label: "мармур", en: "marble" },
  { value: "granite", label: "граніт", en: "granite" },
  { value: "quartzite", label: "кварцит", en: "quartzite" },
  { value: "labradorite", label: "лабрадорит", en: "labradorite" },
  { value: "travertine", label: "травертин", en: "travertine" },
  { value: "onyx", label: "онікс", en: "onyx" },
];
const COLLECTION_TAXONOMY: TaxoEntry[] = [
  { value: "bagnara-selection", label: "Bagnara Selection", en: "Bagnara Selection" },
  { value: "santa-margherita", label: "Santa Margherita", en: "Santa Margherita" },
  { value: "italian-stone", label: "Italian Stone", en: "Italian Stone" },
];
const COLOR_TAXONOMY: TaxoEntry[] = [
  { value: "white", label: "Білий", en: "White" },
  { value: "beige", label: "Бежевий", en: "Beige" },
  { value: "grey", label: "Сірий", en: "Grey" },
  { value: "dark", label: "Чорний", en: "Black" },
  { value: "brown", label: "Коричневий", en: "Brown" },
  { value: "gold", label: "Золотистий", en: "Gold" },
  { value: "green", label: "Зелений", en: "Green" },
  { value: "blue", label: "Синій", en: "Blue" },
  { value: "red", label: "Червоний", en: "Red" },
];
const FINISH_TAXONOMY: TaxoEntry[] = [
  { value: "polished", label: "полірований", en: "polished" },
  { value: "satinato", label: "сатин (satinato)", en: "satin (satinato)" },
  { value: "spazzolato", label: "браширований (spazzolato)", en: "brushed (spazzolato)" },
  { value: "sm-silk", label: "sm шовк (матовий)", en: "SM silk (matte)" },
  { value: "levigato", label: "матовий (levigato / honed)", en: "honed (levigato)" },
  { value: "pec", label: "структурований (P.E.C)", en: "textured (P.E.C)" },
  { value: "flamed-brushed", label: "термооброблений і браширований (flamed & brushed)", en: "flamed & brushed" },
  { value: "metropolis", label: "Metropolis", en: "Metropolis" },
  { value: "raw", label: "пильний (не оброблений)", en: "sawn (unfinished)" },
];
const THICKNESS_TAXONOMY: TaxoEntry[] = [
  { value: "20", label: "20 мм", en: "20 mm" },
  { value: "30", label: "30 мм", en: "30 mm" },
];

const toLabelMap = (t: TaxoEntry[]) => new Map(t.map((e) => [e.value, e]));
const pick = (e: TaxoEntry | undefined, l: Locale) => (e ? (l === "en" ? e.en : e.label) : undefined);
const TYPE_MAP = toLabelMap(TYPE_TAXONOMY);
const COLOR_MAP = toLabelMap(COLOR_TAXONOMY);
const FINISH_MAP = toLabelMap(FINISH_TAXONOMY);

export function typeLabel(t: string, l: Locale = "uk"): string {
  return pick(TYPE_MAP.get(t), l) ?? t.replace(/_/g, " ");
}
export function finishLabel(f: string, l: Locale = "uk"): string {
  return pick(FINISH_MAP.get(f), l) ?? f;
}
export function colorLabel(v: string, l: Locale = "uk"): string {
  return pick(COLOR_MAP.get(v), l) ?? v;
}
/** Кольорові теги матеріалу (лише ті, що є в канонічній палітрі). */
export function materialColors(m: Material): string[] {
  return m.tags.filter((tag) => COLOR_MAP.has(tag));
}

function countBy(materials: Material[], pick: (m: Material) => string[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const m of materials) {
    for (const v of pick(m)) counts.set(v, (counts.get(v) ?? 0) + 1);
  }
  return counts;
}

/** Канонічний фасет: повна таксономія в заданому порядку, лічильник із даних (0 дозволено). */
function canonicalFacet(
  locale: Locale,
  key: string,
  label: string,
  placeholder: string,
  taxonomy: TaxoEntry[],
  materials: Material[],
  pick: (m: Material) => string[],
): Facet {
  const counts = countBy(materials, pick);
  return {
    key,
    label,
    placeholder,
    values: taxonomy.map((e) => ({ value: e.value, label: locale === "en" ? e.en : e.label, count: counts.get(e.value) ?? 0 })),
  };
}

const FACET_TEXT = {
  uk: { type: ["Тип каменю", "Усі типи каменю"], line: ["Виробник / колекція", "Усі колекції"], finish: ["Обробка поверхні", "Усі види обробки"], color: ["Колір", "Усі кольори"], thickness: ["Товщина", "Усі товщини"] },
  en: { type: ["Stone type", "All stone types"], line: ["Producer / collection", "All collections"], finish: ["Surface finish", "All finishes"], color: ["Colour", "All colours"], thickness: ["Thickness", "All thicknesses"] },
} as const;

export function getFacets(materials: Material[] = getMaterials(), locale: Locale = "uk"): Facet[] {
  const f = FACET_TEXT[locale];
  return [
    canonicalFacet(locale, "type", f.type[0], f.type[1], TYPE_TAXONOMY, materials, (m) => [m.type]),
    canonicalFacet(locale, "line", f.line[0], f.line[1], COLLECTION_TAXONOMY, materials, (m) => [m.line]),
    canonicalFacet(locale, "finish", f.finish[0], f.finish[1], FINISH_TAXONOMY, materials, (m) => m.finishes),
    canonicalFacet(locale, "color", f.color[0], f.color[1], COLOR_TAXONOMY, materials, materialColors),
    canonicalFacet(locale, "thickness", f.thickness[0], f.thickness[1], THICKNESS_TAXONOMY, materials, (m) => m.thicknesses_mm.map(String)),
  ];
}

// Позначка формату в назві (Р-43): шматок сляба й зразковий сляб не мають виглядати як цілий сляб
// ні в каталозі, ні в заявці, ні в КП, ні у фіді.
const FORMAT_LABEL = {
  piece: { uk: "шматок сляба", en: "slab piece" },
  sample: { uk: "зразковий сляб", en: "sample slab" },
} as const;

export function formatLabel(m: { format?: Material["format"] }, l: Locale = "uk"): string | undefined {
  return m.format ? FORMAT_LABEL[m.format][l] : undefined;
}

/** Назва для показу: «Duetto · шматок сляба». Цілий сляб — назва як є. */
export function displayName(m: { name: string; format?: Material["format"] }, l: Locale = "uk"): string {
  const f = formatLabel(m, l);
  // Ідемпотентно: назва, що вже має позначку, не отримує її вдруге.
  return f && !m.name.endsWith(` · ${f}`) ? `${m.name} · ${f}` : m.name;
}

/** Копія матеріалу з назвою для показу — для сторінок, де назва йде в багато місць. */
export function withDisplayName(m: Material, l: Locale = "uk"): Material {
  return { ...m, name: displayName(m, l) };
}

/** Змістовний alt: «[Назва] — [тип], поверхня [фініш], ALTACO» — без загального «фото/камінь». */
export function imageAlt(m: Material, l: Locale = "uk"): string {
  const finish = m.finish ? (l === "en" ? `, ${finishLabel(m.finish, l)} finish` : `, поверхня ${finishLabel(m.finish)}`) : "";
  return `${displayName(m, l)} — ${typeLabel(m.type, l)}${finish}, ALTACO`;
}

export const ALL_MATERIALS_COUNT = all.length;
