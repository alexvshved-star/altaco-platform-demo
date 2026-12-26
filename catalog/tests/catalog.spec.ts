// Smoke-тести acceptance-чеклісту.
// Очікування рахуються з КОНТРАКТУ даних, не з фікстур: тест читає той самий JSON.
import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { MATERIAL_EN } from "../src/i18n/materials.en";

interface RawMaterial {
  id: string;
  name: string;
  type: string;
  line: string;
  finish?: string;
  price_eur_m2: number;
  tags?: string[];
  thicknesses_mm?: number[];
  published: boolean;
  description?: string;
  slab_size_mm?: { w: number; h: number };
}

const contract = JSON.parse(
  readFileSync(fileURLToPath(new URL("../../data/altaco_materials.json", import.meta.url)), "utf-8"),
) as { materials: RawMaterial[]; lines: { id: string; name: string }[] };

// Production preview: SHOW_DRAFTS примусово false → рівно published.
const published = contract.materials.filter((m) => m.published === true);
const unpublished = contract.materials.filter((m) => m.published !== true);

// Єдине джерело очікуваного формату ціни — дзеркало src/lib/format.ts.
const PRICE_ON_REQUEST = "Ціна за запитом";

function expectedGridPrice(m: RawMaterial): string {
  // Одинична ціна (без slab_groups) → звичайний формат, як у картці й макеті.
  if (!m.price_eur_m2 || m.price_eur_m2 <= 0) return PRICE_ON_REQUEST;
  return `€${new Intl.NumberFormat("uk-UA", { maximumFractionDigits: 0 }).format(m.price_eur_m2)} / м²`;
}
function expectedCardPrice(m: RawMaterial): string {
  if (!m.price_eur_m2 || m.price_eur_m2 <= 0) return PRICE_ON_REQUEST;
  return `€${new Intl.NumberFormat("uk-UA", { maximumFractionDigits: 0 }).format(m.price_eur_m2)} / м²`;
}

// Списки «Кварц» і «Камінь» (Р-62): пункт → підписи UK/EN і умова за контрактом.
const natural = (m: RawMaterial) => m.line !== "santa-margherita" && !m.type.startsWith("sm-");
const LISTS: { list: "quartz" | "stone"; value: string; uk: string; en: string; has: (m: RawMaterial) => boolean }[] = [
  { list: "quartz", value: "line=santa-margherita", uk: "SM Quartz", en: "SM Quartz", has: (m) => m.line === "santa-margherita" },
  { list: "stone", value: "stone=natural", uk: "Увесь натуральний камінь", en: "All natural stone", has: natural },
  { list: "stone", value: "line=bagnara-selection", uk: "Bagnara Selection", en: "Bagnara Selection", has: (m) => m.line === "bagnara-selection" },
  { list: "stone", value: "line=italian-stone", uk: "Italian Stone", en: "Italian Stone", has: (m) => m.line === "italian-stone" },
  { list: "stone", value: "type=marble", uk: "Мармур", en: "Marble", has: (m) => m.type === "marble" },
  { list: "stone", value: "type=quartzite", uk: "Кварцит", en: "Quartzite", has: (m) => m.type === "quartzite" },
  { list: "stone", value: "type=granite", uk: "Граніт", en: "Granite", has: (m) => m.type === "granite" },
  { list: "stone", value: "type=travertine", uk: "Травертин", en: "Travertine", has: (m) => m.type === "travertine" },
];

test.describe("Каталог", () => {
  test("рендерить рівно стільки карток, скільки published у JSON", async ({ page }) => {
    await page.goto("/katalog/");
    await expect(page.locator(".material-card")).toHaveCount(published.length);
    await expect(page.locator('[data-role="count"]')).toContainText(String(published.length));
  });

  test("порядок за замовчуванням: натуральний камінь, потім Santa Margherita; однаковий UK і EN (Р-49)", async ({ page }) => {
    const lineOf = new Map(published.map((m) => [m.id, m.line]));
    const read = () => page.locator(".material-card").evaluateAll((els) => els.map((e) => e.getAttribute("data-id")!));
    await page.goto("/katalog/");
    const uk = await read();
    expect(uk.slice(0, 5)).toEqual(["azul-macauba", "arabescato-classico", "black-tempest", "black-tempest-polished", "brown-silk"]);
    const firstSm = uk.findIndex((id) => lineOf.get(id) === "santa-margherita");
    expect(uk.slice(firstSm).every((id) => lineOf.get(id) === "santa-margherita")).toBe(true);
    // Після сортування «За замовчуванням» повертає той самий порядок.
    await page.locator('[data-role="sort"]').selectOption("price-asc");
    expect(await read()).not.toEqual(uk);
    await page.locator('[data-role="sort"]').selectOption("");
    expect(await read()).toEqual(uk);
    await page.goto("/en/katalog/");
    expect(await read()).toEqual(uk);
  });

  test("картки: розмір у кожного каменю, немає двох однакових за назвою, обробкою й розміром (Р-50)", async ({ page }) => {
    for (const pre of ["", "/en"]) {
      const mm = pre ? "mm" : "мм";
      await page.goto(`${pre}/katalog/`);
      const cards = await page.locator(".material-card").evaluateAll((els) =>
        els.map((e) => ({ id: e.getAttribute("data-id")!, name: e.querySelector(".name")!.textContent!, meta: e.querySelector(".meta")!.textContent!.replaceAll("\u00a0", " ") })));
      expect(cards).toHaveLength(published.length);
      for (const c of cards) {
        const m = published.find((x) => x.id === c.id)!;
        expect(c.name).toBe(m.name);
        expect(c.meta.endsWith(` · ${m.slab_size_mm!.h} × ${m.slab_size_mm!.w} × ${m.thicknesses_mm!.join("/")} ${mm}`), `${c.id}: ${c.meta}`).toBe(true);
      }
      const keys = cards.map((c) => `${c.name} | ${c.meta}`);
      expect(keys.filter((k, i) => keys.indexOf(k) !== i)).toEqual([]);
    }
  });

  test("заголовки сторінок різні; для однакових назв — з обробкою й розміром (Р-50)", async ({ request }) => {
    for (const pre of ["", "/en"]) {
      const titles = new Map<string, string>();
      for (const m of published) {
        const html = await (await request.get(`${pre}/katalog/${m.id}/`)).text();
        titles.set(m.id, html.match(/<title>([^<]+)</)![1]);
      }
      expect(new Set(titles.values()).size).toBe(published.length);
      expect(titles.get("carbon-grey-3350")).toContain(pre ? "Carbon Grey, honed (levigato), 3350 × 1150 × 20 mm" : "Carbon Grey, матовий (levigato / honed), 3350 × 1150 × 20 мм");
      expect(titles.get("cristallo")).toMatch(/^Cristallo — /);
    }
  });

  test("кожен фільтр звужує видачу; комбінація = перетин; скинути повертає все", async ({ page }) => {
    await page.goto("/katalog/");
    const visibleCards = page.locator('.material-card:not([style*="display: none"])');

    const facets = await page.locator("[data-facet]").all();
    expect(facets.length).toBeGreaterThan(0);

    for (const facet of facets) {
      const key = (await facet.getAttribute("data-facet"))!;
      const options = await facet.locator("option:not([value=''])").all();
      for (const opt of options) {
        const value = (await opt.getAttribute("value"))!;
        await facet.selectOption(value);
        // очікування з контракту: скільки published мають це значення фасета
        const COLOR_KEYS = ["white", "beige", "grey", "dark", "brown", "gold", "green", "blue", "red"];
        const expected = published.filter((m) => {
          const raw =
            key === "quartz" || key === "stone" ? LISTS.filter((o) => o.list === key && o.has(m)).map((o) => o.value)
            : key === "finish" ? (m.finish ? [m.finish] : [])
            : key === "color" ? (m.tags ?? []).filter((tg) => COLOR_KEYS.includes(tg))
            : key === "thickness" ? (m.thicknesses_mm ?? []).map(String)
            : [];
          return raw.includes(value);
        }).length;
        await expect(visibleCards).toHaveCount(expected);
        expect(expected).toBeLessThanOrEqual(published.length);
      }
      await facet.selectOption("");
    }

    // Комбінація двох фасетів = перетин
    const m0 = published[0];
    await page.locator('[data-facet="stone"]').selectOption(`type=${m0.type}`);
    await page.locator('[data-facet="finish"]').selectOption(m0.finish!);
    const intersection = published.filter((m) => m.type === m0.type && m.finish === m0.finish).length;
    await expect(visibleCards).toHaveCount(intersection);

    // Скинути → все повертається
    await page.locator('[data-role="reset"]').click();
    await expect(visibleCards).toHaveCount(published.length);
    await expect(page.locator('[data-role="count"]')).toContainText(String(published.length));
  });

  for (const [l, pre] of [["uk", ""], ["en", "/en"]] as const) for (const width of [1280, 375]) {
    test(`«Кварц» і «Камінь»: кожен пункт, лічильник, взаємне скидання · ${l} · ${width}px (Р-62)`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(`${pre}/katalog/`);
      const cards = page.locator(".material-card");
      const sel = (k: string) => page.locator(`[data-facet="${k}"]`);
      const en = l === "en";
      // Підписи й місце: одразу після сортування.
      expect((await page.locator(".filters .cap").allTextContents()).slice(1, 3)).toEqual(en ? ["Quartz", "Stone"] : ["Кварц", "Камінь"]);
      for (const list of ["quartz", "stone"] as const) {
        const first = list === "quartz" ? "Santa Margherita" : en ? "Natural stone" : "Натуральний камінь";
        const want = LISTS.filter((o) => o.list === list).map((o) => [o[l], published.filter(o.has).length] as const).filter(([, n]) => n > 0);
        expect(await sel(list).locator("option").allTextContents()).toEqual([first, ...want.map(([label, n]) => `${label} (${n})`)]);
        await expect(sel(list)).toHaveValue("");
      }
      await expect(cards).toHaveCount(published.length);
      const ids = async () => (await cards.evaluateAll((els) => els.map((e) => e.getAttribute("data-id")!))).sort();
      for (const o of LISTS) {
        const other = o.list === "quartz" ? "stone" : "quartz";
        await sel(other).selectOption({ index: 1 });
        await sel(o.list).selectOption(o.value);
        await expect(sel(other)).toHaveValue("");
        await expect(page).toHaveURL(new RegExp(`/katalog/\\?${o.value}$`));
        const want = published.filter(o.has).map((m) => m.id).sort();
        await expect(cards).toHaveCount(want.length);
        expect(await ids()).toEqual(want);
      }
      await page.locator('[data-role="reset"]').click();
      for (const list of ["quartz", "stone"]) await expect(sel(list)).toHaveValue("");
      await expect(cards).toHaveCount(published.length);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    });
  }

  test("«Виробники»: прапор і назва країни в одному рядку на телефоні, каталог і головна (Р-62)", async ({ page }) => {
    for (const width of [375, 360, 320]) for (const path of ["/", "/katalog/", "/en/", "/en/katalog/"]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      await expect(page.locator(".producers > span").first()).toHaveText(path.startsWith("/en") ? "Producers:" : "Виробники:");
      const rows = await page.locator(".producer").evaluateAll((els) => els.map((e) =>
        [...e.children].map((c) => { const b = c.getBoundingClientRect(); return b.top + b.height / 2; })));
      expect(rows).toHaveLength(2);
      for (const [flag, name] of rows) expect(Math.abs(flag - name), `${path} ${width}`).toBeLessThan(4);
    }
  });

  test("старі посилання вибирають пункт у своєму списку; line важливіший за type; мітки лишаються (Р-62)", async ({ page }) => {
    for (const pre of ["", "/en"]) for (const [query, quartz, stone, after] of [
      ["type=sm-quartz", "line=santa-margherita", "", "line=santa-margherita"],
      ["line=santa-margherita", "line=santa-margherita", "", "line=santa-margherita"],
      ["type=sm-quartz&line=santa-margherita", "line=santa-margherita", "", "line=santa-margherita"],
      ["line=bagnara-selection", "", "line=bagnara-selection", "line=bagnara-selection"],
      ["line=italian-stone", "", "line=italian-stone", "line=italian-stone"],
      ["type=marble", "", "type=marble", "type=marble"],
      ["type=quartzite", "", "type=quartzite", "type=quartzite"],
      ["type=granite", "", "type=granite", "type=granite"],
      ["type=travertine", "", "type=travertine", "type=travertine"],
      ["stone=natural", "", "stone=natural", "stone=natural"],
      ["type=marble&line=bagnara-selection", "", "line=bagnara-selection", "line=bagnara-selection"],
      ["utm_source=google&type=sm-quartz&line=italian-stone", "", "line=italian-stone", "utm_source=google&line=italian-stone"],
      ["type=no-such", "", "", ""],
    ]) {
      await page.goto(`${pre}/katalog/?${query}`);
      await expect.poll(() => new URL(page.url()).search, { message: query }).toBe(after ? `?${after}` : "");
      await expect(page.locator('[data-facet="quartz"]')).toHaveValue(quartz);
      await expect(page.locator('[data-facet="stone"]')).toHaveValue(stone);
      const chosen = LISTS.find((o) => o.value === (quartz || stone));
      await expect(page.locator(".material-card")).toHaveCount(published.filter(chosen?.has ?? (() => true)).length);
    }
  });

  // Скрипти затримано: діє останній вибір, навіть якщо фокус уже не на списку (Р-62, Р-72).
  for (const l of ["uk", "en"] as const) for (const blur of [false, true]) for (const [first, second] of [["stone", "quartz"], ["quartz", "stone"]] as const) {
    test(`вибір в обох списках до завантаження скриптів: ${first} → ${second}${blur ? ", фокус втрачено" : ""} · ${l} (Р-72)`, async ({ page }) => {
      const value = { stone: "type=marble", quartz: "line=santa-margherita" };
      let release = () => {};
      const gate = new Promise<void>((r) => { release = r; });
      await page.route("**/_next/static/**/*.js", async (r) => { await gate; await r.continue(); });
      await page.goto(`${l === "en" ? "/en" : ""}/katalog/`, { waitUntil: "commit" });
      const sel = (k: string) => page.locator(`[data-facet="${k}"]`);
      await sel(first).focus();
      await sel(first).selectOption(value[first]);
      await sel(second).focus();
      await sel(second).selectOption(value[second]);
      await expect(sel(first)).toHaveValue(""); // скидається одразу, ще без React
      if (blur) await page.locator("h1").click();
      release();
      await expect(page).toHaveURL(new RegExp(`/katalog/\\?${value[second]}$`));
      await expect(sel(second)).toHaveValue(value[second]);
      await expect(sel(first)).toHaveValue("");
      await expect(page.locator(".material-card")).toHaveCount(published.filter(LISTS.find((o) => o.value === value[second])!.has).length);
    });
  }

  test("шапка каталогу: браузер завантажує лише один кадр (Р-72)", async ({ browser }) => {
    for (const [width, want] of [[390, "catalog-mobile.webp"], [760, "catalog-mobile.webp"], [761, "catalog-desk.webp"], [1440, "catalog-desk.webp"]] as const) {
      const page = await browser.newPage({ viewport: { width, height: 800 } });
      const got: string[] = [];
      page.on("request", (r) => { if (/\/photos\/hero\/catalog-/.test(r.url())) got.push(r.url().split("/").pop()!); });
      await page.goto("/katalog/", { waitUntil: "networkidle" });
      expect(got, String(width)).toEqual([want]);
      await page.close();
    }
  });

  test("ціни в сітці — через єдиний формат з контракту («від €min» / «Ціна за запитом»)", async ({ page }) => {
    await page.goto("/katalog/");
    for (const m of published) {
      const card = page.locator(`.material-card[data-id="${m.id}"]`);
      await expect(card.locator('[data-role="price"]')).toHaveAttribute("data-price-text", expectedGridPrice(m));
    }
  });
});

test.describe("Картка матеріалу", () => {
  test("одиниця для всіх — сляб, без позначок формату; розмір на сторінці (Р-49)", async ({ page }) => {
    for (const id of ["duetto", "carbon-grey", "carbon-grey-3350", "travertino-grigio"]) {
      const m = published.find((x) => x.id === id)!;
      for (const l of ["uk", "en"] as const) {
        await page.goto(`${l === "en" ? "/en" : ""}/katalog/${id}`);
        await expect(page.locator("h1")).toHaveText(m.name);
        await expect(page.locator('[data-role="slab-price"] + .u')).toHaveText(l === "en" ? "/ SLAB" : "/ СЛЯБ");
        await expect(page.locator("dl").first()).toContainText(`${m.slab_size_mm!.h} × ${m.slab_size_mm!.w}`);
        await expect(page.locator("body")).not.toContainText(/шматок сляба|зразковий сляб|slab piece|sample slab/i);
      }
    }
  });

  // Групами по 20, щоб тест не впирався в ліміт часу. Кількість груп — від довжини списку,
  // тож нові камені потрапляють у перевірку самі (Р-60).
  const GROUP = 20;
  const groups = Array.from({ length: Math.ceil(published.length / GROUP) }, (_, i) => published.slice(i * GROUP, (i + 1) * GROUP));
  test("групи описів охоплюють кожен камінь рівно один раз (Р-60)", () => {
    expect(groups.flat().map((m) => m.id)).toEqual(published.map((m) => m.id));
  });
  groups.forEach((group, i) => {
    test(`кожна published-картка відкривається за /katalog/{id} з назвою, ціною, характеристиками · група ${i + 1} з ${groups.length} (Р-72)`, async ({ page }) => {
      for (const m of group) {
        await page.goto(`/katalog/${m.id}`, { waitUntil: "domcontentloaded" });
        await expect(page.locator("h1")).toHaveText(m.name);
        await expect(page.locator('[data-role="price"]')).toHaveText(expectedCardPrice(m));
        await expect(page.locator("dl").first()).toContainText(contract.lines.find((l) => l.id === m.line)!.name);
      }
    });
  });
  for (const l of ["uk", "en"] as const) groups.forEach((group, i) => {
    test(`опис видно на сторінці кожного каменя · ${l} · група ${i + 1} з ${groups.length} (Р-54)`, async ({ page }) => {
      for (const m of group) {
        await page.goto(`${l === "en" ? "/en" : ""}/katalog/${m.id}/`, { waitUntil: "domcontentloaded" });
        const text = page.locator('[data-role="description"]');
        await expect(text).toBeVisible();
        await expect(text).toHaveText(l === "en" ? MATERIAL_EN[m.id] : m.description!);
      }
    });
  });

  test("фільтри живуть в адресі: «Назад» з картки повертає той самий список (Р-39)", async ({ page }) => {
    await page.goto("/katalog/");
    await page.locator('[data-facet="quartz"]').selectOption("line=santa-margherita");
    await expect(page).toHaveURL(/[?&]line=santa-margherita/);
    const count = await page.locator('[data-role="count"]').textContent();
    await page.locator(".material-card a").first().click();
    await expect(page.locator('[data-role="slab-price"]')).toBeVisible();
    await page.goBack();
    await expect(page.locator('[data-facet="quartz"]')).toHaveValue("line=santa-margherita");
    await expect(page.locator('[data-role="count"]')).toHaveText(count!);
  });

  test("фільтр і сортування, вибрані до завантаження скриптів, не губляться (Р-55)", async ({ page }) => {
    let release = () => {};
    const gate = new Promise<void>((r) => { release = r; });
    await page.route("**/_next/static/**/*.js", async (r) => { await gate; await r.continue(); });
    await page.goto("/katalog/?type=marble", { waitUntil: "commit" });
    await page.locator('[data-facet="quartz"]').selectOption("line=santa-margherita");
    await page.locator('[data-role="sort"]').selectOption("price-desc");
    release();
    await expect(page).toHaveURL(/\?line=santa-margherita&sort=price-desc$/);
    await expect(page.locator('[data-facet="stone"]')).toHaveValue("");
    await expect(page.locator('[data-facet="quartz"]')).toHaveValue("line=santa-margherita");
    await expect(page.locator('[data-role="sort"]')).toHaveValue("price-desc");
    await expect(page.locator(".material-card")).toHaveCount(published.filter((m) => m.line === "santa-margherita").length);
  });

  test("utm-мітки лишаються в адресі каталогу разом із фільтрами, а «← Каталог» веде до фільтрів (Р-58)", async ({ page }) => {
    const utm = "utm_source=google&utm_campaign=kamin%20kyiv&gclid=abc-1";
    const params = () => { const q = new URL(page.url()).searchParams; return [q.get("utm_source"), q.get("utm_campaign"), q.get("gclid")]; };
    for (const pre of ["", "/en"]) {
      await page.goto(`${pre}/katalog/?${utm}`);
      await page.locator('[data-facet="quartz"]').selectOption("line=santa-margherita");
      await expect(page).toHaveURL(/[?&]line=santa-margherita/);
      expect(params()).toEqual(["google", "kamin kyiv", "abc-1"]);
      await page.locator('[data-facet="quartz"]').selectOption("");
      await expect(page).not.toHaveURL(/line=/);
      expect(params()).toEqual(["google", "kamin kyiv", "abc-1"]);
      await page.locator('[data-facet="quartz"]').selectOption("line=santa-margherita");
      await expect(page).toHaveURL(/line=santa-margherita/);
      await page.locator(".material-card a").first().click();
      await expect(page.locator('[data-role="back-to-catalog"]')).toHaveAttribute("href", /\/katalog\/\?line=santa-margherita$/);
    }
  });

  test("«← Каталог» на картці повертає до того самого списку; зміна мови зберігає фільтри (Р-39)", async ({ page }) => {
    await page.goto("/katalog/?line=santa-margherita&sort=price-desc");
    await page.locator(".material-card a").first().click();
    await page.locator('[data-role="back-to-catalog"]').click();
    await expect(page).toHaveURL(/\/katalog\/\?line=santa-margherita&sort=price-desc$/);
    await expect(page.locator('[data-facet="quartz"]')).toHaveValue("line=santa-margherita");
    await page.locator('a[hreflang="en"]').first().click();
    await expect(page).toHaveURL(/\/en\/katalog\/\?line=santa-margherita&sort=price-desc$/);
    await expect(page.locator('[data-facet="quartz"]')).toHaveValue("line=santa-margherita");
    await page.goto("/katalog/sm-trevi-silk-3300/");
    await page.evaluate(() => sessionStorage.clear());
    await page.reload();
    await expect(page.locator('[data-role="back-to-catalog"]')).toHaveAttribute("href", /\/katalog\/$/);
  });

  test("«← Каталог»: повернення прив'язане до переходу з каталогу, переживає перезавантаження й зміну мови; пізніше пряме відкриття — звичайний каталог (Р-40)", async ({ page }) => {
    await page.goto("/katalog/?line=santa-margherita&sort=price-desc");
    const first = page.locator(".material-card a").first();
    const cardPath = await first.getAttribute("href");
    await first.click();
    const back = page.locator('[data-role="back-to-catalog"]');
    await expect(back).toHaveAttribute("href", /\?line=santa-margherita&sort=price-desc$/);
    await page.reload();
    await expect(back).toHaveAttribute("href", /\?line=santa-margherita&sort=price-desc$/);
    await page.locator('a[hreflang="en"]').first().click();
    await expect(page).toHaveURL(/\/en\/katalog\//);
    await expect(back).toHaveAttribute("href", /\/en\/katalog\/\?line=santa-margherita&sort=price-desc$/);
    // Та сама вкладка: на головну, потім пряме відкриття тієї ж картки — повернення вже не старе.
    await page.goto("/");
    await page.goto(cardPath!);
    await expect(back).toHaveAttribute("href", /\/katalog\/$/);
  });

  test("Форма: лист у пошту й скопійований текст після зміни поля містять нові дані, без старих (Р-40, Р-42)", async ({ page }) => {
    // Буфер обміну підміняємо стандартним API браузера; лист читаємо з data-mailto блоку —
    // той самий рядок, з яким форма відкриває поштову програму. Нічого не надсилається.
    await page.addInitScript(() => {
      const w = window as unknown as { __copied: string[] };
      w.__copied = [];
      Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async (t: string) => { w.__copied.push(t); } } });
    });
    const lastCopy = () => page.evaluate(() => (window as unknown as { __copied: string[] }).__copied.at(-1) ?? "");
    for (const [path, form] of [["/", "footer form"], ["/muzstone/", "form.mz-form"]] as const) {
      await page.goto(path);
      const f = page.locator(form);
      const prepared = f.locator('[data-role="mail-prepared"]');
      const mail = async () => decodeURIComponent((await prepared.getAttribute("data-mailto")) ?? "");
      await f.locator("[name=name]").fill("Тест");
      await f.locator("[name=contact]").fill("test@example.com");
      await f.locator("[name=text]").fill("Перша версія + & 123");
      await f.locator("button[type=submit]").click();
      await expect(prepared).toBeVisible();
      expect(await mail()).toMatch(/^mailto:/);
      expect(await mail()).toContain("Перша версія + & 123");
      await f.locator("[name=text]").fill("Друга версія");
      await expect(prepared).toHaveCount(0);
      await f.locator("button[type=submit]").click();
      await expect(prepared).toBeVisible();
      const m2 = await mail();
      expect(m2).toContain("Друга версія");
      expect(m2).not.toContain("Перша версія");
      await prepared.locator('[data-role="mail-copy"]').click();
      await expect.poll(lastCopy).toContain("Друга версія");
      const copied = await lastCopy();
      expect(copied).toContain("test@example.com");
      expect(copied).not.toContain("Перша версія");
    }
  });

  test("Muz Stone: у контактах і листі форми їхня пошта, пошти ALTACO немає (Р-57)", async ({ page, request }) => {
    const email = "ivanmuzyka.dp@gmail.com";
    for (const pre of ["", "/en"]) for (const p of ["", "vyrobnytstvo/", "vydy-kamenyu/"]) {
      const url = `${pre}/muzstone/${p}`;
      expect(await (await request.get(url)).text(), url).not.toContain("altacostone@");
      await page.goto(url);
      await expect(page.locator(`#contacts a[href="mailto:${email}"]`)).toHaveText(email);
      await page.locator("#contacts [name=text]").fill("Тест");
      await page.locator("#contacts button[type=submit]").click();
      const prepared = page.locator('#contacts [data-role="mail-prepared"]');
      expect(decodeURIComponent((await prepared.getAttribute("data-mailto")) ?? "")).toMatch(new RegExp(`^mailto:${email}\\?`));
      await expect(page.locator("#contacts")).not.toContainText("altacostone");
    }
  });

  test("404 для не-published і неіснуючих id", async ({ page }) => {
    for (const id of [...unpublished.map((m) => m.id), "no-such-material"]) {
      const resp = await page.goto(`/katalog/${id}`);
      expect(resp!.status(), `/katalog/${id} має віддавати 404`).toBe(404);
    }
  });

  test("сторінка рендериться без JS: назва, ціна, характеристики в HTML (SSG)", async ({ request }) => {
    const m = published[0];
    const resp = await request.get(`/katalog/${m.id}`);
    const html = await resp.text();
    expect(html).toContain(m.name);
    expect(html).toContain(expectedCardPrice(m));
    expect(html).toContain("<dl"); // характеристики семантичним списком у DOM
  });
});

test.describe("Публічні артефакти", () => {
  test("JSON-LD: адреса з індексом 01013 (Р-53)", async ({ request }) => {
    const html = await (await request.get("/")).text();
    const codes = [...html.matchAll(/"postalCode":"(\d+)"/g)].map((m) => m[1]);
    expect(codes).toEqual(["01013", "01013"]); // Organization і LocalBusiness
  });

  test("Мова й розмітка UK/EN: html lang, назва компанії, мова адреси, посилання в llms.txt (Р-58)", async ({ request }) => {
    for (const [pre, lang, city] of [["", "uk", "Київ"], ["/en", "en", "Kyiv"]] as const) {
      for (const p of ["/", "/katalog/", "/pro-nas/", "/muzstone/"]) {
        const html = await (await request.get(`${pre}${p}`)).text();
        expect(html, `${pre}${p}`).toMatch(new RegExp(`<html[^>]* lang="${lang}"`));
        if (p === "/muzstone/") continue;
        const org = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1])).find((b) => b["@type"] === "Organization");
        expect(org?.name).toBe("ALTACO");
        expect(org?.address.addressLocality).toBe(city);
      }
    }
    expect(await (await request.get("/llms.txt")).text()).toMatch(/\[Каталог\]\(https?:\/\/[^)]+\/katalog\/\)/);
  });

  test("Прев'ю посилання: головна й каталог, UK і EN, без оніксу (Р-61)", async ({ page }) => {
    for (const [pre, tab, title, description, catalog] of [
      ["", "Каталог матеріалів | ALTACO", "ALTACO: кварцовий агломерат Santa Margherita і натуральний камінь Bagnara", "Кварцовий агломерат (кварц) Santa Margherita (SM Quartz) для стільниць. Мармур, травертин, граніт і кварцит з Італії. Офіційний представник Santa Margherita і Bagnara, склади в Києві та Дніпрі.", "Сляби мармуру, кварциту, граніту, травертину й кварцу Santa Margherita в Києві. Розміри слябів, товщина, обробка й ціни в євро з ПДВ."],
      ["/en", "Materials catalogue | ALTACO", "ALTACO: Santa Margherita quartz agglomerate and Bagnara natural stone", "Santa Margherita quartz agglomerate (SM Quartz) for worktops. Marble, travertine, granite and quartzite from Italy. Official representative of Santa Margherita and Bagnara, warehouses in Kyiv and Dnipro.", "Slabs of marble, quartzite, granite, travertine and Santa Margherita quartz in Kyiv. Slab sizes, thickness, finishes and prices in euros, VAT included."],
    ]) for (const p of ["/", "/katalog/"]) {
      await page.goto(`${pre}${p}`);
      await expect(page).toHaveTitle(p === "/" ? title : tab);
      const meta = (s: string) => page.locator(`meta[${s}]`).getAttribute("content");
      for (const s of ['property="og:title"', 'name="twitter:title"']) expect(await meta(s)).toBe(title);
      expect(await meta('name="description"')).toBe(p === "/" ? description : catalog); // у каталогу свій (Р-80)
      for (const s of ['property="og:description"', 'name="twitter:description"']) expect(await meta(s)).toBe(description);
      // Картинка прев'ю: головна — камінь із мохом, каталог — камінь зі скляною кулею (Р-68).
      const [image, mime] = p === "/" ? ["/img/stream.webp", "image/webp"] : ["/photos/hero/catalog-preview.jpg", "image/jpeg"];
      for (const s of ['property="og:image"', 'name="twitter:image"']) {
        expect(await meta(s)).toMatch(/^https?:\/\//);
        expect((await meta(s))!.endsWith(image)).toBe(true);
      }
      expect(await meta('name="twitter:card"')).toBe("summary_large_image");
      expect((await page.request.get(image)).headers()["content-type"]).toBe(mime);
      const raw = await page.locator('script[type="application/ld+json"]').allTextContents();
      const ld = raw.map((s) => JSON.parse(s));
      expect(ld.find((b) => b["@type"] === "WebSite").description).toBe(description);
      if (p !== "/") expect(ld.find((b) => b["@type"] === "CollectionPage")).toMatchObject({ name: title, description: catalog });
      expect(raw.join() + (await page.locator("head").innerHTML())).not.toMatch(/онікс|onyx|engineered/i);
    }
  });

  // Спрощений вигляд тимчасовий: коли SIMPLE_VIEW у Material.tsx стане false, ці тести пропускаються самі.
  const simpleView = /const SIMPLE_VIEW: boolean = true;/.test(readFileSync(fileURLToPath(new URL("../src/views/Material.tsx", import.meta.url)), "utf-8"));
  for (const l of ["uk", "en"] as const) for (let from = 0; from < published.length; from += 20) {
    const part = published.slice(from, from + 20);
    test(`сторінки каменів в одному спрощеному вигляді · ${l} · ${from + 1}–${from + part.length} (Р-70)`, async ({ page }) => {
      test.skip(!simpleView, "повний вигляд сторінок увімкнено");
      const use = l === "en" ? "Applications" : "Використання";
      for (const m of part) {
        await page.setViewportSize({ width: 375, height: 800 });
        await page.goto(`${l === "en" ? "/en" : ""}/katalog/${m.id}/`, { waitUntil: "domcontentloaded" });
        const photo = `/photos/${m.id}/1.webp`;
        // Рівно два зображення: шапка й одне велике фото, обидва — фото 1.
        const srcs = await page.locator("div[lang]:has(> main) img").evaluateAll((els) => els.map((e) => new URL((e as HTMLImageElement).src).pathname));
        expect(srcs, m.id).toEqual([photo, photo]);
        await expect(page.locator(".spec-grid img.sq"), m.id).toHaveCount(1);
        await expect(page.locator(".thumbs"), m.id).toHaveCount(0);
        await expect(page.getByRole("heading", { name: use, exact: true }), m.id).toHaveCount(0);
        await expect(page.locator('img[src*="/showcase/"]'), m.id).toHaveCount(0);
        await expect(page.locator("[data-add]"), m.id).toHaveCount(2);
        await expect(page.locator('[data-role="description"]'), m.id).toHaveCount(1);
        await expect(page.locator('[data-role="price"]'), m.id).toHaveCount(1);
        for (const width of [375, 1440]) {
          await page.setViewportSize({ width, height: 800 });
          await expect(page.locator(".item-hero .title .n"), `${m.id} ${width}`).toHaveText(m.name);
          await expect(page.locator(".item-hero .title .n"), `${m.id} ${width}`).toBeVisible();
          await expect(page.locator(".item-hero .title .k"), `${m.id} ${width}`).toBeVisible();
          expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${m.id} ${width}`).toBeLessThanOrEqual(0);
        }
      }
    });
  }

  test("шапка каталогу: темний камінь зі скляною кулею, розміри й місце напису (Р-65)", async ({ page }) => {
    for (const [path, alt] of [["/katalog/", "Темний камінь і скляна куля"], ["/en/katalog/", "Dark stone and a glass sphere"]]) for (const width of [375, 430, 768, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      const phone = width <= 760;
      const hero = page.locator(".hero-box");
      const img = hero.locator("img.bg");
      await expect(img).toBeVisible();
      await expect(img).toHaveAttribute("alt", alt);
      await expect.poll(() => img.evaluate((e: HTMLImageElement) => e.currentSrc)).toMatch(phone ? /catalog-mobile\.webp$/ : /catalog-desk\.webp$/);
      await expect.poll(() => img.evaluate((e: HTMLImageElement) => e.naturalWidth)).toBe(phone ? 1280 : 1850);
      const h = (await hero.boundingBox())!, l = (await hero.locator(".logo").boundingBox())!;
      const where = `${path} ${width}`;
      if (phone) expect(h.height, where).toBe(220);
      else expect(h.width / h.height, where).toBeCloseTo(2560 / 840, 1);
      expect(l.width / h.width, where).toBeCloseTo(phone ? 0.72 : 0.7, 2);
      expect((l.x + l.width / 2 - h.x) / h.width, where).toBeCloseTo(0.5, 2);
      expect((l.y + l.height / 2 - h.y) / h.height, where).toBeCloseTo(phone ? 0.48 : 0.4875, 2);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), where).toBeLessThanOrEqual(0);
    }
  });

  test("шапка каталогу й «Хто ми»: однакова висота, логотип і відступ до заголовка (Р-66, Р-67)", async ({ page }) => {
    for (const pre of ["", "/en"]) for (const width of [375, 430, 660, 661, 760, 768, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      const measure = async (path: string, selector: string) => {
        await page.goto(`${pre}${path}`);
        const hero = page.locator(selector).filter({ visible: true });
        const h = (await hero.boundingBox())!, l = (await hero.locator("svg").boundingBox())!;
        const title = (await page.locator("h1.ghost").boundingBox())!;
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${pre}${path} ${width}`).toBeLessThanOrEqual(0);
        return { heroTop: h.y, heroWidth: h.width, heroHeight: h.height, logoLeft: l.x - h.x, logoTop: l.y - h.y, logoWidth: l.width, logoHeight: l.height, titleGap: title.y - h.y - h.height, titleLeft: title.x };
      };
      const catalog = await measure("/katalog/", ".hero-box");
      const about = await measure("/pro-nas/", '[data-role="banner"]');
      for (const k of Object.keys(catalog) as (keyof typeof catalog)[]) {
        expect(Math.abs(catalog[k] - about[k]), `${pre} ${width} ${k}: ${catalog[k]} / ${about[k]}`).toBeLessThanOrEqual(1);
      }
      const phone = width <= 760;
      const height = phone ? 220 : (Math.min(width, 1280) * 840) / 2560;
      for (const x of [catalog, about]) {
        expect(Math.abs(x.heroHeight - height), `${pre} ${width}`).toBeLessThanOrEqual(1);
        expect(Math.abs(x.logoWidth - x.heroWidth * (phone ? 0.72 : 0.7))).toBeLessThanOrEqual(1);
        expect(Math.abs(x.logoLeft + x.logoWidth / 2 - x.heroWidth / 2)).toBeLessThanOrEqual(1);
        expect(Math.abs(x.logoTop + x.logoHeight / 2 - height * (phone ? 0.48 : 0.4875))).toBeLessThanOrEqual(1);
      }
    }
  });

  test("перший екран: текст дослівно, поруч зі «Stone Interiors Atelier», не на кнопках, бренд не розривається (Р-64)", async ({ page }) => {
    for (const [pre, text] of [["", "Кварцовий агломерат Santa Margherita і преміальний натуральний камінь: мармур, травертин, граніт і кварцит."], ["/en", "Santa Margherita quartz agglomerate and premium natural stone: marble, travertine, granite and quartzite."]]) {
      for (const path of ["/", "/pro-nas/"]) for (const width of [375, 430, 1280]) {
        await page.setViewportSize({ width, height: 812 });
        await page.goto(`${pre}${path}`);
        const span = page.locator('[data-role="hero-subtitle"]');
        await expect(span).toHaveText(text);
        const r = await span.evaluate((el) => {
          const box = (e: Element) => e.getBoundingClientRect();
          const node = el.firstChild as Text;
          const range = document.createRange();
          const at = node.data.indexOf("Santa\u00a0Margherita");
          range.setStart(node, at);
          range.setEnd(node, at + 16);
          const a = box(el), s = box(el.parentElement!.querySelector("strong")!);
          const hits = [...document.querySelectorAll("main a, main button")].filter((x) => !x.contains(el)).map(box)
            .filter((b) => b.left < a.right && b.right > a.left && b.top < a.bottom && b.bottom > a.top).length;
          return { brandLines: new Set([...range.getClientRects()].map((c) => Math.round(c.top))).size, hits, left: a.left, right: a.right, top: a.top, bottom: a.bottom, s: { left: s.left, right: s.right, top: s.top, bottom: s.bottom } };
        });
        const where = `${pre}${path} ${width}`;
        expect(r.brandLines, where).toBe(1);
        expect(r.hits, where).toBe(0);
        expect(r.right, where).toBeLessThanOrEqual(width);
        if (path === "/") { // головна: праворуч від напису, у межах його висоти
          expect(r.left, where).toBeGreaterThanOrEqual(r.s.right - 1);
          expect(r.top, where).toBeGreaterThanOrEqual(r.s.top - 1);
          expect(Math.abs(r.bottom - r.s.bottom), where).toBeLessThanOrEqual(1);
        } else { // «Хто ми»: під написом, з тим самим лівим краєм
          expect(r.top, where).toBeGreaterThan(r.s.bottom);
          expect(Math.abs(r.left - r.s.left), where).toBeLessThanOrEqual(1);
        }
      }
    }
  });

  test("Muz Stone, головна: нові тексти без старих фраз, UK і EN (Р-56)", async ({ page }) => {
    for (const [pre, title, h1, heads, line, old] of [
      ["", "Muz Stone — камінь у серці вашого дому", /^Камінь у серці\s*вашого дому$/, ["Рішення з каменю, що закохують.", "Можливості", "Від окремого виробу до архітектури простору"], "Від окремого виробу", /до кожної оселі|Закохуємо|Що ми можемо|Наша команда пройде|будь-якої складності/],
      ["/en", "Muz Stone — stone at the heart of your home", /^Stone at the heart\s*of your home$/, ["Stone solutions that win hearts.", "What MUZ STONE", "From a single piece to the architecture of a space"], "From a single piece", /every home|fall in love|What we can|Our team will go|any complexity/],
    ] as const) {
      await page.goto(`${pre}/muzstone/`);
      await expect(page).toHaveTitle(title);
      await expect(page.locator("h1")).toHaveText(h1);
      for (const t of heads) await expect(page.locator("main h2").filter({ hasText: t })).toHaveCount(1);
      await expect(page.locator("#works")).toHaveCSS("color", "rgb(236, 236, 236)"); // світлий на темному тлі
      await expect(page.locator(".mz-cards li")).toHaveCount(6);
      const text = await page.locator("main").innerText();
      expect(text.toLowerCase().split(line.toLowerCase()).length - 1).toBe(1);
      expect(text).not.toMatch(new RegExp(old.source, "i"));
    }
  });

  test("/catalog.json: published 1:1, без внутрішніх полів", async ({ request }) => {
    const feed = await (await request.get("/catalog.json")).json();
    expect(feed.materials.map((m: { id: string }) => m.id).sort()).toEqual(
      published.map((m) => m.id).sort(),
    );
    const raw = JSON.stringify(feed);
    for (const word of ["qty_slabs", "notes_internal", "todo_manual"]) {
      expect(raw).not.toContain(word);
    }
    for (const m of unpublished) expect(raw).not.toContain(m.id);
  });

  test("/catalog.json: ціна сляба є в кожної позиції з ціною й збігається з карткою; дата складу окремо від збірки (Р-39)", async ({ request }) => {
    const feed = await (await request.get("/catalog.json")).json();
    expect(feed.stock_as_of).toBe(contract.stock_as_of);
    expect(feed.prices_as_of).toBe(contract.prices_as_of);
    for (const m of feed.materials) {
      if (m.price_m2 == null) continue;
      expect(m.price_slab, m.id).not.toBeNull();
      const raw = contract.materials.find((x: { id: string }) => x.id === m.id);
      const quoted = raw.slab_groups?.[0]?.price_eur_slab;
      if (quoted) expect(m.price_slab, m.id).toBe(quoted);
      const step = raw.line === "santa-margherita" ? 0.5 : 1;
      expect(m.min_order_slabs, m.id).toBe(step);
      expect(m.order_step_slabs, m.id).toBe(step);
      const html = await (await request.get(m.page_url.replace(/^https?:\/\/[^/]+/, ""))).text();
      const card = html.match(/data-role="slab-price"[^>]*>([^<]+)</);
      expect(Number(card?.[1].replace(/[^\d]/g, "")), m.id).toBe(m.price_slab);
    }
  });

  test("/llms.txt живий і посилається на фід", async ({ request }) => {
    const txt = await (await request.get("/llms.txt")).text();
    expect(txt).toContain("/catalog.json");
    const feedResp = await request.get("/catalog.json");
    expect(feedResp.ok()).toBe(true);
  });

  test("title/meta/OG/canonical на головній і картці", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/ALTACO/);
    expect(await page.locator('meta[name="description"]').getAttribute("content")).toBeTruthy();
    expect(await page.locator('link[rel="canonical"]').getAttribute("href")).toBeTruthy();
    expect(await page.locator('meta[property="og:title"]').getAttribute("content")).toBeTruthy();

    const m = published[0];
    await page.goto(`/katalog/${m.id}`);
    await expect(page).toHaveTitle(new RegExp(m.name));
    expect(await page.locator('meta[property="og:title"]').getAttribute("content")).toContain(m.name);
    // одна h1 на сторінку
    await expect(page.locator("h1")).toHaveCount(1);
  });
});
