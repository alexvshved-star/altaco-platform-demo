import { expect, test } from "@playwright/test";
import raw from "../../data/altaco_materials.json" assert { type: "json" };
import { CATEGORIES } from "../src/lib/categories";

// Сторінки категорій (Р-80).
const published = (raw as { materials: { id: string; type: string; line: string; published?: boolean }[] }).materials.filter((m) => m.published);

test("сторінки категорій: камені, canonical, вибране в списку й перехід фільтра", async ({ page, request }) => {
  for (const pre of ["", "/en"]) for (const c of CATEGORIES) {
    const html = await (await request.get(`${pre}/katalog/${c.slug}/`)).text(); // ще без скриптів
    const [key, value] = c.group.split("=") as ["type" | "line", string];
    const want = published.filter((m) => m[key] === value).map((m) => m.id).sort();
    expect([...html.matchAll(/<article[^>]*data-id="([^"]+)"/g)].map((m) => m[1]).sort(), c.slug).toEqual(want);
    expect(html).toMatch(new RegExp(`<link rel="canonical" href="https?://[^"]+${pre}/katalog/${c.slug}/"`));
    expect(html).toMatch(new RegExp(`<option value="${c.group}" selected=""`));
  }
  // Обробка діє в межах сторінки, «Камінь» веде до каталогу разом із нею та рекламною міткою.
  await page.goto("/katalog/marmur/?utm_source=x");
  await page.locator('[data-facet="finish"]').selectOption("polished");
  await expect(page).toHaveURL(/\/katalog\/marmur\/\?utm_source=x&finish=polished$/);
  await page.locator('[data-facet="stone"]').selectOption("type=granite");
  await expect(page).toHaveURL(/\/katalog\/\?utm_source=x&type=granite&finish=polished$/);
  await expect(page.locator('[data-facet="stone"]')).toHaveValue("type=granite");
  await page.goBack();
  await expect(page).toHaveURL(/\/katalog\/marmur\/\?utm_source=x&finish=polished$/);
  await expect(page.locator('[data-facet="stone"]')).toHaveValue("type=marble");
  await page.locator('[data-role="reset"]').click();
  await expect(page).toHaveURL(/\/katalog\/\?utm_source=x$/);
  await expect(page.locator(".material-card")).toHaveCount(published.length);
});
