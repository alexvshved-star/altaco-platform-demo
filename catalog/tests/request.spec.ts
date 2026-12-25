import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import raw from "../../data/altaco_materials.json" assert { type: "json" };

// Помилки заявки з рев'ю 25.12.2026 (Р-48).
const ids = (raw as { materials: { id: string; published?: boolean }[] }).materials.filter((m) => m.published).map((m) => m.id);

async function openWith(page: Page, cart: { id: string; q: number }[]) {
  await page.goto("/zayavka/");
  await page.evaluate((c) => localStorage.setItem("altaco.request.v1", JSON.stringify(c)), cart);
  await page.reload();
  await expect(page.locator(".cart-row")).toHaveCount(cart.length);
}

for (const lang of ["uk", "en"]) {
  test(`21-й матеріал: пояснення замість мовчазної втрати · ${lang}`, async ({ page }) => {
    const prefix = lang === "en" ? "/en" : "";
    await openWith(page, ids.slice(0, 20).map((id) => ({ id, q: 1 })));
    await page.goto(`${prefix}/katalog/${ids[20]}/`);
    await page.locator("[data-add]").last().click();
    await expect(page.locator("[data-add-fail]")).toContainText("20");
    await expect(page).toHaveURL(new RegExp(`/katalog/${ids[20]}/`));
    // Матеріал, що вже є в заявці, відкриває її й тоді, коли вона повна.
    await page.goto(`${prefix}/katalog/${ids[0]}/`);
    await page.locator("[data-add]").last().click();
    await expect(page).toHaveURL(/\/zayavka\/?$/);
  });
}

test("сховище браузера недоступне: пояснення й пошта", async ({ page }) => {
  await page.addInitScript(() => { Storage.prototype.setItem = () => { throw new DOMException("denied"); }; });
  await page.goto("/katalog/wild-silk/");
  await page.locator("[data-add]").last().click();
  await expect(page.locator("[data-add-fail] a")).toHaveAttribute("href", /^mailto:/);
});

test("лист розрізняє матеріали з однаковою назвою", async ({ page }) => {
  await openWith(page, ["sm-trevi-polished-3300", "sm-trevi-silk-3300"].map((id) => ({ id, q: 1 })));
  await page.locator("main + section button[type=submit]").click();
  const mail = decodeURIComponent((await page.locator('[data-role="mail-prepared"]').getAttribute("data-mailto"))!);
  expect(mail).toContain("1. Trevi, полірований, 3300 × 1650 × 20 мм: 1 сл.");
  expect(mail).toContain("2. Trevi, sm шовк (матовий), 3300 × 1650 × 20 мм: 1 сл.");
});

test("дві Carbon Grey розрізняються розміром у заявці й листі (Р-49)", async ({ page }) => {
  await openWith(page, ["carbon-grey", "carbon-grey-3350"].map((id) => ({ id, q: 1 })));
  await expect(page.locator('[data-id="carbon-grey"] .info')).toContainText("3370 × 1910 × 20 мм");
  await expect(page.locator('[data-id="carbon-grey-3350"] .info')).toContainText("3350 × 1150 × 20 мм");
  await page.locator("main + section button[type=submit]").click();
  const mail = decodeURIComponent((await page.locator('[data-role="mail-prepared"]').getAttribute("data-mailto"))!);
  expect(mail).toMatch(/1\. Carbon Grey, .*3370 × 1910 × 20 мм: 1 сл\./);
  expect(mail).toMatch(/2\. Carbon Grey, .*3350 × 1150 × 20 мм: 1 сл\./);
});

test("заявка зі старими id: матеріали на місці, невідомий id не ламає сторінку (Р-50)", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/zayavka/");
  await page.evaluate((c) => localStorage.setItem("altaco.request.v1", JSON.stringify(c)), [
    { id: "duetto-kusok", q: 1 }, { id: "azul-aran-2026", q: 2 }, { id: "azul-aran-3570", q: 5 },
    { id: "nero-zimbabwe-na-2022", q: 1 }, { id: "no-such-material", q: 1 }, { id: "constructor", q: 1 },
  ]);
  await page.reload();
  await expect(page.locator(".cart-row")).toHaveCount(3);
  expect(await page.locator(".cart-row").evaluateAll((r) => r.map((e) => e.getAttribute("data-id")))).toEqual(["duetto", "azul-aran-3570", "nero-zimbabwe-levigato"]);
  await expect(page.locator('[data-id="azul-aran-3570"] [data-q]')).toHaveValue("2");
  // Зміна кількості зберігає вже нові id.
  await page.locator('[data-id="duetto"] [data-q]').fill("2");
  await page.locator('[data-id="duetto"] [data-q]').press("Tab");
  await expect.poll(() => page.evaluate(() => localStorage.getItem("altaco.request.v1"))).toContain('"id":"duetto","q":2');
  expect(errors).toEqual([]);
});

test("фото не завантажилось: КП усе одно формується", async ({ page }) => {
  await openWith(page, [{ id: "cristallo", q: 1 }, { id: "wild-silk", q: 1 }]);
  await page.route("**/photos/cristallo/**", (r) => r.abort());
  await page.locator("[data-make]").click();
  const dl = page.waitForEvent("download");
  await page.locator("[data-pdf-download]").click({ timeout: 20_000 });
  expect(readFileSync((await (await dl).path())!).subarray(0, 5).toString()).toBe("%PDF-");
});

test("стрілки міняють кількість кілька разів поспіль, фокус лишається", async ({ page }) => {
  await openWith(page, [{ id: "wild-silk", q: 1 }, { id: "sm-trevi-silk-3300", q: 0.5 }]);
  const [whole, half] = [page.locator("[data-q]").first(), page.locator("[data-q]").last()];
  await whole.focus();
  for (const v of ["2", "3", "4"]) { await page.keyboard.press("ArrowUp"); await expect(whole).toHaveValue(v); await expect(page.locator("[data-slabs]")).toHaveText(`${v},5`); }
  await expect(whole).toBeFocused();
  await half.focus();
  await page.keyboard.press("ArrowUp"); await page.keyboard.press("ArrowUp");
  await expect(half).toHaveValue("1.5");
  // Недопустиме значення повертається до мінімуму.
  await whole.fill("-3"); await whole.blur();
  await expect(whole).toHaveValue("1");
});
