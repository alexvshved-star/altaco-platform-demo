// Шапка з сірим каменем і мохом (макет ПРАВКИ / FINAL, підтверджено Олександром 23.12).
import { Wordmark } from "./Brand";
import { withBase } from "@/lib/base";
import { getT, type Locale } from "@/i18n";

export default function MossHero({ logo = true, locale = "uk" }: { logo?: boolean; locale?: Locale }) {
  const t = getT(locale);
  return (
    <div className="hero" id="top">
      <div className="hero-desk">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="bg" src={withBase("/photos/hero/moss-1280.webp")} alt={t.ui.heroAlt} width={1600} height={667} fetchPriority="high" style={{ objectPosition: "50% 55%" }} />
        <span className="shade" aria-hidden />
        {logo && <Wordmark fill="#FFFFFF" width={520} label={t.site.name} className="logo" />}
      </div>
      <div className="hero-mob">
        <img className="bg" src={withBase("/photos/hero/moss-mobile.webp")} alt="" width={900} height={692} style={{ objectPosition: "50% 60%" }} />
        <span className="shade" aria-hidden />
        {logo && <Wordmark fill="#FFFFFF" width={250} label={t.site.name} className="logo" />}
      </div>
    </div>
  );
}
