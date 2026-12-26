// Шапка каталогу: темний камінь зі скляною кулею (макет FINAL, рішення Олександра 26.12.2026, Р-65, кадр Р-69).
import { Wordmark } from "./Brand";
import { withBase } from "@/lib/base";
import { getT, type Locale } from "@/i18n";

export default function CatalogHero({ locale = "uk" }: { locale?: Locale }) {
  const t = getT(locale);
  return (
    <div className="hero" id="top">
      <div className="hero-desk">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="bg" src={withBase("/photos/hero/catalog-desk.webp")} alt={t.ui.catalogHeroAlt} width={1850} height={607} fetchPriority="high" />
        <Wordmark fill="#FFFFFF" width={896} label={t.site.name} className="logo" />
      </div>
      <div className="hero-mob">
        <img className="bg" src={withBase("/photos/hero/catalog-mobile.webp")} alt={t.ui.catalogHeroAlt} width={1280} height={672} />
        <span className="shade" aria-hidden />
        <Wordmark fill="#FFFFFF" width={270} label={t.site.name} className="logo" />
      </div>
    </div>
  );
}
