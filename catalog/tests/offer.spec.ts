import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";

for (const lang of ["uk", "en"]) {
  const prefix = lang === "en" ? "/en" : "";
  test(`КП · ${lang} · три матеріали, зміна імені, поширення файлу`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    // Емуляція лише межі Web Share API. Перевіряємо вміст реального файлу до передачі ОС.
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "canShare", { value: (d: ShareData) => d.files?.length === 1 });
      Object.defineProperty(navigator, "share", { value: async (d: ShareData) => {
        if (document.body.dataset.handoff) throw new DOMException("Cancelled", "AbortError");
        const file = d.files![0];
        document.body.dataset.handoff = [file.name, file.type, await file.slice(0, 5).text(), file.size].join("|");
      } });
    });
    for (const id of ["arabescato-classico", "azul-aran", "black-tempest"]) {
      await page.goto(`${prefix}/katalog/${id}/`);
      await page.locator("[data-add]").last().click();
      await expect(page.locator(`.cart-row[data-id="${id}"]`)).toBeVisible();
    }
    const amounts = page.locator("[data-line-total]");
    const euro = (s: string) => Number(s.replace(/[^0-9]/g, ""));
    const initial = (await amounts.allTextContents()).map(euro);
    const qty = page.locator("[data-q]").first();
    await qty.fill("3");
    await qty.blur();
    await expect(page.locator("[data-slabs]")).toHaveText("5");
    const expected = [3 * initial[0], initial[1], initial[2]];
    expect((await amounts.allTextContents()).map(euro)).toEqual(expected);
    expect(euro(await page.locator("[data-total]").innerText())).toBe(expected.reduce((a, b) => a + b));
    await page.locator("[data-make]").click();
    const download = page.waitForEvent("download");
    await page.locator("[data-pdf-download]").click({ timeout: 20_000 });
    const file = await download;
    const bytes = readFileSync((await file.path())!);
    expect(bytes.subarray(0, 5).toString()).toBe("%PDF-");
    await page.locator("[data-pdf-share]").click();
    await expect(page.locator("body")).toHaveAttribute("data-handoff",
      `${file.suggestedFilename()}|application/pdf|%PDF-|${bytes.length}`);
    const status = page.locator("[data-pdf] [role=status]");
    await expect(status).toBeVisible();
    await page.locator("[data-pdf-share]").click();
    await expect(status).toHaveCount(0);
    await expect(page.locator("[data-pdf-download]")).toBeVisible();
    await page.locator("main + section input[name=name]").fill("ALTACO");
    await expect(page.locator("[data-pdf]")).toBeHidden();
    await qty.fill("2");
    await qty.blur();
    await expect(page.locator("[data-pdf-status]")).toContainText(lang === "en" ? "Build the PDF again" : "Сформуйте PDF повторно");
  });

  test(`Заявка · ${lang} · форми кількості й нейтральний вступ (Р-46)`, async ({ page }) => {
    const en = lang === "en";
    await page.goto(`${prefix}/zayavka/`);
    await expect(page.locator("main .lead")).toHaveText(en
      ? "Add materials from the catalogue, set the quantity you need, and we will prepare a commercial offer."
      : "Додайте матеріали з каталогу, вкажіть потрібну кількість, і ми підготуємо комерційну пропозицію.");
    await page.goto(`${prefix}/katalog/duetto-kusok/`);
    await page.locator("[data-add]").last().click();
    await expect(page.locator("[data-pieces] + .u")).toHaveText(en ? "PIECE" : "ШМАТОК");
    await expect(page.locator("[data-slabs]")).toHaveCount(0);
    await page.goto(`${prefix}/katalog/carbon-grey-kusok/`);
    await page.locator("[data-add]").last().click();
    await expect(page.locator("[data-pieces] + .u")).toHaveText(en ? "PIECES" : "ШМАТКИ");
    await page.goto(`${prefix}/katalog/sm-caledonia-silk-3200/`);
    await page.locator("[data-add]").last().click();
    await expect(page.locator("[data-slabs]")).toHaveText(en ? "0.5" : "0,5");
    await expect(page.locator("[data-slabs] + .u")).toHaveText(en ? "SLABS" : "СЛЯБА");
    const sm = page.locator('.cart-row[data-id="sm-caledonia-silk-3200"] [data-q]');
    await sm.fill("1");
    await sm.blur();
    await expect(page.locator("[data-slabs] + .u")).toHaveText(en ? "SLAB" : "СЛЯБ");
  });

  test(`Презентація · ${lang} · повний PDF`, async ({ page }) => {
    await page.goto(`${prefix}/`);
    const downloading = page.waitForEvent("download");
    await page.locator('footer a[download]').click();
    const file = await downloading;
    expect(file.suggestedFilename()).toBe(`ALTACO_presentation_${lang}.pdf`);
    const pdf = readFileSync((await file.path())!);
    expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
    expect(pdf.subarray(-20).toString()).toContain("%%EOF");
  });
}
