// Зручність на телефоні й порожні фільтри (Р-73).
import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const { materials } = JSON.parse(readFileSync(fileURLToPath(new URL("../../data/altaco_materials.json", import.meta.url)), "utf-8")) as
  { materials: { published: boolean; type: string; finish?: string; tags?: string[]; thicknesses_mm?: number[] }[] };
const published = materials.filter((m) => m.published);
const LANGS = [["uk", ""], ["en", "/en"]] as const;
const WIDTHS = [320, 375, 430, 768, 1440];
const HIDDEN = ['[data-role="sort"]', '[data-facet="finish"]', '[data-facet="color"]', '[data-facet="thickness"]'];
const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const more = (page: Page) => page.locator('[data-role="more-filters"]');
const label = { uk: "Ще фільтри", en: "More filters" };

for (const [l, pre] of LANGS) {
  test(`«Ще фільтри»: що видно, кількість, скидання · ${l} (Р-73)`, async ({ page }) => {
    for (const width of [...WIDTHS, 760, 761]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(`${pre}/katalog/`);
      const phone = width <= 760;
      await expect(more(page)).toHaveAttribute("data-ready", "true");
      for (const s of ['[data-facet="quartz"]', '[data-facet="stone"]']) await expect(page.locator(s)).toBeVisible();
      for (const s of HIDDEN) await expect(page.locator(s), `${width} ${s}`).toBeVisible({ visible: !phone });
      await expect(more(page)).toBeVisible({ visible: phone });
      expect(await overflow(page), String(width)).toBeLessThanOrEqual(0);
      if (!phone) continue;
      await expect(more(page)).toHaveText(label[l]);
      await expect(more(page)).toHaveAttribute("aria-expanded", "false");
      await more(page).click();
      await expect(more(page)).toHaveAttribute("aria-expanded", "true");
      for (const s of HIDDEN) await expect(page.locator(s)).toBeVisible();
      // Порядок на екрані: «Кварц», «Камінь», кнопка, решта.
      const ys = await Promise.all(['[data-facet="quartz"]', '[data-facet="stone"]', '[data-role="more-filters"]', ...HIDDEN]
        .map(async (s) => (await page.locator(s).boundingBox())!).map(async (b) => (await b).y * 10000 + (await b).x));
      expect(ys, String(width)).toEqual([...ys].sort((a, b) => a - b));
      expect(await overflow(page), String(width)).toBeLessThanOrEqual(0);
    }
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto(`${pre}/katalog/`);
    await more(page).click();
    await page.locator('[data-facet="stone"]').selectOption("type=marble"); // видимий список не рахується
    await expect(more(page)).toHaveText(label[l]);
    await page.locator('[data-facet="color"]').selectOption("white");
    await expect(more(page)).toHaveText(`${label[l]} (1)`);
    await page.locator('[data-role="sort"]').selectOption("price-asc");
    await expect(more(page)).toHaveText(`${label[l]} (2)`);
    await more(page).click(); // сховані фільтри далі діють і лишаються в кількості
    await expect(page.locator('[data-facet="color"]')).toBeHidden();
    await expect(more(page)).toHaveText(`${label[l]} (2)`);
    await expect(page).toHaveURL(/\?type=marble&color=white&sort=price-asc$/);
    await expect(page.locator(".material-card")).toHaveCount(published.filter((m) => m.type === "marble" && m.tags?.includes("white")).length);
    await page.locator('[data-role="reset"]').click();
    await expect(more(page)).toHaveText(label[l]);
    await expect(page.locator(".material-card")).toHaveCount(published.length);
    await expect(page).toHaveURL(/\/katalog\/$/);
  });

  test(`фільтри: підпис над кнопкою, однакові проміжки між полями й кнопкою · ${l} (Р-76)`, async ({ page }) => {
    const cap = page.locator(".more-box .cap");
    for (const width of [375, 430, 760]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(`${pre}/katalog/`);
      await expect(more(page)).toHaveAttribute("data-ready", "true");
      const at = async (s: string) => (await page.locator(s).boundingBox())!;
      const gap = async (a: string, b: string) => { const x = await at(a), y = await at(b); return y.y - x.y - x.height; };
      const [quartz, stone, button, sort] = ['[data-facet="quartz"]', '[data-facet="stone"]', '[data-role="more-filters"]', '[data-role="sort"]'];
      expect(await overflow(page), String(width)).toBeLessThanOrEqual(0);
      const above = await gap(stone, button);
      // Підпис «Фільтри» — як у «Кварц»: стиль, лівий край, 6 px до рамки.
      await expect(cap).toBeVisible();
      await expect(cap).toHaveText(l === "en" ? "Filters" : "Фільтри");
      await expect(page.getByRole("button", { name: label[l], exact: true })).toBeVisible();
      const look = (s: string) => page.locator(s).evaluate((e) => { const c = getComputedStyle(e); return [c.fontSize, c.color, c.textTransform, c.letterSpacing, c.fontFamily, e.getBoundingClientRect().x, e.getBoundingClientRect().height]; });
      expect(await look(".more-box .cap")).toEqual(await look("#filter-quartz .cap"));
      expect(Math.abs((await gap(".more-box .cap", button)) - 6), String(width)).toBeLessThanOrEqual(0.5);
      expect((await at(button)).x).toBe((await at(quartz)).x);
      await more(page).click();
      expect(await gap(stone, button), String(width)).toBe(above); // відкриття нічого не зсуває
      expect(Math.abs((await gap(button, sort)) - above), String(width)).toBeLessThanOrEqual(1);
      // Від 472 px «Кварц» і «Камінь» стоять поруч в одному ряду, проміжку по вертикалі між ними немає.
      if (width < 472) expect(Math.abs((await gap(quartz, stone)) - above), String(width)).toBeLessThanOrEqual(1);
      else expect((await at(quartz)).y, String(width)).toBe((await at(stone)).y);
      expect(await overflow(page), String(width)).toBeLessThanOrEqual(0);
    }
    for (const width of [761, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      await expect(cap).toBeHidden();
      await expect(more(page)).toBeHidden();
    }
  });

  test(`«Ще фільтри»: блок відкритий, якщо фільтр чи сортування вже в адресі · ${l} (Р-73)`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    for (const [query, open, count] of [["finish=polished", true, 1], ["color=white", true, 1], ["thickness=20", true, 1], ["sort=name", true, 1],
      ["color=white&sort=name", true, 2], ["type=marble", false, 0], ["utm_source=google", false, 0], ["color=green", false, 0]] as const) {
      await page.goto(`${pre}/katalog/?${query}`);
      await expect(more(page)).toHaveAttribute("data-ready", "true");
      await expect(more(page), query).toHaveAttribute("aria-expanded", String(open));
      await expect(more(page), query).toHaveText(count ? `${label[l]} (${count})` : label[l]);
      await expect(page.locator('[data-facet="color"]')).toBeVisible({ visible: open });
    }
    // Повернення з картки: блок знову відкритий, вибір на місці.
    await page.goto(`${pre}/katalog/?color=white`);
    await page.locator(".material-card a").first().click();
    await expect(page.locator('[data-role="slab-price"]')).toBeVisible();
    await page.goBack();
    await expect(page.locator('[data-facet="color"]')).toBeVisible();
    await expect(page.locator('[data-facet="color"]')).toHaveValue("white");
  });

  test(`«Ще фільтри» працюють до завантаження скриптів · ${l} (Р-73)`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    let release = () => {};
    const gate = new Promise<void>((r) => { release = r; });
    await page.route("**/_next/static/**/*.js", async (r) => { await gate; await r.continue(); });
    await page.goto(`${pre}/katalog/`, { waitUntil: "commit" });
    await more(page).click();
    await expect(more(page)).toHaveAttribute("aria-expanded", "true");
    await more(page).click();
    await expect(page.locator('[data-facet="color"]')).toBeHidden();
    await more(page).click();
    await page.locator('[data-facet="color"]').selectOption("white");
    await page.locator('[data-role="sort"]').selectOption("name");
    release();
    await expect(page).toHaveURL(/\?color=white&sort=name$/);
    await expect(more(page)).toHaveText(`${label[l]} (2)`);
    await expect(page.locator('[data-facet="color"]')).toBeVisible();
    await more(page).click(); // один клік — одна зміна
    await expect(more(page)).toHaveAttribute("aria-expanded", "false");
  });

  test(`списки без порожніх варіантів; старе посилання з порожнім варіантом не ламає сторінку · ${l} (Р-73)`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(`${pre}/katalog/`);
    const has: Record<string, (v: string) => number> = {
      finish: (v) => published.filter((m) => m.finish === v).length,
      color: (v) => published.filter((m) => m.tags?.includes(v)).length,
      thickness: (v) => published.filter((m) => m.thicknesses_mm?.map(String).includes(v)).length,
    };
    for (const [key, count] of Object.entries(has)) {
      const options = await page.locator(`[data-facet="${key}"] option:not([value=""])`).evaluateAll((els) => els.map((e) => [(e as HTMLOptionElement).value, e.textContent!]));
      expect(options.length).toBeGreaterThan(0);
      for (const [value, text] of options) {
        expect(count(value), `${key}=${value}`).toBeGreaterThan(0);
        expect(text.endsWith(`(${count(value)})`), text).toBe(true);
      }
      // Жодне наявне значення не загубилося (для кольору — з канонічного списку).
      const all = key === "finish" ? published.map((m) => m.finish!) : key === "thickness" ? published.flatMap((m) => m.thicknesses_mm!.map(String))
        : ["white", "beige", "grey", "dark", "brown", "gold", "green", "blue", "red"].filter((v) => count(v) > 0);
      expect(options.map(([v]) => v).sort()).toEqual([...new Set(all)].sort());
    }
    expect((await page.locator(".filters option").allTextContents()).filter((s) => s.includes("(0)"))).toEqual([]);
    for (const [query, after, n] of [
      ["finish=raw", "", published.length], ["color=green", "", published.length], ["color=red&finish=raw", "", published.length],
      ["type=marble&color=green&sort=name", "?type=marble&sort=name", published.filter((m) => m.type === "marble").length],
      ["utm_source=google&color=red&finish=polished", "?utm_source=google&finish=polished", published.filter((m) => m.finish === "polished").length],
    ] as const) {
      await page.goto(`${pre}/katalog/?${query}`);
      await expect.poll(() => new URL(page.url()).search, { message: query }).toBe(after);
      await expect(page.locator(".material-card")).toHaveCount(n);
    }
    expect(errors).toEqual([]);
  });

  for (const [who, path, burger, menu, bar, max] of [["ALTACO", "/pro-nas/", ".burger", "#menu-mob", ".site-header", 1100], ["Muz Stone", "/muzstone/", ".mz-burger", "#mz-menu", ".mz-header", 1079]] as const) {
    test(`меню ${who}: на всю висоту під шапкою, сторінка не прокручується · ${l} (Р-73)`, async ({ page }) => {
      for (const width of WIDTHS) for (const height of [740, 380]) {
        await page.setViewportSize({ width, height });
        await page.goto(`${pre}${path}`);
        expect(await overflow(page), String(width)).toBeLessThanOrEqual(0);
        await expect(page.locator(burger)).toBeVisible({ visible: width <= max });
        if (width > max) { await expect(page.locator(menu)).toBeHidden(); continue; }
        await page.mouse.move(width / 2, height - 40);
        await page.mouse.wheel(0, 15); // шапка трохи виїхала
        await expect.poll(() => page.evaluate(() => scrollY)).toBe(15);
        // Натискаємо за координатами: click() сам догорнув би сторінку до кнопки.
        const b = (await page.locator(burger).boundingBox())!;
        await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2 + 6);
        await expect(page.locator(menu)).toBeVisible();
        const m = (await page.locator(menu).boundingBox())!, h = (await page.locator(bar).boundingBox())!;
        const where = `${width}×${height}`;
        expect(Math.abs(m.y - (h.y + h.height)), where).toBeLessThanOrEqual(1);
        expect(Math.abs(m.y + m.height - height), where).toBeLessThanOrEqual(1);
        expect(m.width, where).toBe(await page.evaluate(() => document.documentElement.clientWidth));
        expect(await overflow(page), where).toBeLessThanOrEqual(0);
        await page.mouse.wheel(0, 900);
        await page.waitForTimeout(150);
        expect(await page.evaluate(() => scrollY), where).toBe(15);
        // На низькому екрані до останнього пункту можна догортати всередині меню.
        const last = page.locator(`${menu} a`).last();
        await last.scrollIntoViewIfNeeded();
        await expect(last).toBeInViewport({ ratio: 1 });
        await page.keyboard.press("Escape");
        await expect(page.locator(menu)).toBeHidden();
        await page.mouse.wheel(0, 300);
        await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(15);
      }
      // «Контакти»: меню закривається, сторінка переходить до футера.
      await page.setViewportSize({ width: 375, height: 740 });
      await page.goto(`${pre}${path}`);
      await page.locator(burger).click();
      await page.locator(`${menu} a[href="#contacts"]`).click();
      await expect(page.locator(menu)).toBeHidden();
      await expect(page.locator("#contacts")).toBeInViewport();
      // Меню відкрите, а екран став широким: сторінка знову прокручується.
      await page.goto(`${pre}${path}`);
      await page.locator(burger).click();
      await page.setViewportSize({ width: 1440, height: 740 });
      await expect(page.locator(menu)).toBeHidden();
      await page.mouse.wheel(0, 300);
      await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
    });
  }

  test(`меню: пункти й порядок, телефон і комп'ютер · ${l} (Р-73)`, async ({ page }) => {
    const en = l === "en";
    const items = async (s: string) => (await page.locator(s).evaluateAll((els) => els.map((e) => [e.textContent!.trim(), e.getAttribute("href")!])));
    await page.goto(`${pre}/pro-nas/`);
    expect(await items("#menu-mob a")).toEqual([
      [en ? "Catalogue" : "Каталог", `${pre}/katalog/`], [en ? "About us" : "Хто ми", `${pre}/pro-nas/`], [en ? "Design" : "Дизайн", `${pre}/#design`],
      ["Muz Stone", `${pre}/muzstone/`], [en ? "Services" : "Послуги", `${pre}/muzstone/#services`], [en ? "Stone types" : "Види каменю", `${pre}/muzstone/vydy-kamenyu/`],
      [en ? "Production" : "Виробництво", `${pre}/muzstone/vyrobnytstvo/`], [en ? "Collaboration" : "Колаборація", `${pre}/#collaboration`],
      [en ? "Contacts" : "Контакти", "#contacts"], ["UK", "/pro-nas/"], ["EN", "/en/pro-nas/"],
    ]);
    expect((await items(".nav-desk a")).map(([, h]) => h)).toEqual([`${pre}/#collaboration`, `${pre}/muzstone/`, `${pre}/pro-nas/`, `${pre}/katalog/`, `${pre}/#design`, "#contacts", `${pre}/zayavka/`, "/pro-nas/", "/en/pro-nas/"]);
    await expect(page.locator(".nav-mob .cart-link")).toHaveAttribute("href", `${pre}/zayavka/`);
    await page.goto(`${pre}/muzstone/`);
    const mz = (await items("#mz-menu a")).map(([, h]) => h);
    expect(mz.slice(-3)).toEqual(["/muzstone/", "/en/muzstone/", `${pre || ""}/`]);
    expect(mz.slice(0, -3)).toEqual((await items(".mz-nav a")).slice(0, -1).map(([, h]) => h));
  });

  test(`«Заявка»: одна форма, у футері контакти й презентація · ${l} (Р-73)`, async ({ page }) => {
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(`${pre}/zayavka/`);
      await expect(page.locator("form")).toHaveCount(1);
      await expect(page.locator("main + section form")).toBeVisible();
      await expect(page.locator("footer form")).toHaveCount(0);
      for (const s of ['a[download]', 'a[href^="tel:"]', 'a[href^="mailto:"]', 'a[aria-label="Telegram"]']) await expect(page.locator(`footer ${s}`)).toBeVisible();
      expect(await overflow(page), String(width)).toBeLessThanOrEqual(0);
    }
    // На інших сторінках форма у футері лишається, зокрема після переходу із «Заявки».
    await page.locator(`.nav-desk a[href="${pre}/katalog/"]`).click();
    await expect(page.locator("footer form")).toBeVisible();
    for (const p of ["/", "/pro-nas/", "/katalog/duetto/"]) { await page.goto(`${pre}${p}`); await expect(page.locator("footer form")).toHaveCount(1); }
  });
}
