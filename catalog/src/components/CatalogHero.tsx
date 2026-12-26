// Шапка каталогу: темний камінь зі скляною кулею (макет FINAL, рішення Олександра 26.12.2026, Р-65, кадр Р-69).
// <picture>: браузер завантажує лише той кадр, який показує (Р-72). Межа 760 px — та сама, що в altaco.css.
import { Wordmark } from "./Brand";
import { withBase } from "@/lib/base";
import { getT, type Locale } from "@/i18n";

export default function CatalogHero({ locale = "uk" }: { locale?: Locale }) {
  const t = getT(locale);
  return (
    <div className="hero" id="top">
      <div className="hero-box">
        <picture>
          <source media="(max-width: 760px)" srcSet={withBase("/photos/hero/catalog-mobile.webp")} width={1280} height={672} />
          <img className="bg" src={withBase("/photos/hero/catalog-desk.webp")} alt={t.ui.catalogHeroAlt} width={1850} height={607} fetchPriority="high" />
        </picture>
        <span className="shade" aria-hidden />
        <Wordmark fill="#FFFFFF" width={896} label={t.site.name} className="logo" />
      </div>
    </div>
  );
}
