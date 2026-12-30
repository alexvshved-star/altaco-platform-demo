// Іконки вкладки й головного екрана (Р-83): знак MARK із Brand.tsx як є, на темному тлі. Запуск: npm run icons
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const brand = readFileSync(new URL("../src/components/Brand.tsx", import.meta.url), "utf-8");
const mark = JSON.parse(brand.match(/^const MARK = (".*");$/m)[1]);
const BG = "#111820";
const pub = new URL("../public/", import.meta.url);
mkdirSync(new URL("icons/", pub), { recursive: true });

// Справжні межі знака, щоб він стояв рівно по центру.
const probe = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="125 15 100 100" width="2000" height="2000">${mark}</svg>`))
  .trim({ threshold: 1 }).toBuffer({ resolveWithObject: true });
const box = { x: 125 - probe.info.trimOffsetLeft / 20, y: 15 - probe.info.trimOffsetTop / 20, w: probe.info.width / 20, h: probe.info.height / 20 };

/** share — частка сторони, яку займає більший бік знака. */
function svg(size, share, bg = "") {
  const side = Math.max(box.w, box.h) / share;
  const [x, y] = [box.x + box.w / 2 - side / 2, box.y + box.h / 2 - side / 2];
  const n = (v) => Number(v.toFixed(3));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${[x, y, side, side].map(n).join(" ")}" width="${size}" height="${size}">${bg && `<rect x="${n(x)}" y="${n(y)}" width="${n(side)}" height="${n(side)}" fill="${bg}"/>`}${mark}</svg>\n`;
}
const png = (size, share) => sharp(Buffer.from(svg(size, share))).flatten({ background: BG }).removeAlpha().png({ compressionLevel: 9 }).toBuffer();
const save = (name, data) => writeFileSync(new URL(name, pub), data);

const SHARE = 0.7;
for (const [name, size] of [["icon-192", 192], ["icon-512", 512], ["apple-touch-icon", 180], ["favicon-32", 32], ["favicon-48", 48]]) save(`icons/${name}.png`, await png(size, SHARE));
save("icons/maskable-512.png", await png(512, 0.5)); // Android обрізає до круга 80%: знак цілий у будь-якій формі

// Іконка вкладки. Змінили її — підніміть FAVICON_V у src/app/layout.tsx, інакше браузери покажуть стару з кешу.
save("favicon.svg", svg(512, SHARE, BG));
// favicon.ico: заголовок, таблиця розмірів і ті самі PNG усередині.
const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map((s) => png(s, SHARE)));
const head = Buffer.alloc(6 + 16 * sizes.length);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(sizes.length, 4);
let offset = head.length;
sizes.forEach((s, i) => {
  const at = 6 + 16 * i;
  head.writeUInt8(s, at);
  head.writeUInt8(s, at + 1);
  head.writeUInt16LE(1, at + 4);
  head.writeUInt16LE(24, at + 6);
  head.writeUInt32LE(images[i].length, at + 8);
  head.writeUInt32LE(offset, at + 12);
  offset += images[i].length;
});
save("favicon.ico", Buffer.concat([head, ...images]));
