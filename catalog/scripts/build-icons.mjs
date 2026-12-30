// Іконки для головного екрана (Р-83): знак із Brand.tsx, білий на темному. Запуск: npm run icons
// Знак не перемальовуємо: контур береться з MARK, змінюється лише колір.
import { mkdirSync, readFileSync } from "node:fs";
import sharp from "sharp";

const brand = readFileSync(new URL("../src/components/Brand.tsx", import.meta.url), "utf-8");
const mark = JSON.parse(brand.match(/^const MARK = (".*");$/m)[1]).replaceAll("#AD8B4F", "#FFFFFF");
const BG = "#111820";
const out = new URL("../public/icons/", import.meta.url);
mkdirSync(out, { recursive: true });

// Справжні межі знака, щоб він стояв рівно по центру.
const probe = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="125 15 100 100" width="2000" height="2000">${mark}</svg>`))
  .trim({ threshold: 1 }).toBuffer({ resolveWithObject: true });
const box = { x: 125 - probe.info.trimOffsetLeft / 20, y: 15 - probe.info.trimOffsetTop / 20, w: probe.info.width / 20, h: probe.info.height / 20 };

/** share — частка сторони, яку займає більший бік знака. */
async function icon(name, size, share) {
  const side = Math.max(box.w, box.h) / share;
  const view = [box.x + box.w / 2 - side / 2, box.y + box.h / 2 - side / 2, side, side].join(" ");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" width="${size}" height="${size}">${mark}</svg>`;
  await sharp(Buffer.from(svg)).flatten({ background: BG }).removeAlpha().png({ compressionLevel: 9 }).toFile(new URL(name, out).pathname);
}
await icon("icon-192.png", 192, 0.64);
await icon("icon-512.png", 512, 0.64);
await icon("maskable-512.png", 512, 0.5); // Android обрізає до круга 80%: знак цілий у будь-якій формі
await icon("apple-touch-icon.png", 180, 0.64);
