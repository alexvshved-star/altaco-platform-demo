// КП у PDF прямо в браузері (jsPDF), як на NEURICA: обкладинка, зведення, аркуш на матеріал.
// Шрифти Arimo (кирилиця) і логотип лежать у public/pdf. Без сервера.
import { jsPDF } from "jspdf";
import type { Dict } from "@/i18n/uk";
import { KP_VALID_DAYS } from "@/lib/kpNumber";

export interface KpRow {
  name: string; q: string; /** Кількість з одиницею для зведення: «1 шм.», «0,5 сл.» (Р-45). */ qUnit: string; slabPrice: string; total: string; price: string;
  type: string; finish: string; format: string; area: string; coll: string; img: string; half: string;
  /** Шматок сляба: підписи «шматок» замість «сляб» (Р-43). */
  piece?: boolean;
  /** Слово до кількості у правильній формі: «сляб», «сляби», «2,5 сляба» (Р-46). */
  qWord: string;
}
export interface KpModel {
  /** Номер і строк дії (Р-47). */ no: string; validUntil: string;
  date: string; title: string; sub: string; coll: string; total: string;
  /** Обсяг на обкладинці: «СЛЯБІВ: 2,5 · ШМАТКІВ: 1» (Р-45). */ qty: string;
  /** Обсяг у підсумку зведення: «2,5 сл. · 1 шм.». */ qtyShort: string;
  client: string; cover: string; rows: KpRow[];
  /** Підписи PDF мовою сторінки (Р-36). */
  labels: Dict["pdf"];
}

const base = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/$/, "");
let assets: Promise<{ regular: string; bold: string; logo: string }> | null = null;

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

function imgData(url: string, w: number, h: number, type = "image/jpeg"): Promise<string> {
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
        resolve(c.toDataURL(type, 0.86));
      } catch (e) { reject(e); }
    };
    im.onerror = () => reject(new Error("image"));
    im.src = url;
  });
}

/** Фото матеріалу: якщо не завантажилось, КП формується без нього (Р-48). */
const photo = (url: string, w: number, h: number) => imgData(url, w, h).catch(() => null);

function loadAssets() {
  if (!assets) {
    assets = Promise.all([
      get(`${base}/pdf/Arimo-Regular.ttf`),
      get(`${base}/pdf/Arimo-Bold.ttf`),
      imgData(`${base}/pdf/altaco-logo.png`, 808, 100, "image/png"),
    ]).then(([r, b, logo]) => ({ regular: b64(r), bold: b64(b), logo }));
    assets.catch(() => { assets = null; });
  }
  return assets;
}

export async function buildKpPdf(model: KpModel): Promise<Blob> {
  const [A, pics] = await Promise.all([
    loadAssets(),
    Promise.all([photo(model.cover, 1400, 467), ...model.rows.map((r) => photo(r.img, 1400, 692))]),
  ]);
  const pdf = new jsPDF({ unit: "mm", format: "a4", compress: true });
  pdf.addFileToVFS("Arimo-Regular.ttf", A.regular); pdf.addFont("Arimo-Regular.ttf", "Arimo", "normal");
  pdf.addFileToVFS("Arimo-Bold.ttf", A.bold); pdf.addFont("Arimo-Bold.ttf", "Arimo", "bold");
  const L = model.labels;
  const stamp = (s: string) => s.replace("{no}", model.no).replace("{until}", model.validUntil).replace("{days}", String(KP_VALID_DAYS));
  pdf.setProperties({ title: L.docTitle, author: "ALTACO" });
  const dark = "#0F181F", gold = "#B38A3C", ink = "#4D555B", muted = "#78828A";
  const T = (s: string, x: number, y: number, size = 10, color = ink, bold = false, width = 178, align?: "right") => {
    pdf.setFont("Arimo", bold ? "bold" : "normal"); pdf.setFontSize(size); pdf.setTextColor(color);
    const lines = pdf.splitTextToSize(String(s), width);
    pdf.text(lines, x, y, align ? { align } : undefined);
    return lines.length * size * 0.42;
  };
  const R = (x: number, y: number, w: number, h: number, c: string) => { pdf.setFillColor(c); pdf.rect(x, y, w, h, "F"); };
  const logo = (x: number, y: number, w: number) => pdf.addImage(A.logo, "PNG", x, y, w, (w * 100) / 808);
  const head = (n: string) => {
    R(0, 0, 210, 18, dark); logo(16, 5.5, 52);
    T(stamp(L.number), 194, 11, 6.5, "#A2AAB0", false, 90, "right");
    T(L.footer, 16, 290, 6.5, muted);
    T(n, 194, 290, 7, muted, false, 20, "right");
  };

  // Обкладинка
  R(0, 0, 210, 297, dark); logo(17.5, 24, 70); R(17.5, 38, 22, 0.7, gold);
  T(stamp(L.number), 17.5, 66, 9, "#A2AAB0");
  T(model.title.toUpperCase(), 17.5, 89, 23, "#FFFFFF", true, 150);
  T(model.sub, 17.5, 111, 10, gold);
  T(model.coll, 17.5, 123, 8, "#A2AAB0", false, 170);
  T(model.qty, 17.5, 142, 10, "#FFFFFF", true, 170);
  T(L.totalVat + model.total, 17.5, 153, 14, gold, true);
  if (model.client) T(L.forClient + model.client, 17.5, 162, 8, "#A2AAB0", false, 170);
  if (pics[0]) pdf.addImage(pics[0], "JPEG", 0, 172, 210, 70);
  T(L.prepared + model.date, 17.5, 275, 7, "#A2AAB0");
  T(stamp(L.valid), 17.5, 281, 8, gold, true);

  // Зведення. Номер сторінки — справжній (Р-45): зведення може зайняти більше однієї сторінки.
  let pg = 2;
  pdf.addPage(); head(String(pg).padStart(2, "0"));
  T(L.summary, 16, 34, 19, ink);
  T(L.pricesNote + model.date, 16, 41, 8, muted);
  let y = 50;
  const cols = (yy: number, c: string[], bold: boolean, color: string) => {
    T(c[0], 18, yy, 8, color, bold, 8); T(c[1], 26, yy, 8, color, bold, 88);
    T(c[2], 132, yy, 8, color, bold, 20, "right"); T(c[3], 162, yy, 8, color, bold, 32, "right"); T(c[4], 191, yy, 8, color, bold, 32, "right");
  };
  const colHead = () => { R(16, y, 178, 8, "#222C33"); cols(y + 5.4, [...L.cols], true, "#FFFFFF"); y += 8; };
  colHead();
  model.rows.forEach((r, i) => {
    // На продовженні таблиці — новий номер сторінки й ті самі заголовки колонок.
    if (y > 262) { pdf.addPage(); pg++; head(String(pg).padStart(2, "0")); y = 30; colHead(); }
    cols(y + 5.4, [String(i + 1), r.name, r.qUnit, r.slabPrice, r.total], false, dark);
    T(r.format + " / " + r.finish, 26, y + 9.6, 6.5, muted, false, 100);
    pdf.setDrawColor("#E6E7E9"); pdf.line(16, y + 12, 194, y + 12); y += 12;
  });
  R(150, y + 2, 44, 9, gold);
  T(L.totalRow, 18, y + 8, 9, dark, true); T(model.qtyShort, 132, y + 8, 9, dark, true, 60, "right"); T(model.total, 191, y + 8, 9, dark, true, 42, "right");

  // Аркуш на кожен матеріал
  model.rows.forEach((r, i) => {
    pdf.addPage(); pg++; head(String(pg).padStart(2, "0"));
    T(r.name, 16, 34, 19, ink, false, 178);
    T((r.piece ? L.pieceQty : L.qty) + r.q, 16, 44, 8, gold, true);
    if (r.half) T(r.half, 16, 50, 7, muted);
    R(16, 54, 178, 8, "#222C33"); T(r.type.toUpperCase(), 19, 59.5, 7, "#FFFFFF", true, 100); T(r.finish.toUpperCase(), 191, 59.5, 7, "#FFFFFF", true, 60, "right");
    const pic = pics[i + 1];
    if (pic) pdf.addImage(pic, "JPEG", 16, 62, 178, 88);
    else { R(16, 62, 178, 88, "#EDEEF0"); T(L.noPhoto, 19, 107, 8, muted); }
    [[r.piece ? L.pieceFormat : L.format, r.format], [r.piece ? L.pieceArea : L.area, r.area], [L.coll, r.coll]].forEach((f, j) => {
      const x = 16 + j * 60; T(f[0], x, 160, 6.5, muted); T(f[1], x, 167, 8.5, ink, false, 56);
    });
    [[L.priceM2, r.price], [r.piece ? L.pricePiece : L.priceSlab, r.slabPrice], [L.lineSum.replace("{q}", r.q).replace("{p}", r.slabPrice), r.total]].forEach((p, j) => {
      const x = 16 + j * 60; T(p[0], x, 184, 6.5, muted, false, 58); T(p[1], x, 196, 15, j === 2 ? dark : ink, j === 2);
    });
    R(112, 204, 82, 10, gold); T(L.badge.replace("{q}", r.q).replace("{u}", r.qWord.toUpperCase()).replace("{t}", r.total), 116, 210.5, 8, dark, true, 76);
    T(L.terms, 16, 230, 8, ink, true);
    let yy = 236;
    [stamp(L.validTerm), ...L.termsList].forEach((n) => { yy += T(n, 16, yy, 6.8, muted, false, 178) + 1.2; });
    T("+380 97 242 21 21", 194, 279, 7, gold, true, 60, "right");
  });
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
