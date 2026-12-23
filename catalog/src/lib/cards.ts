// Вигляд картки каталогу (серверна частина): усе, що потрібно клієнтській сітці з фільтрами.
import { typeLabel, finishLabel, materialColors, imageAlt } from "./catalog";
import { formatPriceM2 } from "./format";
import { placeholderSvg } from "./placeholder";
import { t } from "../i18n/uk";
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

export function cardView(m: Material): CardView {
  const priceText = formatPriceM2(m.priceFromEurM2);
  const priceShort = priceText.replace(" / м²", "");
  const onOrder = m.stockLocation === "on_order";
  return {
    id: m.id,
    name: m.name,
    url: m.url,
    photo: m.photos[0] ?? null,
    alt: imageAlt(m),
    placeholder: m.photos[0] ? null : placeholderSvg(m.id, m.name),
    meta: [typeLabel(m.type), m.finishes.map(finishLabel).join(", "), m.thicknesses_mm.length ? `${m.thicknesses_mm.join(", ")} мм` : ""].filter(Boolean).join(" · "),
    priceText,
    priceShort,
    hasPrice: priceShort !== priceText,
    price: m.priceFromEurM2,
    status: onOrder ? t.ui.onOrder : `${t.ui.inStock} · ${m.stockLocation === "dnipro" ? "Дніпро" : "Київ"}`,
    onOrder,
    published: m.published,
    facets: {
      type: [m.type],
      line: [m.line],
      finish: m.finishes,
      color: materialColors(m),
      thickness: m.thicknesses_mm.map(String),
    },
  };
}
