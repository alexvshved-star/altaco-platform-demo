// Сторінка матеріалу за макетом FINAL page2. Генерується лише для видимих позицій;
// решта — 404 (dynamicParams = false), як і раніше (PHASE1_BRIEF §6).
import Link from "next/link";
import { notFound } from "next/navigation";
import MaterialImage from "@/components/MaterialImage";
import JsonLd from "@/components/JsonLd";
import { AddButtons, Gallery } from "@/components/ItemClient";
import { getMaterials, getMaterialById, typeLabel, finishLabel, imageAlt } from "@/lib/catalog";
import { formatPriceM2, slabPricing } from "@/lib/format";
import { productJsonLd, breadcrumbJsonLd } from "@/lib/jsonld";
import { getShowcase } from "@/lib/showcase";
import { SITE_URL } from "@/lib/base";
import { pageMeta } from "@/lib/meta";
import { BUSINESS } from "@/config";
import { t } from "@/i18n/uk";

export const dynamicParams = false;

export function generateStaticParams() {
  return getMaterials().map((m) => ({ id: m.id }));
}

type Params = Promise<{ id: string }>;

function find(id: string) {
  const m = getMaterials().find((x) => x.id === id) ?? getMaterialById(id);
  if (!m) notFound();
  return m;
}

export async function generateMetadata({ params }: { params: Params }) {
  const m = find((await params).id);
  // SEO з полів матеріалу (Р-29): тип, колекція, обробка, товщина, місто наявності, ціна.
  const typeL = typeLabel(m.type);
  const inStock = m.stockLocation !== "on_order";
  const cityLoc = m.stockLocation === "dnipro" ? "Дніпрі" : "Києві";
  const finishText = m.finishes.length ? m.finishes.map(finishLabel).join(", ") : "—";
  const thicknessText = m.thicknesses_mm.length ? `${m.thicknesses_mm.join(", ")} мм` : "—";
  const availText = inStock ? `В наявності у ${cityLoc}` : "Під замовлення";
  const priceText = m.priceFromEurM2 ? formatPriceM2(m.priceFromEurM2) : "за запитом";
  const title = inStock
    ? `${m.name} — ${typeL}, ${m.lineName} | сляб у ${cityLoc} та під замовлення | ${t.site.name}`
    : `${m.name} — ${typeL}, ${m.lineName} | під замовлення в Україні | ${t.site.name}`;
  const description =
    `${m.name} — ${typeL}, колекція ${m.lineName}, обробка ${finishText}, товщина ${thicknessText}. ` +
    `${availText}. Поставка під замовлення по Україні. Ціна ${priceText}. ${t.site.name}, ${BUSINESS.city}.`;
  return pageMeta({ title, description, path: `/katalog/${m.id}/`, image: m.photos[0] });
}

export default async function MaterialPage({ params }: { params: Params }) {
  const m = find((await params).id);
  const siteUrl = `${SITE_URL}/`;
  const price = formatPriceM2(m.priceFromEurM2);
  const { areaDisplay, slabPriceDisplay } = slabPricing(m.slabSize, m.priceFromEurM2);
  const specs: Array<[string, string]> = [
    [t.card.specType, typeLabel(m.type)],
    [t.card.specLine, m.lineName],
    ...(m.origin ? [[t.card.specOrigin, m.origin] as [string, string]] : []),
    ...(m.color ? [[t.card.specColor, m.color] as [string, string]] : []),
    ...(m.finishes.length ? [[m.finishes.length > 1 ? t.card.specFinishes : t.card.specFinish, m.finishes.map(finishLabel).join(", ")] as [string, string]] : []),
    ...(m.slabSize ? [[t.card.specFormat, `${m.slabSize.h} × ${m.slabSize.w} мм`] as [string, string]] : []),
    ...(m.thicknesses_mm.length ? [[t.card.thicknessOne, `${m.thicknesses_mm.join(", ")} мм`] as [string, string]] : []),
    ...(areaDisplay ? [[t.card.specArea, areaDisplay] as [string, string]] : []),
  ];
  const sc = getShowcase(m.id);
  const heroSrc = sc.hero ?? m.photos[0];
  const gallery = sc.square ? [sc.square] : m.photos;
  const onOrder = m.stockLocation === "on_order";
  const status = onOrder ? t.ui.onOrder : `${t.ui.inStock} · ${m.stockLocation === "dnipro" ? "Дніпро" : "Київ"}`;
  const priceShort = price.replace(" / м²", "");
  const slabShort = slabPriceDisplay?.replace(" / сляб", "") ?? null;
  // Крок кількості: натуральний камінь — цілі сляби; Santa Margherita — 0,5.
  const step = m.line === "santa-margherita" ? 0.5 : 1;

  return (
    <>
      <JsonLd blocks={[productJsonLd(m, siteUrl), breadcrumbJsonLd(m, siteUrl)]} />
      <div style={{ background: "#111820" }}>
        <div className="item-hero">
          {heroSrc ? <img src={heroSrc} alt={sc.heroHasName ? m.name : ""} fetchPriority="high" /> : <MaterialImage material={m} className="ph" />}
          {!sc.heroHasName && (
            <>
              <span className="dim" aria-hidden />
              <div className="title" aria-hidden>
                <span className="n h9">{m.name}</span>
                <span className="k">{`${m.lineName} · ${typeLabel(m.type)}`}</span>
              </div>
            </>
          )}
          <span className="chev" aria-hidden><svg viewBox="0 0 30 14" width="30" height="14"><path d="M1 1l14 12L29 1" fill="none" stroke="#FFFFFF" strokeWidth="1.3" /></svg></span>
        </div>
      </div>

      <main className="wrap" style={{ paddingTop: 24, paddingBottom: 40 }}>
        <nav aria-label="Шлях" style={{ marginBottom: 6 }}><Link href="/" className="ulink" style={{ display: "inline-flex", alignItems: "center", minHeight: 40 }}>{t.ui.back}</Link></nav>
        <p className="ghost" aria-hidden>{t.ui.specs}</p>
        <div className="spec-grid">
          {gallery.length ? <Gallery photos={gallery} alt={imageAlt(m)} /> : <MaterialImage material={m} className="sq" />}
          <div style={{ minWidth: 0 }}>
            <h1 className="h9" style={{ margin: 0, fontSize: 24, lineHeight: 1.15, color: "#7d8086" }}>{m.name}</h1>
            <span className={`status${onOrder ? " order" : ""}`} style={{ display: "block", marginTop: 6, fontSize: 11 }}>{status}</span>
            {m.description && <p style={{ margin: "14px 0 0", fontSize: 14, lineHeight: 1.5 }}>{m.description}</p>}
            <dl className="specs">
              {specs.map(([k, v]) => (
                <div key={k} style={{ display: "contents" }}><dt>{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
          </div>
        </div>

        {sc.slab && <img src={sc.slab} alt={t.ui.slabAlt.replace("{name}", m.name)} loading="lazy" style={{ display: "block", width: "100%", height: "auto", marginTop: 26, background: "#edeef0" }} />}

        <div className="prices">
          <span><span className="v h9" data-role="price" data-price-text={price}>{priceShort}{priceShort !== price && <span className="u"> / м²</span>}</span></span>
          {slabShort && <span><span className="v h9" data-role="slab-price">{slabShort}</span><span className="u">/ СЛЯБ</span></span>}
          <span className="note">{t.card.priceNote}</span>
        </div>
        <AddButtons id={m.id} step={step} />
      </main>

      {sc.use && (
        <section style={{ borderTop: "1px solid #e6e7e9" }}>
          <div className="wrap" style={{ paddingTop: 26, paddingBottom: 30 }}>
            <h2 className="ghost">{t.ui.use}</h2>
            <p className="lead" style={{ fontSize: 13 }}>{sc.use}</p>
          </div>
        </section>
      )}
      {sc.interior && (
        <div style={{ background: "#111820", paddingBottom: 28 }}>
          <img src={sc.interior} alt={t.ui.interiorAlt.replace("{name}", m.name)} loading="lazy" style={{ display: "block", width: "100%", maxWidth: 1280, height: "auto", margin: "0 auto" }} />
        </div>
      )}
    </>
  );
}
