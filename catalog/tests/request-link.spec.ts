import { expect, test, type Page } from "@playwright/test";
import raw from "../../data/altaco_materials.json" assert { type: "json" };

// Готова заявка за посиланням ?items= (Р-79).
type Line = { id: string; q: number };
const KEY = "altaco.request.v1";
const ids = (raw as { materials: { id: string; published?: boolean }[] }).materials.filter((m) => m.published).map((m) => m.id);
const saved = (page: Page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? "[]") as Line[], KEY);
const notes = (page: Page) => page.locator("[data-link-notes]");
const choice = (page: Page) => page.locator("[data-link-choice]");

async function open(page: Page, query: string, mine: Line[] = [], prefix = "") {
  await page.goto("/zayavka/");
  await page.evaluate(([k, c]) => localStorage.setItem(k, c), [KEY, JSON.stringify(mine)]);
  await page.goto(`${prefix}/zayavka/?${query}`);
}

test("порожня заявка заповнюється, з адреси зникає лише items", async ({ page }) => {
  await open(page, "utm_source=ai%20chat&items=azul-macauba:1,calacatta-gold:2,sm-trevi-silk-3300&utm_medium=x");
  await expect(page.locator(".cart-row")).toHaveCount(3);
  await expect(page).toHaveURL(/\/zayavka\/\?utm_source=ai%20chat&utm_medium=x$/);
  expect(await saved(page)).toEqual([{ id: "azul-macauba", q: 1 }, { id: "calacatta-gold", q: 2 }, { id: "sm-trevi-silk-3300", q: 0.5 }]);
  await expect(choice(page)).toHaveCount(0);
  await expect(notes(page)).toBeEmpty();
  // Подальша робота зі сторінкою не повертає items в адресу.
  await page.locator('[data-id="azul-macauba"] [data-remove]').click();
  await expect(page.locator(".cart-row")).toHaveCount(2);
  expect(page.url()).not.toContain("items");
});

test("непорожня заявка: вибір переживає оновлення, «Замінити»", async ({ page }) => {
  const mine = [{ id: "wild-silk", q: 3 }];
  await open(page, "items=azul-macauba:2", mine);
  await expect(choice(page)).toBeVisible();
  expect(await saved(page)).toEqual(mine);
  await page.reload();
  await expect(choice(page)).toBeVisible();
  await page.getByRole("button", { name: "Замінити", exact: true }).click();
  await expect(choice(page)).toHaveCount(0);
  await expect(page).toHaveURL(/\/zayavka\/$/);
  expect(await saved(page)).toEqual([{ id: "azul-macauba", q: 2 }]);
});

test("непорожня заявка: «Add to mine» лишає свою кількість і межу 20", async ({ page }) => {
  const rest = ids.filter((id) => !["azul-macauba", "calacatta-gold"].includes(id));
  const mine = [{ id: "azul-macauba", q: 3 }, ...rest.slice(0, 18).map((id) => ({ id, q: 1 }))];
  await open(page, `items=azul-macauba:1,${rest[18]}:1,calacatta-gold:1`, mine, "/en");
  await page.getByRole("button", { name: "Add to mine", exact: true }).click();
  await expect(notes(page)).toContainText("not added: Calacatta Gold.");
  await expect(page).toHaveURL(/\/en\/zayavka\/$/);
  expect(await saved(page)).toEqual([...mine, { id: rest[18], q: 1 }]);
});

test("хибний id і кількість пропускаються; без придатних заявка не змінюється", async ({ page }) => {
  await open(page, "items=no-such:1,constructor:1,azul-macauba:0,calacatta-gold:-1,duetto:abc,wild-silk:1");
  await expect(notes(page)).toContainText("Пропущено позицій із посилання: 5.");
  expect(await saved(page)).toEqual([{ id: "wild-silk", q: 1 }]);
  await page.goto("/zayavka/?items=no-such:1");
  await expect(notes(page)).toContainText("немає матеріалів");
  await expect(choice(page)).toHaveCount(0);
  await expect(page).toHaveURL(/\/zayavka\/$/);
  expect(await saved(page)).toEqual([{ id: "wild-silk", q: 1 }]);
});

test("кількість округлюється вгору до кроку матеріалу", async ({ page }) => {
  await open(page, "items=azul-macauba:0.5,sm-trevi-silk-3300:1.3,calacatta-gold:2");
  await expect(notes(page)).toContainText("Кількість округлено вгору до найближчої можливої: Azul Macauba, Trevi.");
  expect(await saved(page)).toEqual([{ id: "azul-macauba", q: 1 }, { id: "sm-trevi-silk-3300", q: 1.5 }, { id: "calacatta-gold", q: 2 }]);
});

test("дублікат, зокрема старий і новий id: перше придатне входження", async ({ page }) => {
  await open(page, "items=duetto:0,duetto-kusok:2,duetto:5");
  await expect(notes(page)).toContainText("Пропущено позицій із посилання: 2.");
  await expect(page.locator(".cart-row")).toHaveCount(1);
  expect(await saved(page)).toEqual([{ id: "duetto", q: 2 }]);
});
