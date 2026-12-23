// Заявка й КП у PDF (Р-31, Р-36): на сторінку йдуть лише публічні поля каталогу (без кількостей на складі).
import RequestClient, { type RequestItem } from "@/components/RequestClient";
import { getMaterials, typeLabel, finishLabel } from "@/lib/catalog";
import { slabAreaM2, slabTotal } from "@/lib/format";
import { getShowcase } from "@/lib/showcase";
import { pageMeta } from "@/lib/meta";
import { getT, localePath, type Locale } from "@/i18n";

export const requestMeta = (locale: Locale) => {
  const t = getT(locale);
  return pageMeta({ title: `${t.ui.requestTitle} | ${t.site.name}`, description: t.ui.requestLead, path: "/zayavka/", locale });
};

export default function Request({ locale }: { locale: Locale }) {
  const t = getT(locale);
  const items: RequestItem[] = getMaterials()
    .filter((m) => m.priceFromEurM2 && m.slabSize)
    .map((m) => {
      const area = m.quotedSlab?.area ?? slabAreaM2(m.slabSize)!;
      const sc = getShowcase(m.id);
      return {
        id: m.id,
        name: m.name,
        path: localePath(locale, `/katalog/${m.id}/`),
        img: sc.square ?? m.photos[0] ?? "",
        pdfImg: sc.slab ?? m.photos[0] ?? "",
        cover: sc.hero ?? m.photos[0] ?? "",
        type: typeLabel(m.type, locale),
        finish: m.finishes.map((f) => finishLabel(f, locale)).join(", "),
        coll: m.lineName,
        format: `${m.slabSize!.h} × ${m.slabSize!.w}${m.thicknesses_mm.length ? ` × ${m.thicknesses_mm.join("/")} ${t.ui.mm}` : ` ${t.ui.mm}`}`,
        thick: m.quotedSlab ? `${m.slabSize!.h} × ${m.slabSize!.w} × ${m.thicknesses_mm.join("/")}` : m.thicknesses_mm.join(", "),
        area,
        price: m.priceFromEurM2!,
        slab: m.quotedSlab?.price ?? slabTotal(area, 1, m.priceFromEurM2!),
        stock: m.stockLocation !== "on_order",
        city: m.stockLocation === "dnipro" ? t.ui.city.dnipro : t.ui.city.kyiv,
        step: m.line === "santa-margherita" ? 0.5 : 1,
      };
    });
  return <div lang={t.htmlLang}><RequestClient items={items} /></div>;
}
