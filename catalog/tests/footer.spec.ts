// Низ сторінок ALTACO і Muz Stone за макетом (Р-74).
import { test, expect, type Locator } from "@playwright/test";
import { SOCIALS, SOON } from "../src/config";

const WIDTHS = [320, 360, 375, 430, 760, 761, 768, 1440];
const box = async (l: Locator) => { const b = (await l.boundingBox())!; return { ...b, r: b.x + b.width, b: b.y + b.height, cx: b.x + b.width / 2, cy: b.y + b.height / 2 }; };
const SITES = [
  { who: "ALTACO", paths: ["/", "/katalog/"], footer: ".site-footer", left: ".contacts", form: "form", two: ".two", send: ".send", legal: ".legal", order: [".footer-brand svg:first-child", ".footer-brand svg:last-child", "a[download]"], last: ".legal", links: SOCIALS.altaco, icons: ".icons", max: 720 },
  { who: "Muz Stone", paths: ["/muzstone/", "/muzstone/vydy-kamenyu/", "/muzstone/vyrobnytstvo/"], footer: ".mz-footer", left: ".mz-addr", form: "form", two: ".mz-two", send: ".mz-send", legal: ".mz-copy", order: ["h2.mz-ghost"], last: ".mz-flogo", links: SOCIALS.muz, icons: ".mz-icons", max: 700 },
] as const;

for (const s of SITES) for (const [l, pre] of [["uk", ""], ["en", "/en"]] as const) {
  test(`футер ${s.who}: порядок і колонки за макетом · ${l} (Р-74)`, async ({ page }) => {
    for (const path of s.paths) for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`${pre}${path}`);
      await page.evaluate(() => document.fonts.ready);
      const f = page.locator(s.footer), where = `${path} ${width}`;
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), where).toBeLessThanOrEqual(0);
      const F = await box(f), left = await box(f.locator(s.left)), form = await box(f.locator(s.form)), legal = await box(f.locator(s.legal));
      // Верх: по центру, один під одним, над колонками.
      let y = F.y;
      for (const sel of s.order) {
        const e = await box(f.locator(sel));
        expect(Math.abs(e.cx - F.cx), `${where} ${sel}`).toBeLessThanOrEqual(1);
        expect(e.y, `${where} ${sel}`).toBeGreaterThanOrEqual(y);
        y = e.b;
      }
      expect(left.y, where).toBeGreaterThanOrEqual(y);
      if (width > 760) {
        expect(Math.abs(left.y - form.y), where).toBeLessThanOrEqual(1);
        expect(Math.abs(left.b - form.b), where).toBeLessThanOrEqual(1);
        expect(form.x, where).toBeGreaterThanOrEqual(left.r);
      } else {
        expect(form.y, where).toBeGreaterThanOrEqual(left.b);
        if (width >= 375) expect(F.height, where).toBeLessThanOrEqual(s.max); // раніше 939 і 801
      }
      // Ім'я й телефон поруч від 360 px, поля на одному рівні; запитання під ними.
      const [name, contact, text] = [await box(f.locator("[name=name]")), await box(f.locator("[name=contact]")), await box(f.locator("[name=text]"))];
      if (width >= 360) { expect(Math.abs(name.y - contact.y), where).toBeLessThanOrEqual(1); expect(contact.x, where).toBeGreaterThan(name.r); }
      else expect(contact.y, where).toBeGreaterThan(name.b);
      expect(text.y, where).toBeGreaterThan(contact.b);
      expect(contact.r, where).toBeLessThanOrEqual(form.r + 1);
      // Текст ліворуч, кнопка праворуч в одному рядку.
      const note = await box(f.locator(`${s.send} > span`)), btn = await box(f.locator("button[type=submit]"));
      expect(note.y, where).toBeGreaterThan(text.b);
      if (width >= 430) { expect(btn.x, where).toBeGreaterThanOrEqual(note.r); expect(Math.abs(btn.cy - note.cy), where).toBeLessThanOrEqual(1); expect(Math.abs(btn.r - form.r), where).toBeLessThanOrEqual(1); }
      expect(btn.r, where).toBeLessThanOrEqual(form.r + 1);
      // Пошта цілком і в один рядок.
      const mail = f.locator('a[href^="mailto:"]').first();
      expect(await mail.evaluate((e) => e.getClientRects().length), where).toBe(1);
      expect((await box(mail)).r, where).toBeLessThanOrEqual(left.r + 1);
      // Низ: копірайт праворуч, у Muz Stone над ним логотип по центру.
      const last = await box(f.locator(s.last));
      expect(last.y, where).toBeGreaterThan(Math.max(left.b, form.b));
      if (s.who === "Muz Stone") expect(Math.abs(last.cx - F.cx), where).toBeLessThanOrEqual(1);
      expect(legal.y, where).toBeGreaterThanOrEqual(s.who === "Muz Stone" ? last.b : form.b);
      await expect(f.locator(s.legal)).toHaveCSS("text-align", "right");
    }
  });

  test(`футер ${s.who}: іконки за конфігом, заглушки без посилання · ${l} (Р-74, Р-75)`, async ({ page }) => {
    const want = Object.values(s.links).filter(Boolean).map((v) => (v === SOON ? null : v));
    for (const path of s.paths) {
      await page.goto(`${pre}${path}`);
      const icons = page.locator(`${s.footer} ${s.icons} > *`);
      expect(await icons.evaluateAll((els) => els.map((e) => e.getAttribute("href")))).toEqual(want);
      const boxes = [];
      for (const i of await icons.all()) { await expect(i.locator("svg")).toBeVisible(); boxes.push(await box(i.locator("svg"))); }
      expect(new Set(await icons.evaluateAll((els) => els.map((e) => getComputedStyle(e).color))).size).toBe(1); // один колір
      for (const b of boxes) { expect([b.width, b.height]).toEqual([26, 26]); expect(b.y).toBe(boxes[0].y); }
    }
  });

  test(`футер ${s.who}: форма готує лист на телефоні й комп'ютері · ${l} (Р-74)`, async ({ page }) => {
    for (const width of [320, 375, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`${pre}${s.paths[0]}`);
      const f = page.locator(s.footer);
      await f.locator("[name=name]").fill("Тест");
      await f.locator("[name=contact]").fill("test@example.com");
      await f.locator("[name=text]").fill("Питання");
      await f.locator("button[type=submit]").click();
      const prepared = f.locator('[data-role="mail-prepared"]');
      await expect(prepared).toBeVisible();
      expect(decodeURIComponent((await prepared.getAttribute("data-mailto"))!)).toContain("Питання");
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), String(width)).toBeLessThanOrEqual(0);
    }
  });
}

test("«Заявка»: у футері контакти по центру (Р-74)", async ({ page }) => {
  for (const pre of ["", "/en"]) for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`${pre}/zayavka/`);
    const F = await box(page.locator(".site-footer"));
    for (const row of await page.locator(".site-footer .contacts > *").all()) expect(Math.abs((await box(row)).cx - F.cx), `${pre} ${width}`).toBeLessThanOrEqual(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
});
