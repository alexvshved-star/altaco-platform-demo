import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import raw from "../../data/altaco_materials.json" assert { type: "json" };
import { readPdf } from "./pdf-text";

// КП на фірмовому бланку (Р-51): без обкладинки, позиції з великими фото, підсумок і умови один раз.
const ids = (raw as { materials: { id: string; published?: boolean }[] }).materials.filter((m) => m.published).map((m) => m.id);
const HALF = "sm-metropolis-oyster-metropolis-3200";
const LONG = "nero-zimbabwe-flamed-brushed";
const CLIENT = "Товариство з обмеженою відповідальністю «Архітектурно-будівельна компанія Північний Простір», Олександра Константинопольська";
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
  await page.locator("[data-make]").click();
  const dl = page.waitForEvent("download");
  await page.locator("[data-pdf-download]").click({ timeout: 20_000 });
  const pdf = readPdf(readFileSync((await (await dl).path())!));
  return { ...pdf, text: flat(pdf.text), sums, total };
}

for (const lang of ["uk", "en"] as const) {
  const en = lang === "en";
  const prefix = en ? "/en" : "";
  const W = en
    ? { head: "COMMERCIAL OFFER", valid: /VALID UNTIL \d\d\.\d\d\.\d{4} \(14 DAYS\)/, terms: "TERMS OF THE OFFER", total: "TOTAL INCL. VAT", half: "Half a slab: 50% of the price", old: /Summary|WAREHOUSE|\?/ }
    : { head: "КОМЕРЦІЙНА ПРОПОЗИЦІЯ", valid: /ДІЙСНА ДО \d\d\.\d\d\.\d{4} \(14 ДНІВ\)/, terms: "УМОВИ ПРОПОЗИЦІЇ", total: "РАЗОМ З ПДВ", half: "Пів сляба: 50% ціни", old: /Зведення|СКЛАД КИЇВ|\?/ };

  for (const [n, pages] of [[1, 1], [3, 1], [4, 2], [20, 6]]) {
    test(`КП на бланку · ${lang} · позицій: ${n}`, async ({ page }) => {
      const pool = [HALF, LONG, ...ids.filter((id) => id !== HALF && id !== LONG && !id.startsWith("sm-"))];
      const cart = pool.slice(0, n).map((id) => ({ id, q: id === HALF ? 0.5 : 1 }));
      const pdf = await kp(page, cart, { prefix, client: CLIENT });
      expect(pdf.pages).toHaveLength(pages);
      expect(pdf.text.startsWith(W.head)).toBe(true);
      expect(pdf.text).toMatch(/№ \d{4}-\d{4}-\d{4}/);
      expect(pdf.text).toMatch(W.valid);
      expect(pdf.text).toContain(CLIENT); // довге ім'я переноситься, але не обрізається
      expect(pdf.text).toContain(W.half);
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
