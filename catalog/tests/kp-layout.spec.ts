import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import raw from "../../data/altaco_materials.json" assert { type: "json" };
import { readPdf } from "./pdf-text";

// КП на фірмовому бланку (Р-51): без обкладинки, позиції з великими фото, підсумок і умови один раз.
const ids = (raw as { materials: { id: string; published?: boolean }[] }).materials.filter((m) => m.published).map((m) => m.id);
const HALF = "sm-metropolis-oyster-metropolis-3200";
const LONG = "nero-zimbabwe-flamed-brushed";
const CLIENT = "Товариство з обмеженою відповідальністю «Архітектурно-будівельна компанія Північний Простір», Олександра Константинопольська";
const NO = /\d{4}-\d{4}-\d{4}-[2-9A-HJ-NP-Z]{4}(?![\w-])/g;
const flat = (s: string) => s.replace(/\s+/g, " ").trim();
const count = (s: string, part: string) => s.split(part).length - 1;

async function kp(page: Page, cart: { id: string; q: number }[], o: { prefix?: string; client?: string; block?: string } = {}) {
  await page.goto(`${o.prefix ?? ""}/zayavka/`);
  await page.evaluate((c) => localStorage.setItem("altaco.request.v1", JSON.stringify(c)), cart);
  await page.reload();
  await expect(page.locator(".cart-row")).toHaveCount(cart.length);
  if (o.client) await page.locator("main + section input[name=name]").fill(o.client);
  if (o.block) await page.route(o.block, (r) => r.abort());
  const sums = (await page.locator("[data-line-total]").allTextContents()).map(flat);
  const total = flat(await page.locator("[data-total]").innerText());
  return { ...(await make(page)), sums, total };
}

/** Формує КП і читає завантажений файл. */
async function make(page: Page) {
  await page.locator("[data-make]").click();
  const dl = page.waitForEvent("download");
  await page.locator("[data-pdf-download]").click({ timeout: 20_000 });
  const file = await dl;
  const pdf = readPdf(readFileSync((await file.path())!));
  return { ...pdf, text: flat(pdf.text), file: file.suggestedFilename() };
}

for (const lang of ["uk", "en"] as const) {
  const en = lang === "en";
  const prefix = en ? "/en" : "";
  const W = en
    ? { head: "COMMERCIAL OFFER", valid: /VALID UNTIL \d\d\.\d\d\.\d{4} \(14 DAYS\)/, terms: "TERMS OF THE OFFER", total: "TOTAL INCL. VAT", half: "Half a slab: 50% of the price", full: ["Full slab format: 3200 × 1550 × 20 mm", "Full slab area: 4.96 m²"], old: /Summary|WAREHOUSE|\?/ }
    : { head: "КОМЕРЦІЙНА ПРОПОЗИЦІЯ", valid: /ДІЙСНА ДО \d\d\.\d\d\.\d{4} \(14 ДНІВ\)/, terms: "УМОВИ ПРОПОЗИЦІЇ", total: "РАЗОМ З ПДВ", half: "Пів сляба: 50% ціни", full: ["Формат цілого сляба: 3200 × 1550 × 20 мм", "Площа цілого сляба: 4,96 м²"], old: /Зведення|СКЛАД КИЇВ|\?/ };

  for (const [n, pages] of [[1, 1], [3, 1], [4, 2], [7, 3], [20, 6]]) {
    test(`КП на бланку · ${lang} · позицій: ${n}`, async ({ page }) => {
      const pool = [HALF, LONG, ...ids.filter((id) => id !== HALF && id !== LONG && !id.startsWith("sm-"))];
      const cart = pool.slice(0, n).map((id) => ({ id, q: id === HALF ? 0.5 : 1 }));
      const pdf = await kp(page, cart, { prefix, client: CLIENT });
      expect(pdf.pages).toHaveLength(pages);
      expect(pdf.text.startsWith(W.head)).toBe(true);
      expect(pdf.text).toMatch(en ? /OFFER No\. \d{4}-\d{4}-\d{4}-[2-9A-HJ-NP-Z]{4} / : /ПРОПОЗИЦІЯ № \d{4}-\d{4}-\d{4}-[2-9A-HJ-NP-Z]{4} /);
      if (en) expect(pdf.text).not.toContain("№");
      // Номер один на весь документ: під заголовком, в умовах і вгорі кожної наступної сторінки (Р-60).
      const nos = pdf.text.match(NO)!;
      expect(nos).toHaveLength(pages + 1);
      expect(new Set(nos).size).toBe(1);
      expect(pdf.file).toBe(`ALTACO_Commercial_Offer_${nos[0]}.pdf`);
      // Рядки з номером не переносяться: у PDF кожен рядок — окремий запис.
      expect(pdf.pages[0].split("\n")).toContain(`${en ? "No." : "№"} ${nos[0]}`);
      expect(pdf.pages.at(-1)!.split("\n").some((s) => s.includes(nos[0]) && /\d\d\.\d\d\.\d{4}\.$/.test(s))).toBe(true);
      expect(pdf.text).toMatch(W.valid);
      expect(pdf.text).toContain(CLIENT); // довге ім'я переноситься, але не обрізається
      expect(pdf.text).toContain(W.half);
      // Підпис «цілого сляба» — лише в позиції на пів сляба (Р-52).
      for (const f of W.full) expect(count(pdf.text, f.split(":")[0])).toBe(1);
      for (const f of W.full) expect(pdf.text).toContain(f);
      expect(pdf.text).not.toMatch(W.old);
      // Підсумок і умови — один раз, на останній сторінці; суми ті самі, що в заявці.
      expect(count(pdf.text, W.terms)).toBe(1);
      expect(count(pdf.text, W.total)).toBe(1);
      const last = flat(pdf.pages.at(-1)!);
      expect(last.slice(last.indexOf(W.total), last.indexOf(W.terms))).toContain(pdf.total);
      for (const s of pdf.sums) expect(pdf.text).toContain(s);
      pdf.pages.forEach((p, i) => expect(flat(p).endsWith(`${i + 1} / ${pages}`)).toBe(true));
      // Бланк (шапка й орнамент) у файлі один раз + фото.
      if (n < 20) expect(pdf.images).toBe(n + 2);
    });
  }
}

for (const prefix of ["", "/en"]) {
  test(`два КП поспіль за ту саму хвилину: різні номери й назви файлів (Р-60) · ${prefix ? "en" : "uk"}`, async ({ page }) => {
    await page.clock.setFixedTime(new Date(2026, 11, 25, 15, 13));
    const first = await kp(page, [{ id: "cristallo", q: 1 }], { prefix });
    const second = await make(page);
    const no = [first, second].map((pdf) => {
      const nos = new Set(pdf.text.match(NO));
      expect(nos.size).toBe(1);
      const [n] = nos;
      expect(n).toMatch(/^2026-1225-1513-/);
      expect(pdf.file).toBe(`ALTACO_Commercial_Offer_${n}.pdf`);
      return n;
    });
    expect(no[0]).not.toBe(no[1]);
    expect(first.file).not.toBe(second.file);
  });
}

// Кожна кількість — окремий тест, щоб повільний комп'ютер не впирався в ліміт часу (Р-72).
for (const n of [2, 3, 6, 7, 10, 11, 14, 15, 18, 19]) {
  test(`підсумок не лишається сам на сторінці · позицій: ${n} (Р-52)`, async ({ page }) => {
    const pool = ids.filter((id) => !id.startsWith("sm-"));
    const pdf = await kp(page, pool.slice(0, n).map((id) => ({ id, q: 1 })));
    const last = pdf.pages.at(-1)!;
    expect(count(last, "ЦІНА ЗА СЛЯБ"), `позицій: ${n}`).toBeGreaterThan(0);
    expect(count(last, "РАЗОМ З ПДВ")).toBe(1);
    expect(count(pdf.text, "ЦІНА ЗА СЛЯБ")).toBe(n);
  });
}

test("КП без фото: сірий блок замість фото, бланк на місці", async ({ page }) => {
  const pdf = await kp(page, [{ id: "cristallo", q: 1 }, { id: "wild-silk", q: 1 }], { block: "**/photos/**" });
  expect(count(pdf.text, "Фото надасть менеджер ALTACO")).toBe(2);
  expect(pdf.images).toBe(2);
});

test("КП без бланка: формується на білому аркуші з усіма даними", async ({ page }) => {
  const pdf = await kp(page, [{ id: "cristallo", q: 1 }, { id: "wild-silk", q: 1 }], { block: "**/pdf/blank-*" });
  expect(pdf.images).toBe(2);
  expect(pdf.text).toContain("Cristallo");
  expect(pdf.text).toContain(pdf.total);
});
