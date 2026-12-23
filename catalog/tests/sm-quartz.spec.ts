import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";

const raw = JSON.parse(readFileSync(new URL("../../data/altaco_materials.json", import.meta.url), "utf8"));
type Quartz = {
  type: string; published: boolean; id: string; price_eur_m2: number;
  slab_size_mm: { h: number; w: number }; slab_groups: { price_eur_slab: number }[];
};
const sm: Quartz[] = raw.materials.filter((item: Quartz) => item.type === "sm-quartz" && item.published);
for (const lang of ["uk", "en"]) {
  test(`SM Quartz · ${lang} · ціна за м² і за сляб, точна роздрібна ціна в заявці`, async ({ page }) => {
    test.setTimeout(90_000);
    const prefix = lang === "en" ? "/en" : "";
    const fmt = new Intl.NumberFormat(lang === "en" ? "en-GB" : "uk-UA", { maximumFractionDigits: 0 });
    expect(sm.length).toBeGreaterThan(0);
    for (const item of sm) {
      const { h, w } = item.slab_size_mm;
      const slab = item.slab_groups[0].price_eur_slab;
      expect(item.price_eur_m2).toEqual(Number((slab * 1e6 / (h * w)).toFixed(2)));
      await page.goto(`${prefix}/katalog/${item.id}/`);
      await expect(page.locator('[data-role="price"]')).toContainText(fmt.format(item.price_eur_m2));
      await expect(page.locator('[data-role="slab-price"]')).toHaveText("€" + fmt.format(slab));
      await page.locator("[data-add]").last().click();
      await expect(page.locator("[data-line-total]")).toHaveText("€" + fmt.format(slab / 2));
      const qty = page.locator("[data-q]");
      await qty.fill("1");
      await qty.blur();
      await expect(page.locator("[data-total]")).toHaveText("€" + fmt.format(slab));
      await page.locator("[data-remove]").click();
      await expect(page.locator("[data-empty]")).toBeVisible();
    }
  });
}
