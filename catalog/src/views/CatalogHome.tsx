// Каталог за макетом FINAL page3: шапка з мохом, «Каталог матеріалів», виробники, фільтри, сітка.
import CatalogHero from "@/components/CatalogHero";
import EarlyLists from "@/components/EarlyLists";
import CatalogGrid from "@/components/CatalogGrid";
import { cardView } from "@/lib/cards";
import JsonLd from "@/components/JsonLd";
import { getMaterials, getFacets, materialGroups } from "@/lib/catalog";
import { categoryBySlug, categoryPath, type Category } from "@/lib/categories";
import { catalogOrder } from "@/lib/order";
import { localBusinessJsonLd, organizationJsonLd, webSiteJsonLd, collectionPageJsonLd, breadcrumbJsonLd } from "@/lib/jsonld";
import { SITE_URL, withBase } from "@/lib/base";
import { pageMeta } from "@/lib/meta";
import Link from "next/link";
import { getT, localePath, type Locale } from "@/i18n";

export const catalogMeta = (locale: Locale) => {
  const t = getT(locale);
  return pageMeta({ title: `${t.catalog.title} | ALTACO`, previewTitle: t.home.title, description: t.catalog.description, previewDescription: t.home.description, path: "/katalog/", image: "/photos/hero/catalog-preview.jpg", locale });
};

export const categoryMeta = (category: Category, locale: Locale) => {
  const { title, description } = category[locale];
  return pageMeta({ title, description, path: categoryPath(category), image: "/photos/hero/catalog-preview.jpg", locale });
};

/** Вступ каталогу: «[слова](категорія)» стають посиланнями кольору самого тексту. */
function LinkedIntro({ text, locale }: { text: string; locale: Locale }) {
  return text.split(/(\[[^\]]+\]\([a-z-]+\))/).map((part) => {
    const [, label, slug] = part.match(/^\[(.+)\]\((.+)\)$/) ?? [];
    return slug ? <Link key={slug} href={localePath(locale, categoryPath(categoryBySlug(slug)!))} style={{ color: "inherit" }}>{label}</Link> : part;
  });
}

/** Каталог або, якщо задано category, сторінка категорії: той самий вигляд, лише її камені (Р-80). */
export default function CatalogHome({ locale, category }: { locale: Locale; category?: Category }) {
  const t = getT(locale);
  const all = catalogOrder(getMaterials());
  const materials = category ? all.filter((m) => materialGroups(m).includes(category.group)) : all;
  const facets = getFacets(materials, locale, all);
  const text = category?.[locale];
  const siteUrl = `${SITE_URL}/`;
  const jsonLd = [
    organizationJsonLd(siteUrl, locale),
    webSiteJsonLd(siteUrl, locale),
    localBusinessJsonLd(siteUrl, locale),
    collectionPageJsonLd(siteUrl, materials.map((m) => ({ name: m.name, url: withBase(localePath(locale, `/katalog/${m.id}/`)) })), text?.h1 ?? t.home.title, text?.description ?? t.catalog.description, locale, category && categoryPath(category)),
    ...(category ? [breadcrumbJsonLd(null, siteUrl, locale, category)] : []),
  ];
  return (
    <div lang={t.htmlLang}>
      <JsonLd blocks={jsonLd} />
      <CatalogHero locale={locale} />
      <main id="catalog" className="wrap catalog-main">
        <h1 className="ghost ghost-dark">{text?.h1 ?? t.catalog.title}</h1>
        <p className="lead" style={{ marginTop: 20 }}>{text ? text.intro : <LinkedIntro text={t.catalog.introLinked} locale={locale} />}</p>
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
        <CatalogGrid cards={materials.map((m) => cardView(m, locale))} facets={facets} category={category?.group} />
      </main>
    </div>
  );
}
