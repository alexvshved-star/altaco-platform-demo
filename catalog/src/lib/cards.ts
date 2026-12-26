// Вигляд картки каталогу (серверна частина): усе, що потрібно клієнтській сітці з фільтрами.
import { typeLabel, finishLabel, materialColors, materialGroups, imageAlt } from "./catalog";
import { formatPriceM2 } from "./format";
import { placeholderSvg } from "./placeholder";
import { withBase } from "./base";
import { getT, localePath, type Locale } from "../i18n";
import type { Material } from "./types";

export interface CardView {
  id: string;
  name: string;
  url: string;
  photo: string | null;
  alt: string;
  placeholder: string | null;
  meta: string;
  priceText: string;
  priceShort: string;
  hasPrice: boolean;
  price: number | null;
  status: string;
  onOrder: boolean;
  published: boolean;
  facets: Record<string, string[]>;
}

export function cardView(m: Material, locale: Locale = "uk"): CardView {
  const t = getT(locale);
  const priceText = formatPriceM2(m.priceFromEurM2, locale);
  const priceShort = priceText.replace(/ \/ (м²|m²)$/, "");
  const onOrder = m.stockLocation === "on_order";
  return {
    id: m.id,
    name: m.name,
    url: withBase(localePath(locale, `/katalog/${m.id}/`)),
    photo: m.photos[0] ?? null,
    alt: imageAlt(m, locale),
    placeholder: m.photos[0] ? null : placeholderSvg(m.id, m.name),
    meta: [
      typeLabel(m.type, locale),
      m.finishes.map((f) => finishLabel(f, locale)).join(", "),
      m.slabSize && m.thicknesses_mm.length ? `${m.slabSize.h} × ${m.slabSize.w} × ${m.thicknesses_mm.join("/")} ${t.ui.mm}`.replaceAll(" ", "\u00a0") // розмір переноситься цілим
        : m.thicknesses_mm.length ? `${m.thicknesses_mm.join(", ")} ${t.ui.mm}` : "",
    ].filter(Boolean).join(" · "),
    priceText,
    priceShort,
    hasPrice: priceShort !== priceText,
    price: m.priceFromEurM2,
    status: onOrder ? t.ui.onOrder : `${t.ui.inStock} · ${m.stockLocation === "dnipro" ? t.ui.city.dnipro : t.ui.city.kyiv}`,
    onOrder,
    published: m.published,
    facets: {
      group: materialGroups(m),
      finish: m.finishes,
      color: materialColors(m),
      thickness: m.thicknesses_mm.map(String),
    },
  };
}
