// Після next build: сторінки під /en/ отримують <html lang="en"> (Р-58).
// Кореневий layout один на обидві мови, тому Next.js пише всім lang="uk"; у браузері мову
// ставить useLocale(), а для пошуковиків правильне значення має бути вже у файлі.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const dir = path.join(path.dirname(path.dirname(fileURLToPath(import.meta.url))), "out", "en");
let n = 0;
for (const name of readdirSync(dir, { recursive: true })) {
  if (!name.endsWith(".html")) continue;
  const file = path.join(dir, name);
  const html = readFileSync(file, "utf-8");
  if (/<html[^>]* lang="en"/.test(html)) continue;
  const next = html.replace(/(<html[^>]*) lang="uk"/, '$1 lang="en"');
  if (next === html) { console.error(`✗ немає <html lang="uk"> у en/${name}`); process.exit(1); }
  writeFileSync(file, next);
  n++;
}
console.log(`✓ <html lang="en">: ${n} англійських сторінок`);
