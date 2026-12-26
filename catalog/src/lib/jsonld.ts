// JSON-LD Schema.org. ГЕНЕРУЄТЬСЯ з контракту, не пишеться руками:
// ціна в розмітці фізично не може розійтися з ціною в DOM — обидві з priceForSchema().
// Жодних draft/hidden у production JSON-LD (на вхід ідуть лише published-матеріали).

import { BUSINESS } from "../config";
import { areaLabel, priceForSchema } from "./format";
import { typeLabel, finishLabel, materialColors, colorLabel, materialAreaM2 } from "./catalog";
import { withBase } from "./base";
import type { Material } from "./types";
import { getT, localePath, type Locale } from "../i18n";
import { MATERIAL_EN } from "../i18n/materials.en";
import { getMuz } from "../i18n/muz";
import { categoryOf, categoryPath, type Category } from "./categories";

// Рядки розмітки двома мовами (Р-58). Контактні дані ті самі, що в BUSINESS і на сторінках.
const L = {
  uk: {
    country: "Україна", city: BUSINESS.city as string, street: BUSINESS.street as string, mm: "мм", home: "Головна", catalog: "Каталог",
    finish: "Фініш", thickness: "Товщина", format: "Формат слябу", area: "Площа слябу", use: "Застосування",
  },
  en: {
    country: "Ukraine", city: "Kyiv", street: "7 Budindustrii St", mm: "mm", home: "Home", catalog: "Catalogue",
    finish: "Finish", thickness: "Thickness", format: "Slab format", area: "Slab area", use: "Application",
  },
} as const;

const abs = (path: string, siteUrl: string, l: Locale) => new URL(withBase(localePath(l, path)), siteUrl).href;
const postalAddress = (l: Locale) => ({
  "@type": "PostalAddress",
  streetAddress: L[l].street,
  addressLocality: L[l].city,
  postalCode: BUSINESS.postalCode,
  addressCountry: BUSINESS.country,
});

const AVAIL_URL: Record<Material["availability"], string> = {
  InStock: "https://schema.org/InStock",
  PreOrder: "https://schema.org/PreOrder",
};

export function productJsonLd(m: Material, siteUrl: string, l: Locale = "uk"): Record<string, unknown> {
  const s = L[l];
  const url = abs(`/katalog/${m.id}/`, siteUrl, l);
  // Застосування в контракті лише українською, тож в англійській розмітці його немає.
  const description = l === "en" ? MATERIAL_EN[m.id] : m.description;
  const price = priceForSchema(m.priceFromEurM2);
  const colors = materialColors(m);
  const color = colors.length ? colorLabel(colors[0], l) : undefined;
  const finishes = m.finishes.map((f) => finishLabel(f, l)).join(", ") || undefined;
  const size = m.slabSize ? `${m.slabSize.h} × ${m.slabSize.w} ${s.mm}` : undefined;
  const areaM2 = materialAreaM2(m);
  const area = areaM2 != null ? areaLabel(areaM2, l) : undefined;
  const thickness = m.thicknesses_mm.length ? `${m.thicknesses_mm.join(", ")} ${s.mm}` : undefined;

  const offer: Record<string, unknown> = {
    "@type": "Offer",
    priceCurrency: "EUR",
    availability: AVAIL_URL[m.availability],
    itemCondition: "https://schema.org/NewCondition",
    areaServed: s.country,
    url,
    seller: { "@type": "Organization", name: BUSINESS.name },
  };
  // Свідомо НЕ публікуємо фейкову ціну 0 (DECISIONS §3). Ціна йде лише коли реальна.
  if (price) {
    offer.price = price;
    offer.priceSpecification = {
      "@type": "UnitPriceSpecification",
      price,
      priceCurrency: "EUR",
      referenceQuantity: { "@type": "QuantitativeValue", unitCode: "MTK", value: 1 },
    };
  }

  // Публічні характеристики як PropertyValue (лише дозволені поля).
  const props: { name: string; value: string }[] = [];
  if (finishes) props.push({ name: s.finish, value: finishes });
  if (thickness) props.push({ name: s.thickness, value: thickness });
  if (size) props.push({ name: s.format, value: size });
  if (area) props.push({ name: s.area, value: area });
  if (l === "uk") for (const a of m.applications) props.push({ name: s.use, value: a });

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: m.name,
    ...(description ? { description } : {}),
    ...(m.photos[0] ? { image: new URL(m.photos[0], siteUrl).href } : {}),
    category: typeLabel(m.type, l),
    brand: { "@type": "Brand", name: m.lineName },
    url,
    material: typeLabel(m.type, l),
    ...(color ? { color } : {}),
    ...(props.length
      ? { additionalProperty: props.map((p) => ({ "@type": "PropertyValue", name: p.name, value: p.value })) }
      : {}),
    offers: offer,
  };
}

/** Головна → Каталог → категорія → матеріал; на сторінці категорії шлях закінчується нею (Р-80). */
export function breadcrumbJsonLd(m: Material | null, siteUrl: string, l: Locale = "uk", category: Category | null = m && categoryOf(m)): Record<string, unknown> {
  const path: [string, string][] = [
    [L[l].home, "/"],
    [L[l].catalog, "/katalog/"],
    ...(category ? [[category[l].name, categoryPath(category)] as [string, string]] : []),
    ...(m ? [[m.name, `/katalog/${m.id}/`] as [string, string]] : []),
  ];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: path.map(([name, p], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(p, siteUrl, l) })),
  };
}

/** Organization — стабільна сутність бренду (логотип, контакт, посилання). */
export function organizationJsonLd(siteUrl: string, l: Locale = "uk"): Record<string, unknown> {
  const home = abs("/", siteUrl, l);
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: BUSINESS.name,
    url: home,
    logo: new URL(withBase("/favicon.svg"), siteUrl).href,
    email: BUSINESS.email,
    telephone: BUSINESS.phone,
    address: postalAddress(l),
    areaServed: L[l].country,
  };
}

/** WebSite — для site-links / розуміння сайту пошуковиками. */
export function webSiteJsonLd(siteUrl: string, l: Locale = "uk"): Record<string, unknown> {
  const home = abs("/", siteUrl, l);
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: BUSINESS.name,
    description: getT(l).home.description,
    url: home,
    inLanguage: l,
    publisher: { "@type": "Organization", name: BUSINESS.name },
  };
}

/** CollectionPage — каталог як колекція продуктів (ItemList із published-позицій). */
export function collectionPageJsonLd(
  siteUrl: string,
  items: { name: string; url: string }[],
  title: string,
  description: string,
  l: Locale = "uk",
  path = "/katalog/",
): Record<string, unknown> {
  const home = abs("/", siteUrl, l);
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: title,
    description,
    url: abs(path, siteUrl, l),
    inLanguage: l,
    isPartOf: { "@type": "WebSite", name: BUSINESS.name, url: home },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: items.length,
      itemListElement: items.map((it, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: it.name,
        url: new URL(it.url, siteUrl).href,
      })),
    },
  };
}

export function localBusinessJsonLd(siteUrl: string, l: Locale = "uk"): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: BUSINESS.name,
    slogan: BUSINESS.tagline,
    url: abs("/", siteUrl, l),
    telephone: BUSINESS.phone,
    email: BUSINESS.email,
    address: postalAddress(l),
    openingHours: BUSINESS.hours,
    areaServed: L[l].country,
  };
}

/** Muz Stone — окрема компанія: без зв'язку з ALTACO, оцінок, годин роботи й цін (Р-79). Усе з текстів сторінки. */
export function muzBusinessJsonLd(siteUrl: string, l: Locale = "uk"): Record<string, unknown> {
  const { name, contacts, home } = getMuz(l);
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name,
    url: abs("/muzstone/", siteUrl, l),
    telephone: contacts.phones,
    email: contacts.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: contacts.address[1],
      addressLocality: contacts.address[0].replace(/^м\. /, "").replace(/,$/, ""),
      addressCountry: "UA",
    },
    makesOffer: home.services.map((s) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: s.t, description: s.d.join(" ") },
    })),
  };
}
