// Презентація компанії ALTACO у PDF (Р-37), українською й англійською.
// Лише наявні дані: тексти сайту й слова Олександра (src/i18n), каталог із контракту
// (ціни, розміри, наявність — без кількостей), фото з public/. Запуск: npm run presentation.
// Результат: public/pdf/ALTACO_presentation_uk.pdf і _en.pdf (комітяться, бо сайт статичний).
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { jsPDF } from "jspdf";

const root = process.cwd();
const pub = (p) => path.join(root, "public", p);
const dataPath = path.join(root, "..", "data", "altaco_materials.json");
const contract = JSON.parse(readFileSync(dataPath, "utf-8"));
const materials = contract.materials.filter((m) => m.published === true);

const L = {
  uk: {
    title: "Презентація компанії", tagline: "STONE · INTERIORS · ATELIER", year: "Київ · 2026",
    aboutH: "Хто ми",
    about: [
      "ALTACO — постачальник преміального натурального каменю, штучного каменю та кераміки. Ми відбираємо кожен сляб особисто, працюємо напряму з кар'єрами та фабриками Італії й Бразилії та супроводжуємо проєкт від вибору матеріалу до монтажу.",
      "ALTACO — офіційний представник Bagnara, Santa Margherita, Marmo Elite та GR Marmi в Україні. Наш склад розташований у Києві, на вулиці Будіндустрії, 7.",
    ],
    advH: "Наші переваги",
    advs: [["17+", "років на ринку"], ["70+", "реалізованих проєктів"], ["20+", "постачальників з різних частин світу"], ["8", "сертифікатів якості"]],
    partnersH: "Офіційне представництво в Україні",
    partnersLead: "Працюємо напряму з кар'єрами та фабриками Італії й Бразилії.",
    catH: "Матеріали в каталозі",
    catLead: "Ціни в євро з ПДВ, розрахунок у гривні за курсом на день оплати. Наявність і резерв підтверджує менеджер.",
    perM2: "/ м²", perSlab: "/ сляб", mm: "мм", inStock: "в наявності", onOrder: "під замовлення", city: { kyiv: "Київ", dnipro: "Дніпро" },
    types: { "sm-quartz": "SM Кварц", quartzite: "кварцит", marble: "мармур", granite: "граніт", travertine: "травертин", onyx: "онікс", labradorite: "лабрадорит" },
    finishes: { "sm-silk": "Silk", metropolis: "Metropolis", polished: "полірований", satinato: "сатин", spazzolato: "браширований", levigato: "матовий", pec: "структурований", raw: "пильний" },
    muzH: "Muz Stone: виготовлення й монтаж",
    muzLead: "Кам'яна мануфактура в Дніпрі, партнер ALTACO. Повний цикл робіт: від підбору та проєктування до монтажу.",
    steps: ["Знайомство та вибір матеріалу", "Проєктування", "Точні заміри", "Виготовлення", "Доставка та монтаж", "Сервіс та підтримка"],
    works: [["kaminy", "Каміни"], ["stilnytsi", "Стільниці та барні стійки"], ["oblytsiuvannia", "Облицювання"], ["pidloha", "Підлога"], ["skhody", "Сходи"], ["interier", "Елементи інтер'єру"], ["fasady", "Фасади і благоустрій"], ["barbekiu", "Барбекю"]],
    contactsH: "Контакти",
    altaco: ["ТОВ «АЛТАКО» · ЄДРПОУ 41328248", "Київ, вул. Будіндустрії, 7", "+380 97 242 21 21", "altacostone@gmail.com", "Telegram: t.me/ALTACO_STONE"],
    muz: ["Дніпро, вул. Симиренківська, 3", "+38 (096) 986 76 29", "+38 (097) 936 28 66"],
    site: "Каталог онлайн:",
    url: "alexvshved-star.github.io/altaco-platform-demo",
  },
  en: {
    title: "Company presentation", tagline: "STONE · INTERIORS · ATELIER", year: "Kyiv · 2026",
    aboutH: "About us",
    about: [
      "ALTACO supplies premium natural stone, engineered stone and ceramics. We select every slab in person, work directly with quarries and factories in Italy and Brazil, and support each project from material selection to installation.",
      "ALTACO is the official representative of Bagnara, Santa Margherita, Marmo Elite and GR Marmi in Ukraine. Our warehouse is in Kyiv, at 7 Budindustrii Street.",
    ],
    advH: "Our advantages",
    advs: [["17+", "years on the market"], ["70+", "completed projects"], ["20+", "suppliers from around the world"], ["8", "quality certificates"]],
    partnersH: "Official representative in Ukraine",
    partnersLead: "We work directly with quarries and factories in Italy and Brazil.",
    catH: "Materials in the catalogue",
    catLead: "Prices in euros, VAT included, paid in UAH at the rate on the day of payment. A manager confirms availability and reservation.",
    perM2: "/ m²", perSlab: "/ slab", mm: "mm", inStock: "in stock", onOrder: "to order", city: { kyiv: "Kyiv", dnipro: "Dnipro" },
    types: { "sm-quartz": "SM Quartz", quartzite: "quartzite", marble: "marble", granite: "granite", travertine: "travertine", onyx: "onyx", labradorite: "labradorite" },
    finishes: { "sm-silk": "Silk", metropolis: "Metropolis", polished: "polished", satinato: "satin", spazzolato: "brushed", levigato: "honed", pec: "textured", raw: "sawn" },
    muzH: "Muz Stone: fabrication and installation",
    muzLead: "A stone workshop in Dnipro and ALTACO's partner. The full cycle of work, from selection and design to installation.",
    steps: ["Getting to know you and choosing the material", "Design", "Precise measurements", "Fabrication", "Delivery and installation", "Service and support"],
    works: [["kaminy", "Fireplaces"], ["stilnytsi", "Countertops and bar counters"], ["oblytsiuvannia", "Cladding"], ["pidloha", "Flooring"], ["skhody", "Stairs"], ["interier", "Interior pieces"], ["fasady", "Facades and landscaping"], ["barbekiu", "Barbecue"]],
    contactsH: "Contacts",
    altaco: ["ALTACO LLC · EDRPOU code 41328248", "7 Budindustrii St, Kyiv", "+380 97 242 21 21", "altacostone@gmail.com", "Telegram: t.me/ALTACO_STONE"],
    muz: ["3 Symyrenkivska St, Dnipro", "+38 (096) 986 76 29", "+38 (097) 936 28 66"],
    site: "Online catalogue:",
    url: "alexvshved-star.github.io/altaco-platform-demo/en/",
  },
};
const PARTNERS = ["Bagnara", "Santa Margherita", "Marmo Elite", "GR Marmi"];

const jpeg = async (file, w, h) => "data:image/jpeg;base64," + (await sharp(file).resize(w, h, { fit: "cover" }).jpeg({ quality: 82 }).toBuffer()).toString("base64");
const font = (f) => readFileSync(pub(`pdf/${f}`)).toString("base64");
const logo = "data:image/png;base64," + readFileSync(pub("pdf/altaco-logo.png")).toString("base64");
const eur = (n, loc) => "€" + new Intl.NumberFormat(loc === "en" ? "en-GB" : "uk-UA", { maximumFractionDigits: 0 }).format(n).replace(/[\u00A0\u202F]/g, " ");

async function build(loc) {
  const t = L[loc];
  const W = 297, H = 210;
  const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "landscape", compress: true });
  pdf.addFileToVFS("Arimo-Regular.ttf", font("Arimo-Regular.ttf")); pdf.addFont("Arimo-Regular.ttf", "Arimo", "normal");
  pdf.addFileToVFS("Arimo-Bold.ttf", font("Arimo-Bold.ttf")); pdf.addFont("Arimo-Bold.ttf", "Arimo", "bold");
  pdf.setProperties({ title: `ALTACO — ${t.title}`, author: "ALTACO" });
  const dark = "#111820", gold = "#AD8B4F", ink = "#3F464C", muted = "#7D8086", ghost = "#B9BCC2", light = "#A2AAB0";
  const T = (s, x, y, size = 10, color = ink, bold = false, width = 260, align) => {
    pdf.setFont("Arimo", bold ? "bold" : "normal"); pdf.setFontSize(size); pdf.setTextColor(color);
    const lines = pdf.splitTextToSize(String(s), width);
    pdf.text(lines, x, y, align ? { align } : undefined);
    return lines.length * size * 0.42;
  };
  const R = (x, y, w, h, c) => { pdf.setFillColor(c); pdf.rect(x, y, w, h, "F"); };
  let page = 1;
  const head = (dk = false) => {
    if (dk) R(0, 0, W, H, dark);
    R(0, 0, W, 16, dark); pdf.addImage(logo, "PNG", 14, 5, 48, 6);
    T(t.title.toUpperCase(), W - 14, 10, 6.5, light, false, 120, "right");
    T(String(++page).padStart(2, "0"), W - 14, H - 8, 7, dk ? light : muted, false, 20, "right");
    T("ALTACO · " + t.tagline, 14, H - 8, 6.5, dk ? light : muted);
  };

  // 1. Обкладинка
  R(0, 0, W, H, dark);
  pdf.addImage(await jpeg(pub("photos/hero/moss-1280.webp"), 1600, 1132), "JPEG", 130, 0, 167, H);
  pdf.addImage(logo, "PNG", 18, 34, 96, 12);
  R(18, 54, 26, 0.8, gold);
  T(t.tagline, 18, 68, 9, light);
  T(t.title.toUpperCase(), 18, 112, 22, "#FFFFFF", true, 105);
  T(t.year, 18, 188, 9, gold);

  // 2. Хто ми + переваги
  pdf.addPage(); head();
  T(t.aboutH, 14, 40, 30, ghost, true);
  let y = 56;
  t.about.forEach((p) => { y += T(p, 14, y, 11, ink, false, 150) + 5; });
  pdf.addImage(await jpeg(pub("img/adv-texture.webp"), 900, 1100), "JPEG", 180, 24, 103, 125);
  R(14, 150, 269, 44, dark);
  T(t.advH.toUpperCase(), 20, 160, 8, gold, true);
  t.advs.forEach(([n, l], i) => {
    const x = 20 + i * 66; T(n, x, 178, 24, "#FFFFFF", true); T(l, x, 186, 8, light, false, 60);
  });

  // 3. Виробники
  pdf.addPage(); head();
  T(t.partnersH, 14, 40, 26, ghost, true, 269);
  T(t.partnersLead, 14, 54, 11, ink);
  PARTNERS.forEach((n, i) => {
    const x = 14 + (i % 2) * 136, yy = 70 + Math.floor(i / 2) * 58;
    pdf.setDrawColor(gold); pdf.setLineWidth(0.5); pdf.rect(x, yy, 130, 50);
    T(n.toUpperCase(), x + 10, yy + 30, 20, dark, true, 115);
  });

  // 4–5. Матеріали: 6 на сторінку
  const per = 6;
  for (let s = 0; s < materials.length; s += per) {
    pdf.addPage(); head();
    T(t.catH, 14, 36, 22, ghost, true, 269);
    T(t.catLead, 14, 44, 8, muted, false, 269);
    const chunk = materials.slice(s, s + per);
    for (let i = 0; i < chunk.length; i++) {
      const m = chunk[i];
      const x = 14 + (i % 3) * 91, yy = 52 + Math.floor(i / 3) * 74;
      const photo = ["webp", "jpg", "jpeg"].map((e) => pub(`photos/${m.id}/1.${e}`)).find(existsSync);
      if (photo) pdf.addImage(await jpeg(photo, 700, 400), "JPEG", x, yy, 85, 48);
      else R(x, yy, 85, 48, "#EDEEF0");
      T(m.name, x, yy + 54, 11, dark, true, 85);
      const fin = (m.finishes ?? (m.finish ? [m.finish] : [])).map((f) => t.finishes[f] ?? f).join(", ");
      const size = m.slab_size_mm ? `${m.slab_size_mm.h} × ${m.slab_size_mm.w}${m.thicknesses_mm?.length ? " × " + m.thicknesses_mm.join("/") : ""} ${t.mm}` : "";
      T([t.types[m.type] ?? m.type, fin, size].filter(Boolean).join(" · "), x, yy + 59, 7, muted, false, 85);
      const st = m.stock_location === "on_order" || !m.stock_location ? t.onOrder : `${t.inStock} · ${t.city[m.stock_location] ?? ""}`;
      const slabPrice = m.slab_groups?.length === 1 ? m.slab_groups[0].price_eur_slab : null;
      T(slabPrice ? `${eur(slabPrice, loc)} ${t.perSlab}` : m.price_eur_m2 ? `${eur(m.price_eur_m2, loc)} ${t.perM2}` : "", x, yy + 66, 10, gold, true, 50);
      T(st, x + 85, yy + 66, 7, m.stock_location === "on_order" ? "#D1102A" : ink, false, 40, "right");
    }
  }

  // 6. Muz Stone
  pdf.addPage(); head(true);
  T(t.muzH, 14, 36, 22, "#FFFFFF", true, 269);
  T(t.muzLead, 14, 46, 9, light, false, 180);
  t.steps.forEach((s, i) => { T(`${i + 1}`, 14, 62 + i * 9, 10, gold, true); T(s, 22, 62 + i * 9, 9, "#FFFFFF", false, 90); });
  const ws = t.works;
  for (let i = 0; i < ws.length; i++) {
    const [id, name] = ws[i];
    const x = 114 + (i % 4) * 42, yy = 54 + Math.floor(i / 4) * 66;
    pdf.addImage(await jpeg(pub(`muz/works/${id}.webp`), 500, 500), "JPEG", x, yy, 39, 39);
    T(name, x, yy + 45, 7.5, "#FFFFFF", false, 39);
  }

  // 7. Контакти
  pdf.addPage(); head();
  T(t.contactsH, 14, 40, 30, ghost, true);
  T("ALTACO", 14, 64, 12, dark, true);
  t.altaco.forEach((l, i) => T(l, 14, 74 + i * 8, 10, ink));
  T("MUZ STONE", 150, 64, 12, dark, true);
  t.muz.forEach((l, i) => T(l, 150, 74 + i * 8, 10, ink));
  R(14, 150, 269, 26, dark);
  T(t.site, 20, 161, 8, light); T(t.url, 20, 169, 11, gold, true, 250);

  return Buffer.from(pdf.output("arraybuffer"));
}

for (const loc of ["uk", "en"]) {
  const buf = await build(loc);
  const out = pub(`pdf/ALTACO_presentation_${loc}.pdf`);
  writeFileSync(out, buf);
  console.log(`✓ ${path.relative(root, out)} — ${(buf.length / 1024).toFixed(0)} KB`);
}
