import { test, expect } from "@playwright/test";
import { mkdirSync, statSync, readFileSync } from "node:fs";
import rawMaterials from "../../data/altaco_materials.json" assert { type: "json" };

// КП у PDF за зразком NEURICA (Р-31): сторінка матеріалу → «Замовити» додає в заявку →
// /zayavka/ → «Сформувати КП в PDF» → блок «Переглянути / Завантажити PDF / Поділитися PDF».
const OUT = "test-results/pdf";
type Raw = { id: string; published?: boolean; stock_location?: string };
const inStock = (rawMaterials as { materials: Raw[] }).materials
  .filter((m) => m.published !== false && m.stock_location && m.stock_location !== "on_order")
  .map((m) => m.id);

async function addAndOpen(page: import("@playwright/test").Page, id: string) {
  await page.goto(`/katalog/${id}`);
  await page.locator("[data-add]").last().click();
  await expect(page).toHaveURL(/\/zayavka\/?$/);
}

for (const id of inStock) {
  test(`КП у PDF формується й завантажується: ${id}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await addAndOpen(page, id);
    await page.locator("[data-make]").click();
    await expect(page.locator("[data-pdf]")).toBeVisible({ timeout: 20_000 });
    await expect(page.locator("[data-pdf-filename]")).toHaveText(/^ALTACO_Commercial_Offer_\d{4}-\d{4}-\d{4}-[2-9A-HJ-NP-Z]{4}\.pdf$/);
    const dl = page.waitForEvent("download", { timeout: 20_000 });
    await page.locator("[data-pdf-download]").click();
    const download = await dl;
    mkdirSync(OUT, { recursive: true });
    const path = `${OUT}/${id}.pdf`;
    await download.saveAs(path);
    expect(readFileSync(path).subarray(0, 5).toString("latin1")).toBe("%PDF-");
    expect(statSync(path).size).toBeGreaterThan(10_000);
    expect(errors).toEqual([]);
  });
}

test("сума позиції = сляби × ціна сляба; зміна кількості скидає готовий PDF", async ({ page }) => {
  await addAndOpen(page, "arabescato-classico");
  await page.locator("[data-make]").click();
  await expect(page.locator("[data-pdf]")).toBeVisible({ timeout: 20_000 });
  const qty = page.locator(".cart-row [data-q]");
  await qty.fill("3");
  await qty.dispatchEvent("change");
  // 2,55 × 1,66 = 4,23 м² × €380 → €1 610 за сляб; 3 сляби → €4 830.
  await expect(page.locator("[data-line-total]")).toContainText("4 830");
  await expect(page.locator("[data-pdf]")).toBeHidden();
  await expect(page.locator("[data-pdf-status]")).toContainText("Сформуйте PDF повторно");
});
