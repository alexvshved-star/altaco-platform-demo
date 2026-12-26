// Каталог за макетом FINAL page3: шапка з мохом, «Каталог матеріалів», виробники, фільтри, сітка.
import CatalogHero from "@/components/CatalogHero";
import EarlyLists from "@/components/EarlyLists";
import CatalogGrid from "@/components/CatalogGrid";
import { cardView } from "@/lib/cards";
import JsonLd from "@/components/JsonLd";
import { getMaterials, getFacets } from "@/lib/catalog";
import { catalogOrder } from "@/lib/order";
import { localBusinessJsonLd, organizationJsonLd, webSiteJsonLd, collectionPageJsonLd } from "@/lib/jsonld";
import { SITE_URL, withBase } from "@/lib/base";
import { pageMeta } from "@/lib/meta";
import { getT, localePath, type Locale } from "@/i18n";

export const catalogMeta = (locale: Locale) => {
  const t = getT(locale);
  return pageMeta({ title: `${t.catalog.title} | ALTACO`, previewTitle: t.home.title, description: t.home.description, path: "/katalog/", image: "/photos/hero/catalog-preview.jpg", locale });
};

export default function CatalogHome({ locale }: { locale: Locale }) {
  const t = getT(locale);
  const materials = catalogOrder(getMaterials());
  const facets = getFacets(materials, locale);
  const siteUrl = `${SITE_URL}/`;
  const jsonLd = [
    organizationJsonLd(siteUrl, locale),
    webSiteJsonLd(siteUrl, locale),
    localBusinessJsonLd(siteUrl, locale),
    collectionPageJsonLd(siteUrl, materials.map((m) => ({ name: m.name, url: withBase(localePath(locale, `/katalog/${m.id}/`)) })), t.home.title, t.home.description, locale),
  ];
  return (
    <div lang={t.htmlLang}>
      <JsonLd blocks={jsonLd} />
      <CatalogHero locale={locale} />
      <main id="catalog" className="wrap catalog-main">
        <h1 className="ghost ghost-dark">{t.catalog.title}</h1>
        <p className="lead" style={{ marginTop: 20 }}>{t.catalog.intro}</p>
        <div className="producers">
          <span style={{ fontSize: 13, color: "#5e636a" }}>{t.ui.producers}</span>
          <span className="producer">
            <span className="flag" aria-hidden><span style={{ background: "#3FA142" }} /><span style={{ background: "#fff" }} /><span style={{ background: "#E3262A" }} /></span>
            <span style={{ fontSize: 11, letterSpacing: "0.06em" }}>{t.ui.italy}</span>
          </span>
          <span className="producer">
            <span className="flag" aria-hidden><span style={{ background: "#3FA142" }} /><span style={{ background: "#F2C230" }} /><span style={{ background: "#2E4F9E" }} /></span>
            <span style={{ fontSize: 11, letterSpacing: "0.06em" }}>{t.ui.brazil}</span>
          </span>
        </div>
        <EarlyLists />
        <CatalogGrid cards={materials.map((m) => cardView(m, locale))} facets={facets} />
      </main>
    </div>
  );
}
