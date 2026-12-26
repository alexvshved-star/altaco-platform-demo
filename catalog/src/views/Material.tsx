// Сторінка матеріалу за макетом FINAL page2, обидві мови (Р-36).
import Link from "next/link";
import { notFound } from "next/navigation";
import MaterialImage from "@/components/MaterialImage";
import JsonLd from "@/components/JsonLd";
import { AddButtons, Gallery } from "@/components/ItemClient";
import CatalogBackLink from "@/components/CatalogBackLink";
import { getMaterials, getMaterialById, typeLabel, finishLabel, imageAlt, orderStep } from "@/lib/catalog";
import { formatPriceM2, slabPricing } from "@/lib/format";
import { productJsonLd, breadcrumbJsonLd } from "@/lib/jsonld";
import { getShowcase, type Showcase } from "@/lib/showcase";
import { SITE_URL } from "@/lib/base";
import { pageMeta } from "@/lib/meta";
import { BUSINESS } from "@/config";
import { getT, localePath, type Locale } from "@/i18n";
import { MATERIAL_EN } from "@/i18n/materials.en";

// Тимчасово (Р-70): усі сторінки в одному вигляді — фото 1 у шапці й у характеристиках, без мініатюр,
// окремого фото сляба, «Використання» та інтер'єру. Повернути повний вигляд: false.
const SIMPLE_VIEW: boolean = true;

export function materialParams() {
  return getMaterials().map((m) => ({ id: m.id }));
}

function find(id: string) {
  const m = getMaterials().find((x) => x.id === id) ?? getMaterialById(id);
  if (!m) notFound();
  return m;
}

export function materialMeta(id: string, locale: Locale) {
  const m = find(id);
  const t = getT(locale);
  const en = locale === "en";
  // SEO з полів матеріалу (Р-29): тип, колекція, обробка, товщина, місто наявності, ціна.
  const typeL = typeLabel(m.type, locale);
  const inStock = m.stockLocation !== "on_order";
  const cityLoc = m.stockLocation === "dnipro" ? t.ui.cityIn.dnipro : t.ui.cityIn.kyiv;
  const finishText = m.finishes.length ? m.finishes.map((f) => finishLabel(f, locale)).join(", ") : "—";
  const thicknessText = m.thicknesses_mm.length ? `${m.thicknesses_mm.join(", ")} ${t.ui.mm}` : "—";
  const priceText = m.priceFromEurM2 ? formatPriceM2(m.priceFromEurM2, locale) : en ? "on request" : "за запитом";
  // Кілька позицій з однаковою назвою: обробка й розмір у заголовку розрізняють сторінки (Р-50).
  const shared = getMaterials().filter((x) => x.name === m.name).length > 1;
  const size = m.slabSize ? `${[m.slabSize.h, m.slabSize.w, ...(m.thicknesses_mm.length ? [m.thicknesses_mm.join("/")] : [])].join(" × ")} ${t.ui.mm}` : "";
  const titleName = shared ? [m.name, finishText, size].filter(Boolean).join(", ") : m.name;
  if (en) {
    const title = inStock
      ? `${titleName} — ${typeL}, ${m.lineName} | slab in stock in ${cityLoc} and to order | ${t.site.name}`
      : `${titleName} — ${typeL}, ${m.lineName} | to order in Ukraine | ${t.site.name}`;
    const description =
      `${m.name}: ${typeL}, ${m.lineName} collection, ${finishText} finish, ${thicknessText} thick. ` +
      `${inStock ? `In stock in ${cityLoc}` : "To order"}. Delivery to order across Ukraine. Price ${priceText}. ${t.site.name}, Kyiv.`;
    return pageMeta({ title, description, path: `/katalog/${m.id}/`, image: m.photos[0], locale });
  }
  const availText = inStock ? `В наявності у ${cityLoc}` : "Під замовлення";
  const title = inStock
    ? `${titleName} — ${typeL}, ${m.lineName} | сляб у ${cityLoc} та під замовлення | ${t.site.name}`
    : `${titleName} — ${typeL}, ${m.lineName} | під замовлення в Україні | ${t.site.name}`;
  const description =
    `${m.name} — ${typeL}, колекція ${m.lineName}, обробка ${finishText}, товщина ${thicknessText}. ` +
    `${availText}. Поставка під замовлення по Україні. Ціна ${priceText}. ${t.site.name}, ${BUSINESS.city}.`;
  return pageMeta({ title, description, path: `/katalog/${m.id}/`, image: m.photos[0], locale });
}

export default function MaterialView({ id, locale }: { id: string; locale: Locale }) {
  const m = find(id);
  const t = getT(locale);
  const en = locale === "en";
  const siteUrl = `${SITE_URL}/`;
  const price = formatPriceM2(m.priceFromEurM2, locale);
  const { areaDisplay, slabPriceDisplay } = slabPricing(m.slabSize, m.priceFromEurM2, locale, m.quotedSlab?.area, m.quotedSlab?.price);
  const description = en ? MATERIAL_EN[m.id] ?? "" : m.description;
  const specs: Array<[string, string]> = [
    [t.card.specType, typeLabel(m.type, locale)],
    [t.card.specLine, m.lineName],
    ...(m.origin && !en ? [[t.card.specOrigin, m.origin] as [string, string]] : []),
    ...(m.color && !en ? [[t.card.specColor, m.color] as [string, string]] : []),
    ...(m.finishes.length ? [[m.finishes.length > 1 ? t.card.specFinishes : t.card.specFinish, m.finishes.map((f) => finishLabel(f, locale)).join(", ")] as [string, string]] : []),
    ...(m.slabSize ? [[t.card.specFormat, `${m.slabSize.h} × ${m.slabSize.w} ${t.ui.mm}`] as [string, string]] : []),
    ...(m.thicknesses_mm.length ? [[t.card.thicknessOne, `${m.thicknesses_mm.join(", ")} ${t.ui.mm}`] as [string, string]] : []),
    ...(areaDisplay ? [[t.card.specArea, areaDisplay] as [string, string]] : []),
  ];
  const sc: Showcase = SIMPLE_VIEW ? {} : getShowcase(m.id);
  const use = en ? sc.useEn : sc.use;
  const heroSrc = sc.hero ?? m.photos[0];
  const gallery = SIMPLE_VIEW ? m.photos.slice(0, 1) : sc.square ? [sc.square] : m.photos;
  const onOrder = m.stockLocation === "on_order";
  const status = onOrder ? t.ui.onOrder : `${t.ui.inStock} · ${m.stockLocation === "dnipro" ? t.ui.city.dnipro : t.ui.city.kyiv}`;
  const priceShort = price.replace(/ \/ (м²|m²)$/, "");
  const slabShort = slabPriceDisplay?.replace(/ \/ (сляб|slab)$/, "") ?? null;
  // Крок кількості: натуральний камінь — цілі сляби; Santa Margherita — 0,5.
  const step = orderStep(m);

  return (
    <div lang={t.htmlLang}>
      <JsonLd blocks={[productJsonLd(m, siteUrl, locale), breadcrumbJsonLd(m, siteUrl, locale)]} />
      <div style={{ background: "#111820" }}>
        <div className="item-hero">
          {heroSrc ? <img src={heroSrc} alt={sc.heroHasName ? m.name : ""} fetchPriority="high" /> : <MaterialImage material={m} className="ph" />}
          {!sc.heroHasName && (
            <>
              <span className="dim" aria-hidden />
              <div className="title" aria-hidden>
                <span className="n h9">{m.name}</span>
                <span className="k">{`${m.lineName} · ${typeLabel(m.type, locale)}`}</span>
              </div>
            </>
          )}
          <span className="chev" aria-hidden><svg viewBox="0 0 30 14" width="30" height="14"><path d="M1 1l14 12L29 1" fill="none" stroke="#FFFFFF" strokeWidth="1.3" /></svg></span>
        </div>
      </div>

      <main className="wrap" style={{ paddingTop: 24, paddingBottom: 40 }}>
        <nav aria-label={t.ui.breadcrumbAria} style={{ marginBottom: 6 }}><CatalogBackLink id={m.id} href={localePath(locale, "/katalog/")} label={t.ui.back} className="ulink" style={{ display: "inline-flex", alignItems: "center", minHeight: 40 }} /></nav>
        <p className="ghost" aria-hidden>{t.ui.specs}</p>
        <div className="spec-grid">
          {gallery.length ? <Gallery photos={gallery} alt={imageAlt(m, locale)} /> : <MaterialImage material={m} className="sq" />}
          <div style={{ minWidth: 0 }}>
            <h1 className="h9" style={{ margin: 0, fontSize: 24, lineHeight: 1.15, color: "#7d8086" }}>{m.name}</h1>
            <span className={`status${onOrder ? " order" : ""}`} style={{ display: "block", marginTop: 6, fontSize: 11 }}>{status}</span>
            {description && <p data-role="description" style={{ margin: "14px 0 0", fontSize: 14, lineHeight: 1.5 }}>{description}</p>}
            <dl className="specs">
              {specs.map(([k, v]) => (
                <div key={k} style={{ display: "contents" }}><dt>{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
          </div>
        </div>

        {sc.slab && <img src={sc.slab} alt={t.ui.slabAlt.replace("{name}", m.name)} loading="lazy" style={{ display: "block", width: "100%", height: "auto", marginTop: 26, background: "#edeef0" }} />}

        <div className="prices">
          <span><span className="v h9" data-role="price" data-price-text={price}>{priceShort}{priceShort !== price && <span className="u"> {t.ui.perM2}</span>}</span></span>
          {slabShort && <span><span className="v h9" data-role="slab-price">{slabShort}</span><span className="u">/ {t.ui.slabUnit}</span></span>}
          <span className="note">{t.card.priceNote}</span>
        </div>
        <AddButtons id={m.id} step={step} />
      </main>

      {use && (
        <section style={{ borderTop: "1px solid #e6e7e9" }}>
          <div className="wrap" style={{ paddingTop: 26, paddingBottom: 30 }}>
            <h2 className="ghost">{t.ui.use}</h2>
            <p className="lead" style={{ fontSize: 13 }}>{use}</p>
          </div>
        </section>
      )}
      {sc.interior && (
        <div style={{ background: "#111820", paddingBottom: 28 }}>
          <img src={sc.interior} alt={t.ui.interiorAlt.replace("{name}", m.name)} loading="lazy" style={{ display: "block", width: "100%", maxWidth: 1280, height: "auto", margin: "0 auto" }} />
        </div>
      )}
    </div>
  );
}
