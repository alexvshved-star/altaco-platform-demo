// КП у PDF прямо в браузері (jsPDF), на фірмовому бланку з брендбука 2025 (Р-51):
// великі фото, дані поруч, підсумок і умови один раз. Шрифти Arimo (кирилиця) і бланк лежать у public/pdf. Без сервера.
import { jsPDF } from "jspdf";
import type { Dict } from "@/i18n/uk";
import { KP_VALID_DAYS } from "@/lib/kpNumber";

export interface KpRow {
  name: string; q: string; slabPrice: string; total: string; price: string;
  type: string; finish: string; format: string; area: string; coll: string; img: string; half: string;
}
export interface KpModel {
  /** Номер і строк дії (Р-47). */ no: string; validUntil: string;
  date: string; total: string;
  /** Обсяг у підсумку: «2,5 сл.». */ qtyShort: string;
  client: string; rows: KpRow[];
  /** Підписи PDF мовою сторінки (Р-36). */
  labels: Dict["pdf"];
}

const base = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/$/, "");
type Assets = { regular: string; bold: string; header: string | null; ornament: string | null };
const assets: Partial<Record<"uk" | "en", Promise<Assets>>> = {};

function b64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let out = "";
  for (let i = 0; i < bytes.length; i += 0x8000) out += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(out);
}

async function get(url: string): Promise<ArrayBuffer> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`asset ${r.status}`);
  return r.arrayBuffer();
}

function imgData(url: string, w: number, h: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const im = new Image();
    im.onload = () => {
      try {
        const c = document.createElement("canvas");
        c.width = w; c.height = h;
        const g = c.getContext("2d")!;
        g.fillStyle = "#EDEEF0"; g.fillRect(0, 0, w, h);
        const r = Math.max(w / im.naturalWidth, h / im.naturalHeight);
        const dw = im.naturalWidth * r, dh = im.naturalHeight * r;
        g.drawImage(im, (w - dw) / 2, (h - dh) / 2, dw, dh);
        resolve(c.toDataURL("image/jpeg", 0.86));
      } catch (e) { reject(e); }
    };
    im.onerror = () => reject(new Error("image"));
    im.src = url;
  });
}

/** Фото матеріалу: якщо не завантажилось, КП формується без нього (Р-48). */
const photo = (url: string, w: number, h: number) => imgData(url, w, h).catch(() => null);

function loadAssets(locale: "uk" | "en"): Promise<Assets> {
  // Бланк необов'язковий: якщо він не завантажився, КП формується на білому аркуші.
  return assets[locale] ??= Promise.all([
    get(`${base}/pdf/Arimo-Regular.ttf`),
    get(`${base}/pdf/Arimo-Bold.ttf`),
    get(`${base}/pdf/blank-header-${locale}.png`).then(b64).catch(() => null),
    get(`${base}/pdf/blank-ornament.png`).then(b64).catch(() => null),
  ]).then(([r, b, header, ornament]) => ({ regular: b64(r), bold: b64(b), header, ornament }))
    .catch((e) => { delete assets[locale]; throw e; });
}

export async function buildKpPdf(model: KpModel, locale: "uk" | "en" = "uk"): Promise<Blob> {
  const single = model.rows.length === 1;
  const [A, pics] = await Promise.all([
    loadAssets(locale),
    Promise.all(model.rows.map((r) => photo(r.img, single ? 1780 : 1032, single ? 1100 : 660))),
  ]);
  const pdf = new jsPDF({ unit: "mm", format: "a4", compress: true });
  pdf.addFileToVFS("Arimo-Regular.ttf", A.regular); pdf.addFont("Arimo-Regular.ttf", "Arimo", "normal");
  pdf.addFileToVFS("Arimo-Bold.ttf", A.bold); pdf.addFont("Arimo-Bold.ttf", "Arimo", "bold");
  const L = model.labels;
  const stamp = (s: string) => s.replace("{no}", model.no).replace("{until}", model.validUntil).replace("{days}", String(KP_VALID_DAYS));
  pdf.setProperties({ title: L.docTitle, author: "ALTACO" });
  const dark = "#0F181F", gold = "#A27E3B", ink = "#383F46", muted = "#6B747B";
  const T = (s: string, x: number, y: number, size = 10, color = ink, bold = false, width = 178, align?: "right") => {
    pdf.setFont("Arimo", bold ? "bold" : "normal"); pdf.setFontSize(size); pdf.setTextColor(color);
    const lines = pdf.splitTextToSize(String(s), width);
    pdf.text(lines, x, y, align ? { align } : undefined);
    return lines.length * size * 0.42;
  };
  const R = (x: number, y: number, w: number, h: number, c: string) => { pdf.setFillColor(c); pdf.rect(x, y, w, h, "F"); };
  const BOTTOM = 283, ROW = 60;
  /** Чи вміщуються підсумок і умови під рядком y. */
  const totalsFit = (y: number) => y + 38 <= BOTTOM + 4;

  // Бланк із брендбука 2025 (A4-01_ukr / A4-02_eng). Псевдоніми orn/hdr: картинка у файлі один раз.
  const sheet = () => {
    if (A.ornament) pdf.addImage(A.ornament, "PNG", 0, 75.3, 210, 221.7, "orn", "FAST");
    if (A.header) pdf.addImage(A.header, "PNG", 16, 11, locale === "en" ? 124.5 : 126.6, 7.2, "hdr", "FAST");
  };
  const line = (y: number) => { pdf.setDrawColor("#D9DCDE"); pdf.line(16, y, 194, y); };
  const image = (pic: string | null, x: number, y: number, w: number, h: number) => {
    if (pic) pdf.addImage(pic, "JPEG", x, y, w, h);
    else { R(x, y, w, h, "#EDEEF0"); T(L.noPhoto, x + 3, y + h / 2, 7, muted, false, w - 6); }
  };
  /** Дані позиції: опис зверху, ціни внизу блока. */
  const details = (r: KpRow, x: number, y: number, w: number, pricesY: number) => {
    let ty = y;
    ty += T(r.name, x, ty, 13, dark, true, w) + 1;
    ty += T(`${r.type}, ${r.finish}`, x, ty, 8, ink, false, w) + 1;
    // Пів сляба: розмір і площа — цілого, тому з підписом (Р-52).
    ty += T((r.half ? L.formatFull : "") + r.format, x, ty, 8, ink, false, w) + 1;
    ty += T(`${r.half ? L.areaFull : ""}${r.area} · ${r.coll}`, x, ty, 8, muted, false, w) + 1;
    if (r.half) T(r.half, x, ty, 6, muted, false, w);
    const mid = x + w / 2;
    T(L.priceM2, x, pricesY, 5.8, muted, false, w / 2 - 2); T(r.price, x, pricesY + 4.8, 9.5, ink);
    T(L.priceSlab, mid, pricesY, 5.8, muted, false, w / 2); T(r.slabPrice, mid, pricesY + 4.8, 9.5, ink);
    T(L.lineSum.replace("{q}", r.q).replace("{p}", r.slabPrice), x, pricesY + 13, 5.8, muted, false, w - 32);
    T(r.total, x + w, pricesY + 13.4, 13, gold, true, 40, "right");
  };
  const nextPage = () => { pdf.addPage(); sheet(); T(stamp(L.number), 16, 30, 7, muted); };

  sheet();
  T(L.head, 16, 34, 17, ink, true, 178);
  T(`№ ${model.no}`, 16, 41, 9, ink);
  T(`${L.prepared}${model.date}`, 194, 41, 7, muted, false, 90, "right");
  let y = 46.5;
  T(stamp(L.valid), 16, y, 7.5, gold, true, 90);
  if (model.client) y += T(L.forClient + model.client, 194, y, 7.5, ink, true, 90, "right") - 3;
  y += 5; line(y);

  if (single) {
    image(pics[0], 16, y + 4, 178, 110);
    details(model.rows[0], 16, y + 123, 178, y + 148);
    y += 166; line(y);
  } else {
    model.rows.forEach((r, i) => {
      // Останній камінь переходить разом з підсумком, щоб той не лишився сам на сторінці (Р-52).
      const last = i === model.rows.length - 1;
      if (y + ROW > BOTTOM || (last && !totalsFit(y + ROW))) { nextPage(); y = 34; line(y); }
      image(pics[i], 16, y + 2.5, 86, 55);
      details(r, 108, y + 7, 86, y + 41);
      y += ROW; line(y);
    });
  }

  // Підсумок і умови разом, один раз.
  if (!totalsFit(y)) { nextPage(); y = 32; }
  R(16, y + 3, 178, 10, gold);
  T(L.totalRow, 19, y + 9.4, 9, "#FFFFFF", true); T(model.qtyShort, 130, y + 9.4, 9, "#FFFFFF", true, 60, "right");
  T(model.total, 191, y + 9.4, 11, "#FFFFFF", true, 45, "right");
  y += 19;
  T(L.terms, 16, y, 7, ink, true); y += 4.2;
  [stamp(L.validTerm), ...L.termsList].forEach((n) => { y += T(n, 16, y, 6.5, muted, false, 178) + 0.9; });

  const pages = pdf.getNumberOfPages();
  for (let p = 1; p <= pages; p++) { pdf.setPage(p); T(`${p} / ${pages}`, 194, 291, 7, muted, false, 30, "right"); }
  return pdf.output("blob");
}

// Як на NEURICA (src/catalog/pdf-file.mjs): файл, перевірка й «Поділитися» лише файлом.
export function pdfFile(blob: Blob, name: string): File | Blob {
  try { return new File([blob], name, { type: "application/pdf" }); } catch { return blob; }
}
export function canSharePdf(file: File | Blob): boolean {
  try {
    return file instanceof File && typeof navigator.share === "function" && typeof navigator.canShare === "function" && navigator.canShare({ files: [file] });
  } catch { return false; }
}
