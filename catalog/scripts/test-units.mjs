// Р-46: форми кількості й лист заявки з позиціями під замовлення.
// Лише тестові дані: реальний контракт не змінюємо й статус «під замовлення» не підробляємо.
// Запуск: npm run test:units (Node 22.6+ читає .ts через --experimental-strip-types).
import { countWord } from "../src/lib/plural.ts";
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
const UK = [[1, "slab", "сляб"], [2, "slab", "сляби"], [4, "slab", "сляби"], [5, "slab", "слябів"], [11, "slab", "слябів"], [21, "slab", "сляб"],
  [22, "slab", "сляби"], [0.5, "slab", "сляба"], [2.5, "slab", "сляба"], [17.5, "slab", "сляба"],
  [1, "piece", "шматок"], [2, "piece", "шматки"], [3, "piece", "шматки"], [5, "piece", "шматків"], [12, "piece", "шматків"]];
for (const [n, k, w] of UK) eq(countWord(n, k, "uk"), w, `UK ${n} ${w}`);
const EN = [[1, "slab", "slab"], [2, "slab", "slabs"], [2.5, "slab", "slabs"], [0.5, "slab", "slabs"], [1, "piece", "piece"], [3, "piece", "pieces"]];
for (const [n, k, w] of EN) eq(countWord(n, k, "en"), w, `EN ${n} ${w}`);

// ── 2. Заявка, КП і лист: позиції під замовлення ──
const duetto = { name: "Duetto · шматок сляба", slab: 810, stock: true, piece: true };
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
eq(split.inOffer.map((l) => l.m.name).join(), "Duetto · шматок сляба", "змішана заявка: у КП лише Duetto");

eq(mail(mixed), [
  "У наявності:",
  "1. Duetto · шматок сляба: 1 шм. × €810 = €810",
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
  "1. Duetto · шматок сляба: 1 шм. × €810 = €810",
  "2. Caledonia: 0,5 сл. × €1 220 = €610",
  "Разом з ПДВ: €1 420",
].join("\n"), "усе в наявності: лист як раніше, сума = КП (€1 420)");

const e = fmt("en-GB");
eq(requestMailText(mixed.map((l) => ({ ...l, name: l.name.replace("шматок сляба", "slab piece") })), L.en, e.eur, e.num), [
  "In stock:",
  "1. Duetto · slab piece: 1 pc × €810 = €810",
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

// Р-47: номер і строк дії КП; перехід через місяць, рік і зміну годинника.
const stamp = (...a) => { const s = kpStamp(new Date(...a)); return `${s.no} | ${s.date} | ${s.validUntil}`; };
eq(stamp(2026, 11, 25, 9, 4), "2026-1225-0904 | 25.12.2026 | 08.01.2027", "КП: номер, дата й строк через Новий рік");
eq(stamp(2028, 1, 20, 23, 59), "2028-0220-2359 | 20.02.2028 | 05.03.2028", "КП: строк через високосний лютий");
eq(stamp(2027, 2, 20, 0, 0), "2027-0320-0000 | 20.03.2027 | 03.04.2027", "КП: строк через переведення годинника");

if (failures) { console.error(`\n${failures} перевірок не пройдено.`); process.exit(1); }
console.log("\nУсі перевірки пройдено.");
