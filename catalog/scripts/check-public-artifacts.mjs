// Пост-білд контроль публічних артефактів:
// 1) grep out/ на внутрішні поля (qty_slabs, notes_internal, todo_manual) і не-published id;
// 2) /catalog.json валідний проти catalog.public.schema.json, без внутрішніх ключів;
// 3) /llms.txt існує і посилається на живий фід;
// 4) JSON-LD кожної картки: Product+Offer+BreadcrumbList, EUR, ціна == DOM == контракт,
//    availability відповідає даним, draft/hidden відсутні;
// 5) sitemap існує, без кирилиці в URL, без не-published id.
// Запускається в складі `npm run build` ПІСЛЯ next build (статичний експорт у out/). Будь-який провал = exit 1.
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import Ajv from "ajv";
import addFormats from "ajv-formats";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
// Статичний експорт Next.js — out/ (OUT_DIR перевизначає для тестових білдів).
const dist = process.env.OUT_DIR ?? path.join(root, "out");
const dataFile = process.env.DATA_FILE ?? path.join(root, "..", "data", "altaco_materials.json");

let failures = 0;
const fail = (msg) => {
  failures++;
  console.error(`✗ ${msg}`);
};
const pass = (msg) => console.log(`✓ ${msg}`);

if (!existsSync(dist)) {
  console.error("✗ out/ не існує — спершу next build");
  process.exit(1);
}

const contract = JSON.parse(readFileSync(dataFile, "utf-8"));
const publishedIds = contract.materials.filter((m) => m.published === true).map((m) => m.id);
const unpublishedIds = contract.materials.filter((m) => m.published !== true).map((m) => m.id);
const materialById = new Map(contract.materials.map((m) => [m.id, m]));

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) yield* walk(p);
    else yield p;
  }
}
const allFiles = [...walk(dist)];

// ── 1. Grep по ВСІХ артефактах: внутрішні поля ──
const FORBIDDEN = ["qty_slabs", "notes_internal", "todo_manual"];
let grepHits = 0;
for (const file of allFiles) {
  const content = readFileSync(file);
  const text = content.toString("utf-8");
  for (const word of FORBIDDEN) {
    if (text.includes(word)) {
      grepHits++;
      fail(`grep: "${word}" знайдено у ${path.relative(dist, file)}`);
    }
  }
}
if (grepHits === 0) pass(`Grep out/ (${allFiles.length} файлів): жодного входження ${FORBIDDEN.join(", ")}`);

// ── 1а. Позначок формату немає ніде на сайті (Р-49). Презентації PDF не чіпаємо. ──
const LABELS = /шматок сляба|шматка сляба|зразков\S* сляб|slab piece|sample slab|format_label|"format":"(?:piece|sample)"/i;
const labelled = allFiles.filter((f) => /\.(html|js|json|txt|xml)$/.test(f) && LABELS.test(readFileSync(f, "utf-8").replace(/\\"/g, '"')));
if (labelled.length) labelled.forEach((f) => fail(`позначка формату у ${path.relative(dist, f)}`));
else pass("Позначок «шматок сляба» / «зразковий сляб» немає (UK/EN)");

// ── 1б. Назви й адреси без років партій і слова kusok (Р-50). У JS старі id лишаються: за ними оновлюється збережена заявка. ──
const OLD = /kusok|(?:black-tempest|azul-aran|nero-zimbabwe|nero-zimbabwe-na|mystic-grey)-20\d\d|(?:Black Tempest|Azul Aran|Nero Zimbabwe|Mystic Grey)(?: NA)? 20\d\d/i;
const dated = allFiles.filter((f) => OLD.test(path.relative(dist, f)) || (/\.(html|json|txt|xml)$/.test(f) && OLD.test(readFileSync(f, "utf-8"))));
if (dated.length) dated.forEach((f) => fail(`стара назва або адреса у ${path.relative(dist, f)}`));
else pass("Назви й адреси без років партій і «kusok»");

// ── 2. Не-published id відсутні в публічних артефактах ──
let leakHits = 0;
for (const file of allFiles) {
  const rel = path.relative(dist, file);
  const text = readFileSync(file).toString("utf-8");
  for (const id of unpublishedIds) {
    if (rel.startsWith(path.join("katalog", id))) {
      leakHits++;
      fail(`leak: існує сторінка не-published позиції: ${rel}`);
    }
    if (/\.(html|json|txt|xml)$/.test(rel) && text.includes(id)) {
      leakHits++;
      fail(`leak: id не-published позиції "${id}" у ${rel}`);
    }
  }
}
if (leakHits === 0) pass(`Не-published id (${unpublishedIds.join(", ") || "—"}) відсутні в артефактах`);

// ── 3. /catalog.json проти публічної схеми ──
const feedPath = path.join(dist, "catalog.json");
if (!existsSync(feedPath)) {
  fail("/catalog.json відсутній у out/");
} else {
  const feed = JSON.parse(readFileSync(feedPath, "utf-8"));
  const ajv = new Ajv({ allErrors: true, strict: false });
  addFormats(ajv);
  const schema = JSON.parse(readFileSync(path.join(root, "catalog.public.schema.json"), "utf-8"));
  if (!ajv.validate(schema, feed)) {
    for (const err of ajv.errors ?? []) fail(`catalog.json schema: ${err.instancePath || "/"} ${err.message}`);
  } else {
    pass("/catalog.json валідний проти catalog.public.schema.json");
  }
  const feedIds = feed.materials.map((m) => m.id).sort();
  if (JSON.stringify(feedIds) !== JSON.stringify([...publishedIds].sort())) {
    fail(`catalog.json: набір id (${feedIds}) ≠ published у контракті (${publishedIds})`);
  } else {
    pass(`catalog.json: рівно ${feedIds.length} published позицій, 1:1 з контрактом`);
  }
}

// ── 4. /llms.txt існує і посилається на живий фід ──
const llmsPath = path.join(dist, "llms.txt");
if (!existsSync(llmsPath)) {
  fail("/llms.txt відсутній у out/");
} else {
  const llms = readFileSync(llmsPath, "utf-8");
  if (!llms.includes("/catalog.json")) fail("/llms.txt не посилається на /catalog.json");
  else pass("/llms.txt існує і посилається на /catalog.json");
}

// ── 5. JSON-LD кожної published-картки ──
let jsonldOk = 0;
for (const id of publishedIds) {
  const pagePath = path.join(dist, "katalog", id, "index.html");
  if (!existsSync(pagePath)) {
    fail(`сторінка /katalog/${id}/ відсутня`);
    continue;
  }
  const html = readFileSync(pagePath, "utf-8");
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) =>
    JSON.parse(m[1]),
  );
  const product = blocks.find((b) => b["@type"] === "Product");
  const breadcrumb = blocks.find((b) => b["@type"] === "BreadcrumbList");
  const raw = materialById.get(id);

  if (!product) { fail(`/katalog/${id}: немає Product JSON-LD`); continue; }
  if (!product.offers || product.offers["@type"] !== "Offer") { fail(`/katalog/${id}: немає Offer`); continue; }
  if (!breadcrumb) { fail(`/katalog/${id}: немає BreadcrumbList`); continue; }
  if (product.offers.priceCurrency !== "EUR") { fail(`/katalog/${id}: priceCurrency ≠ EUR`); continue; }

  // Ціна: JSON-LD === DOM === контракт. На демо (ціна 0/плейсхолдер): в Offer ціни
  // немає, у DOM — «Ціна за запитом» (DECISIONS Р-03).
  const contractPrice = raw.price_eur_m2 > 0 ? raw.price_eur_m2 : null;
  const domPriceMatch = html.match(/data-role="price"[^>]*>([^<]+)</);
  const domPrice = domPriceMatch ? domPriceMatch[1].trim() : null;
  if (contractPrice === null) {
    if ("price" in product.offers) { fail(`/katalog/${id}: ціни в контракті немає, а в Offer є price`); continue; }
    if (domPrice !== "Ціна за запитом") { fail(`/katalog/${id}: DOM-ціна "${domPrice}" ≠ "Ціна за запитом"`); continue; }
  } else {
    if (Number(product.offers.price) !== contractPrice) { fail(`/katalog/${id}: Offer.price=${product.offers.price} ≠ контракт ${contractPrice}`); continue; }
    const expectedDom = "€" + new Intl.NumberFormat("uk-UA", { maximumFractionDigits: 0 }).format(contractPrice);
    if (domPrice?.replace(/\s/g, "") !== expectedDom.replace(/\s/g, "")) {
      fail(`/katalog/${id}: DOM-ціна "${domPrice}" ≠ ${expectedDom}`); continue;
    }
  }

  // Availability з stock_location: on_order → PreOrder, kyiv/dnipro → InStock.
  const expectedAvail =
    (raw.stock_location ?? "on_order") === "on_order"
      ? "https://schema.org/PreOrder"
      : "https://schema.org/InStock";
  if (product.offers.availability !== expectedAvail) {
    fail(`/katalog/${id}: availability=${product.offers.availability} ≠ ${expectedAvail} (з даних)`); continue;
  }
  jsonldOk++;
}
if (jsonldOk === publishedIds.length) {
  pass(`JSON-LD: ${jsonldOk}/${publishedIds.length} карток — Product+Offer+BreadcrumbList, EUR, ціна/availability відповідають контракту`);
}

// ── 6. Sitemap: існує, без кирилиці, без не-published id ──
const sitemapIndex = path.join(dist, "sitemap.xml");
if (!existsSync(sitemapIndex)) {
  fail("sitemap.xml відсутній");
} else {
  const sitemapFiles = allFiles.filter((f) => /sitemap.*\.xml$/.test(path.basename(f)));
  const urls = sitemapFiles
    .flatMap((f) => [...readFileSync(f, "utf-8").matchAll(/<loc>(.*?)<\/loc>/g)])
    .map((m) => m[1]);
  const cyrillic = urls.filter((u) => /[Ѐ-ӿ]/.test(decodeURIComponent(u)));
  if (cyrillic.length) fail(`sitemap: кирилиця в URL: ${cyrillic.join(", ")}`);
  const leaked = urls.filter((u) => unpublishedIds.some((id) => u.includes(`/katalog/${id}`)));
  if (leaked.length) fail(`sitemap: не-published URL: ${leaked.join(", ")}`);
  if (!cyrillic.length && !leaked.length) pass(`Sitemap: ${urls.length} URL, латиниця, лише published`);
}

// ── 7а. Площа однакова на картці (UK/EN), у JSON-LD, фіді й заявці (Р-46) ──
{
  const feed = JSON.parse(readFileSync(path.join(dist, "catalog.json"), "utf-8"));
  const reqHtml = (() => { const p = path.join(dist, "zayavka", "index.html"); return existsSync(p) ? readFileSync(p, "utf-8").replace(/\\"/g, '"') : ""; })();
  const uk = new Intl.NumberFormat("uk-UA", { minimumFractionDigits: 2, maximumFractionDigits: 3 });
  const en = new Intl.NumberFormat("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 3 });
  const sp = (s) => String(s).replace(/[\s\u00A0\u202F]/g, "");
  let ok = 0, withArea = 0;
  for (const m of feed.materials) {
    if (m.area_m2 == null) { ok++; continue; }
    withArea++;
    const raw = materialById.get(m.id);
    const listArea = raw.slab_groups?.[0]?.price_eur_slab ? raw.slab_groups[0].slab_area_m2 : null;
    if (listArea != null && m.area_m2 !== listArea) { fail(`catalog.json ${m.id}: area_m2 ${m.area_m2} ≠ прайсова площа ${listArea}`); continue; }
    const want = sp(uk.format(m.area_m2) + "м²");
    const page = readFileSync(path.join(dist, "katalog", m.id, "index.html"), "utf-8");
    const card = page.match(/Площа<\/dt><dd>([^<]+)</);
    if (!card || sp(card[1]) !== want) { fail(`${m.id}: площа на картці "${card?.[1] ?? "—"}" ≠ фід ${m.area_m2}`); continue; }
    const ld = page.match(/"name":"Площа слябу","value":"([^"]+)"/);
    if (!ld || sp(ld[1]) !== want) { fail(`${m.id}: площа в JSON-LD "${ld?.[1] ?? "—"}" ≠ фід ${m.area_m2}`); continue; }
    const enPath = path.join(dist, "en", "katalog", m.id, "index.html");
    if (existsSync(enPath)) {
      const enCard = readFileSync(enPath, "utf-8").match(/Area<\/dt><dd>([^<]+)</);
      if (!enCard || sp(enCard[1]) !== sp(en.format(m.area_m2) + "m²")) { fail(`${m.id}: площа на EN-картці "${enCard?.[1] ?? "—"}" ≠ фід ${m.area_m2}`); continue; }
    }
    const i = reqHtml.indexOf(`"id":"${m.id}"`);
    const req = i >= 0 ? reqHtml.slice(i, i + 1500).match(/"area":([\d.]+)/) : null;
    if (!req || Number(req[1]) !== m.area_m2) { fail(`${m.id}: площа в заявці ${req?.[1] ?? "—"} ≠ фід ${m.area_m2}`); continue; }
    ok++;
  }
  if (ok === feed.materials.length) pass(`Площа: ${withArea}/${feed.materials.length} — картка UK/EN = JSON-LD = фід = заявка (і PDF), SM — прайсова`);
}

// ── 7. Ціна сляба однакова у фіді, на картці й у заявці (з неї ж будується PDF КП), Р-39 ──
{
  const feed = JSON.parse(readFileSync(path.join(dist, "catalog.json"), "utf-8"));
  const reqPath = path.join(dist, "zayavka", "index.html");
  const reqHtml = existsSync(reqPath) ? readFileSync(reqPath, "utf-8").replace(/\\"/g, '"') : "";
  const digits = (s) => Number(String(s).replace(/[^\d]/g, ""));
  let ok = 0;
  for (const m of feed.materials) {
    const raw = materialById.get(m.id);
    if (m.price_m2 != null && m.price_slab == null) { fail(`catalog.json ${m.id}: є ціна за м², але price_slab = null`); continue; }
    if (m.price_slab == null) { ok++; continue; }
    const quoted = raw.slab_groups?.[0]?.price_eur_slab;
    if (quoted && m.price_slab !== quoted) { fail(`catalog.json ${m.id}: price_slab ${m.price_slab} ≠ ціна сляба з прайсу ${quoted}`); continue; }
    const page = readFileSync(path.join(dist, "katalog", m.id, "index.html"), "utf-8");
    const card = page.match(/data-role="slab-price"[^>]*>([^<]+)</);
    if (!card || digits(card[1]) !== m.price_slab) { fail(`${m.id}: ціна сляба на картці "${card?.[1] ?? "—"}" ≠ фід ${m.price_slab}`); continue; }
    const i = reqHtml.indexOf(`"id":"${m.id}"`);
    const req = i >= 0 ? reqHtml.slice(i, i + 1500).match(/"slab":([\d.]+)/) : null;
    if (!req || Number(req[1]) !== m.price_slab) { fail(`${m.id}: ціна сляба в заявці ${req?.[1] ?? "—"} ≠ фід ${m.price_slab}`); continue; }
    const step = raw.line === "santa-margherita" ? 0.5 : 1;
    if (m.min_order_slabs !== step || m.order_step_slabs !== step) { fail(`catalog.json ${m.id}: мінімум/крок ${m.min_order_slabs}/${m.order_step_slabs} ≠ ${step}`); continue; }
    ok++;
  }
  if (ok === feed.materials.length) pass(`Ціна сляба: ${ok}/${feed.materials.length} — фід = картка = заявка (і PDF), мінімум і крок узгоджені`);
  const llms = readFileSync(path.join(dist, "llms.txt"), "utf-8");
  if (/округлено до цілого євро/.test(llms)) fail("/llms.txt описує округлення ціни сляба до цілого євро, а сайт округлює до 10 €");
  if (feed.stock_as_of !== (contract.stock_as_of ?? null)) fail(`catalog.json: stock_as_of ${feed.stock_as_of} ≠ контракт ${contract.stock_as_of}`);
  else pass(`catalog.json: stock_as_of = ${feed.stock_as_of} з контракту, окремо від часу збірки`);
}

// ── 8. Мова й розмітка обох версій (Р-58) ──
{
  const before = failures;
  const ld = (html) => [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1]));
  const pages = allFiles.filter((f) => path.basename(f) === "index.html");
  for (const f of pages) {
    const rel = path.relative(dist, f);
    const want = rel.startsWith(`en${path.sep}`) ? "en" : "uk";
    const got = readFileSync(f, "utf-8").match(/<html[^>]* lang="([^"]+)"/)?.[1];
    if (got !== want) fail(`${rel}: <html lang="${got}"> замість "${want}"`);
  }
  for (const id of publishedIds) {
    const [uk, en] = [["katalog", id], ["en", "katalog", id]].map((p) => {
      const f = path.join(dist, ...p, "index.html");
      const html = existsSync(f) ? readFileSync(f, "utf-8") : "";
      return { canonical: html.match(/<link rel="canonical" href="([^"]+)"/)?.[1], blocks: ld(html) };
    });
    const [pu, pe] = [uk, en].map((x) => x.blocks.find((b) => b["@type"] === "Product"));
    if (!pu || !pe || !en.blocks.some((b) => b["@type"] === "BreadcrumbList")) { fail(`en/katalog/${id}: немає Product або BreadcrumbList`); continue; }
    if (pu.url !== uk.canonical || pe.url !== en.canonical || pe.offers.url !== en.canonical) fail(`${id}: адреса в JSON-LD ≠ canonical`);
    if (pe.offers.price !== pu.offers.price || pe.offers.availability !== pu.offers.availability) fail(`${id}: ціна чи наявність в EN JSON-LD ≠ UK`);
    if (/[Ѐ-ӿ]/.test(JSON.stringify(en.blocks))) fail(`en/katalog/${id}: кирилиця в JSON-LD`);
  }
  if (failures === before) pass(`Мова <html> правильна на ${pages.length} сторінках; JSON-LD UK і EN узгоджені`);
}

if (failures > 0) {
  console.error(`\nКонтроль публічних артефактів провалено: ${failures} помилок.`);
  process.exit(1);
}
console.log("\nКонтроль публічних артефактів пройдено.");
