// Р-46: форми кількості й лист заявки з позиціями під замовлення.
// Лише тестові дані: реальний контракт не змінюємо й статус «під замовлення» не підробляємо.
// Запуск: npm run test:units (Node 22.6+ читає .ts через --experimental-strip-types).
import { readFileSync } from "node:fs";
import { RENAMED_IDS } from "../src/lib/renamed.ts";
import { MATERIAL_EN } from "../src/i18n/materials.en.ts";
import { catalogOrder } from "../src/lib/order.ts";
import { CATEGORIES } from "../src/lib/categories.ts";
import { slabWord } from "../src/lib/plural.ts";
import { kpStamp } from "../src/lib/kpNumber.ts";
import { requestMailText, splitOffer } from "../src/lib/requestMail.ts";
import { t as ukDict } from "../src/i18n/uk.ts";
import { en as enDict } from "../src/i18n/en.ts";
const L = { uk: ukDict.ui, en: enDict.ui };

let failures = 0;
const eq = (got, want, msg) => {
  if (got === want) console.log(`✓ ${msg}`);
  else { failures++; console.error(`✗ ${msg}\n   отримано: ${JSON.stringify(got)}\n   очікувано: ${JSON.stringify(want)}`); }
};

// ── 1. Форми кількості ──
const UK = [[1, "сляб"], [2, "сляби"], [4, "сляби"], [5, "слябів"], [11, "слябів"], [21, "сляб"],
  [22, "сляби"], [0.5, "сляба"], [2.5, "сляба"], [17.5, "сляба"]];
for (const [n, w] of UK) eq(slabWord(n, "uk"), w, `UK ${n} ${w}`);
const EN = [[1, "slab"], [2, "slabs"], [2.5, "slabs"], [0.5, "slabs"]];
for (const [n, w] of EN) eq(slabWord(n, "en"), w, `EN ${n} ${w}`);

// ── 2. Заявка, КП і лист: позиції під замовлення ──
const duetto = { name: "Duetto", slab: 810, stock: true };
const arab = { name: "Arabescato Classico", slab: 1610, stock: false };
const cal = { name: "Caledonia", slab: 1220, stock: true };
const fmt = (loc) => ({
  eur: (n) => "€" + new Intl.NumberFormat(loc, { maximumFractionDigits: 0 }).format(n),
  num: (n) => new Intl.NumberFormat(loc, { maximumFractionDigits: 1 }).format(n),
});
const { eur, num } = fmt("uk-UA");
const sp = (s) => s.replace(/[\u00A0\u202F]/g, " ");
const mail = (lines, labels = L.uk) => sp(requestMailText(lines, labels, eur, num));

// Сума для КП і сторінки — з того самого розбиття.
const mixed = [{ ...duetto, q: 1 }, { ...arab, q: 1 }];
const split = splitOffer(mixed.map((l) => ({ m: l, q: l.q })));
eq(split.total, 810, "змішана заявка: сума КП і сторінки — лише позиції в наявності (€810)");
eq(split.inOffer.map((l) => l.m.name).join(), "Duetto", "змішана заявка: у КП лише Duetto");

eq(mail(mixed), [
  "У наявності:",
  "1. Duetto: 1 сл. × €810 = €810",
  "Разом з ПДВ за позиціями в наявності (як у КП): €810",
  "",
  "Під замовлення (ціну й строк уточнить менеджер):",
  "2. Arabescato Classico: 1 сл.",
].join("\n"), "змішана заявка: лист має дві групи, сума = КП, у позиції під замовлення немає ціни");

eq(mail([{ ...arab, q: 2 }]), [
  "Під замовлення (ціну й строк уточнить менеджер):",
  "1. Arabescato Classico: 2 сл.",
].join("\n"), "усе під замовлення: лише група «Під замовлення», без суми й цін");
eq(splitOffer([{ m: arab, q: 2 }]).total, 0, "усе під замовлення: КП не формується, сума 0");

eq(mail([{ ...duetto, q: 1 }, { ...cal, q: 0.5 }]), [
  "1. Duetto: 1 сл. × €810 = €810",
  "2. Caledonia: 0,5 сл. × €1 220 = €610",
  "Разом з ПДВ: €1 420",
].join("\n"), "усе в наявності: лист як раніше, сума = КП (€1 420)");

const e = fmt("en-GB");
eq(requestMailText(mixed, L.en, e.eur, e.num), [
  "In stock:",
  "1. Duetto: 1 sl. × €810 = €810",
  "Total incl. VAT for items in stock (as in the offer): €810",
  "",
  "To order (a manager will confirm price and lead time):",
  "2. Arabescato Classico: 1 sl.",
].join("\n"), "EN: змішана заявка");
eq(mail([{ name: "Trevi", spec: "полірований, 3300 × 1650 × 20 мм", slab: 1950, stock: true, q: 1 }, { name: "Trevi", spec: "sm шовк (матовий), 3300 × 1650 × 20 мм", slab: 2100, stock: false, q: 1 }]), [
  "У наявності:",
  "1. Trevi, полірований, 3300 × 1650 × 20 мм: 1 сл. × €1 950 = €1 950",
  "Разом з ПДВ за позиціями в наявності (як у КП): €1 950",
  "",
  "Під замовлення (ціну й строк уточнить менеджер):",
  "2. Trevi, sm шовк (матовий), 3300 × 1650 × 20 мм: 1 сл.",
].join("\n"), "однакові назви в листі розрізняються обробкою й форматом (Р-48)");
eq(mail([]), "", "порожня заявка: порожній текст");

// Р-47, Р-60: номер і строк дії КП; перехід через місяць, рік і зміну годинника.
const stamp = (...a) => { const s = kpStamp(new Date(...a), "A7K4"); return `${s.no} | ${s.date} | ${s.validUntil}`; };
eq(stamp(2026, 11, 25, 9, 4), "2026-1225-0904-A7K4 | 25.12.2026 | 08.01.2027", "КП: номер, дата й строк через Новий рік");
eq(stamp(2028, 1, 20, 23, 59), "2028-0220-2359-A7K4 | 20.02.2028 | 05.03.2028", "КП: строк через високосний лютий");
eq(stamp(2027, 2, 20, 0, 0), "2027-0320-0000-A7K4 | 20.03.2027 | 03.04.2027", "КП: строк через переведення годинника");

const nos = Array.from({ length: 2000 }, () => kpStamp(new Date(2026, 11, 25, 15, 13)).no);
eq(nos.every((n) => /^2026-1225-1513-[2-9A-HJ-NP-Z]{4}$/.test(n)), true, "КП: випадковий суфікс — 4 знаки без 0, 1, I, O");
eq(new Set(nos.join("").replace(/2026-1225-1513-/g, "")).size, 32, "КП: у суфіксах трапляються всі 32 знаки абетки");

// Р-49: порядок каталогу за замовчуванням — на реальному контракті.
const all = JSON.parse(readFileSync(new URL("../../data/altaco_materials.json", import.meta.url), "utf-8")).materials;
const ordered = catalogOrder(all);
const names = ordered.filter((m) => m.line !== "santa-margherita").map((m) => m.name);
eq(ordered.length === all.length && new Set(ordered).size === all.length, true, "порядок: жодної позиції не втрачено");
eq(ordered.slice(-26).every((m) => m.line === "santa-margherita"), true, "порядок: Santa Margherita в кінці");
eq(names.slice(0, 13).join(" · "), "Azul Macauba · Arabescato Classico · Black Tempest · Black Tempest · Brown Silk · Moon Rock · Atlantic Stone · Statuarietto · Calacatta Gold · Azul Aran · Azul Aran · Azul Aran · Palissandro Bluette", "порядок: перші 10 і їхні партії");
for (const s of ["Azul Aran", "Black Tempest", "Carbon Grey", "Mystic Grey", "Nero Zimbabwe"]) {
  const at = names.flatMap((n, i) => (n === s ? [i] : []));
  eq(at.length > 1 && at.at(-1) - at[0] === at.length - 1, true, `порядок: ${s} — партії поруч (${at.length})`);
}
eq(ordered.slice(13, -26).map((m) => m.type).filter((t, i, a) => t !== a[i - 1]).join(), "quartzite,marble,granite,travertine", "порядок: решта натурального за типом");

// Р-50: назви без років і номерів партій; кожна позиція впізнавана за назвою, обробкою й розміром.
const shown = all.filter((m) => m.published);
eq(shown.filter((m) => /\b20\d\d\b|\/\d/.test(m.name)).map((m) => m.name).join(), "", "назви: без років і номерів партій");
const looks = shown.map((m) => [m.name, m.finish, m.slab_size_mm?.h, m.slab_size_mm?.w, m.thicknesses_mm].join("|"));
eq(looks.filter((k, i) => looks.indexOf(k) !== i).join(), "", "каталог: немає двох позицій з однаковими назвою, обробкою й розміром");
eq(Object.entries(RENAMED_IDS).filter(([o, n]) => all.some((m) => m.id === o) || !all.some((m) => m.id === n)).join(), "", "перейменування: старих id немає, нові є в контракті");

// Р-80: адреса категорії /katalog/{slug}/ не може збігтися з матеріалом (зокрема чернеткою чи старим id).
eq(CATEGORIES.map((c) => c.slug).filter((s) => all.some((m) => m.id === s) || Object.hasOwn(RENAMED_IDS, s)).join(), "", "категорії: адреси не збігаються з id матеріалів");

// Р-54: у кожного матеріалу є опис українською й переклад.
eq(shown.filter((m) => !m.description?.trim()).map((m) => m.id).join(), "", "описи: є в кожної позиції");
eq(shown.filter((m) => !MATERIAL_EN[m.id] || /[а-яіїєґ]/i.test(MATERIAL_EN[m.id])).map((m) => m.id).join(), "", "описи: є англійський переклад без кирилиці");
eq(Object.keys(MATERIAL_EN).filter((id) => !all.some((m) => m.id === id)).join(), "", "описи: переклади лише для наявних id");

if (failures) { console.error(`\n${failures} перевірок не пройдено.`); process.exit(1); }
console.log("\nУсі перевірки пройдено.");
