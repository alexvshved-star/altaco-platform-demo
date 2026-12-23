// «Хто ми» з блоків макета ПРАВКИ (головна): шапка з мохом, текст, «Наші переваги».
// Текст — з сайту ALTACO (aquamarine-fairy) і слів Олександра, замість lorem із макета (Р-36).
import MossHero from "@/components/MossHero";
import JsonLd from "@/components/JsonLd";
import { organizationJsonLd } from "@/lib/jsonld";
import { withBase, SITE_URL } from "@/lib/base";
import { pageMeta } from "@/lib/meta";
import { getT, type Locale } from "@/i18n";

export const aboutMeta = (locale: Locale) => {
  const t = getT(locale);
  return pageMeta({ title: `${t.ui.aboutTitle} | ${t.site.name}`, description: `ALTACO ${t.ui.about[0]}`.slice(0, 200), path: "/pro-nas/", locale });
};

export default function About({ locale }: { locale: Locale }) {
  const t = getT(locale);
  return (
    <div lang={t.htmlLang}>
      {locale === "uk" && <JsonLd blocks={[organizationJsonLd(`${SITE_URL}/`)]} />}
      <MossHero logo={false} locale={locale} />
      <main className="wrap" style={{ paddingTop: 28, paddingBottom: 56 }}>
        <h1 className="ghost">{t.ui.aboutTitle}</h1>
        <p style={{ margin: "22px 0 0", fontSize: 15, lineHeight: 1.55, color: "#4c5158" }}>
          <span className="h9" style={{ fontSize: 26, color: "#9c7d43" }}>Altaco</span> {t.ui.about[0]}
        </p>
        <p style={{ margin: "14px 0 0", fontSize: 15, lineHeight: 1.55, color: "#4c5158" }}>{t.ui.about[1]}</p>
      </main>
      <div style={{ background: "#111820" }}>
        <section className="adv" aria-labelledby="adv-h" style={{ backgroundImage: `url(${withBase("/img/adv-texture.webp")})` }}>
          <div className="wrap" style={{ paddingTop: 40, paddingBottom: 48 }}>
            <h2 id="adv-h" className="h9" style={{ margin: 0, fontSize: "clamp(34px, 6vw, 56px)", lineHeight: 1.05, color: "#f3f4f5" }}>{t.ui.advTitle}</h2>
            <div className="adv-grid">
              {t.ui.advs.map((a) => (
                <div className="adv-item" key={a.n}>
                  <span className="n h9">{a.n}</span>
                  <span className="t"><span>{a.l.map((x, i) => <span key={i}>{x}<br /></span>)}</span><i aria-hidden /></span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
