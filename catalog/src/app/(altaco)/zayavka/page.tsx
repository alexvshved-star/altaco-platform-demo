// Заявка й КП у PDF (Р-31): на сторінку йдуть лише публічні поля каталогу (без кількостей на складі).
import RequestClient, { type RequestItem } from "@/components/RequestClient";
import { getMaterials, typeLabel, finishLabel } from "@/lib/catalog";
import { slabAreaM2, slabTotal } from "@/lib/format";
import { getShowcase } from "@/lib/showcase";
import { pageMeta } from "@/lib/meta";
import { t } from "@/i18n/uk";

export const metadata = pageMeta({ title: `${t.ui.requestTitle} | ${t.site.name}`, description: t.ui.requestLead, path: "/zayavka/" });

export default function RequestPage() {
  const items: RequestItem[] = getMaterials()
    .filter((m) => m.priceFromEurM2 && m.slabSize)
    .map((m) => {
      const area = slabAreaM2(m.slabSize)!;
      const sc = getShowcase(m.id);
      return {
        id: m.id,
        name: m.name,
        path: `/katalog/${m.id}/`,
        img: sc.square ?? m.photos[0] ?? "",
        pdfImg: sc.slab ?? m.photos[0] ?? "",
        cover: sc.hero ?? m.photos[0] ?? "",
        type: typeLabel(m.type),
        finish: m.finishes.map(finishLabel).join(", "),
        coll: m.lineName,
        format: `${m.slabSize!.h} × ${m.slabSize!.w}${m.thicknesses_mm.length ? ` × ${m.thicknesses_mm.join("/")} мм` : " мм"}`,
        thick: m.thicknesses_mm.join(", "),
        area,
        price: m.priceFromEurM2!,
        slab: slabTotal(area, 1, m.priceFromEurM2!),
        stock: m.stockLocation !== "on_order",
        city: m.stockLocation === "dnipro" ? "Дніпро" : "Київ",
        step: m.line === "santa-margherita" ? 0.5 : 1,
      };
    });
  return <RequestClient items={items} />;
}
