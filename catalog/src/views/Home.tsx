// FINAL / sayt_ALTACO_page1. Відкрита версія першого екрана з переходом до каталогу.
import Link from "next/link";
import { Wordmark } from "@/components/Brand";
import JsonLd from "@/components/JsonLd";
import { withBase, SITE_URL } from "@/lib/base";
import { finishLabel, getMaterialById, typeLabel } from "@/lib/catalog";
import { localBusinessJsonLd, organizationJsonLd, webSiteJsonLd } from "@/lib/jsonld";
import { keepBrand } from "@/lib/format";
import { pageMeta } from "@/lib/meta";
import { getT, localePath, type Locale } from "@/i18n";
import { MATERIAL_EN } from "@/i18n/materials.en";
import DesignGallery from "@/components/DesignGallery";
import s from "./Home.module.css";

const copy = {
  uk: {
    we: "Ми", partners: "співпрацюємо з провідними постачальниками натурального, штучного каменю та кераміки з усього світу.",
    more: "Побачити більше прикладів",
    design: "створює індивідуальні рішення для меблів та інтер’єрів з урахуванням конструктивних і декоративних вимог проєкту.",
  },
  en: {
    we: "We", partners: "work with leading suppliers of natural stone, engineered stone and ceramics from around the world.",
    more: "See more examples",
    design: "develops custom solutions for furniture and interiors to meet the structural and decorative requirements of each project.",
  },
};

export function homeMeta(locale: Locale) {
  const { home } = getT(locale);
  return pageMeta({ ...home, locale, path: "/", image: "/img/stream.webp" });
}

export default function Home({ locale }: { locale: Locale }) {
  const t = getT(locale);
  const c = copy[locale];
  const link = (p: string) => localePath(locale, p);
  const site = `${SITE_URL}/`;
  const featured = ["azul-macauba", "calacatta-gold", "black-tempest", "arabescato-classico"].flatMap(id => {
    const m = getMaterialById(id);
    if (!m?.photos.length) return [];
    const description = locale === "en" ? MATERIAL_EN[id] : m.description;
    return [{ id, name: m.name, href: link(`/katalog/${id}/`), image: m.photos[0], alt: [m.name, typeLabel(m.type, locale), ...m.finishes.map((f) => finishLabel(f, locale))].join(", "), text: description?.split(/(?<=\.)\s+/).slice(0, 2).join(" ") ?? "" }];
  });
  const interiors = featured.flatMap(m => {
    const photo = m.id === "black-tempest" ? "/img/tempest.webp" : m.id === "azul-macauba" ? "/photos/azul-macauba/showcase/interior.webp" : null;
    return photo ? [{ ...m, image: withBase(photo) }] : [];
  }).reverse();

  return (
    <main lang={locale} className={s.home}>
      <JsonLd blocks={[organizationJsonLd(site, locale), webSiteJsonLd(site, locale), localBusinessJsonLd(site, locale)]} />
      <div className={s.dark}>
        <section className={`wide ${s.hero}`}>
          <img className={s.stream} src={withBase("/img/stream.webp")} fetchPriority="high" alt={t.ui.heroAlt} width="1680" height="911" />
          <div className={s.logo}><Wordmark label={t.site.name} width={892} fill="#fff" /></div>
          <div className={`wrap ${s.actions}`}>
            <div className={s.tagline}>
              <strong className="h9">Stone<br />Interiors<br />Atelier</strong>
              <h1 data-role="hero-subtitle">{keepBrand(t.hero.subtitle)}</h1>
            </div>
            <div className={s.buttons}>
              <Link className="btn btn-gold" href={link("/katalog/")}>{t.catalog.title}</Link>
              <a className="btn btn-line-dark" href={withBase(`/pdf/ALTACO_presentation_${locale}.pdf`)} download={`ALTACO_presentation_${locale}.pdf`}>{t.ui.presentation}</a>
            </div>
          </div>
        </section>
      </div>
      <section className={`wrap ${s.section}`}>
        <h2 className="ghost"><Link href={link("/pro-nas/")}>{t.ui.aboutTitle}</Link></h2>
        <p><strong className="h9">Altaco</strong> {t.ui.about[0]}</p>
        <p>{t.ui.about[1]}</p>
      </section>
      <div className={s.dark}>
        <section className={`adv ${s.texture}`} style={{ backgroundImage: `url(${withBase("/img/texture.webp")})` }}>
          <div className={`wrap ${s.section}`}>
            <h2 className="h9">{t.ui.advTitle}</h2>
            <div className="adv-grid">
              {t.ui.advs.map(a => (
                <div className="adv-item" key={a.n}>
                  <span className="n h9">{a.n}</span>
                  <span className="t"><span>{a.l.map(x => <span key={x}>{x}<br /></span>)}</span><i aria-hidden /></span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
      <section id="collaboration" className={`wrap ${s.section} ${s.partners}`}>
        <h2><strong className="h9">{c.we}</strong> {c.partners}</h2>
        <div className={s.logos}>
          <img src={withBase("/img/santamargherita.webp")} alt="Santamargherita" loading="lazy" width="482" height="71" />
          <img src={withBase("/img/bagnara.webp")} alt="Bagnara" loading="lazy" width="415" height="89" />
          <img src={withBase("/img/monochrome.webp")} alt="Monochrome" loading="lazy" width="502" height="75" />
        </div>
      </section>
      <section id="catalog" className={`wrap ${s.section} ${s.selection}`}>
        <h2 className="ghost"><Link href={link("/katalog/")}>{t.catalog.title}</Link></h2>
        <p>{t.catalog.intro}</p>
        <div className="producers">
          <span>{t.ui.producers}</span>
          <span className="producer">
            <span className="flag" aria-hidden><span style={{ background: "#3FA142" }} /><span style={{ background: "#fff" }} /><span style={{ background: "#E3262A" }} /></span>
            <span style={{ fontSize: 11, letterSpacing: "0.06em" }}>{t.ui.italy}</span>
          </span>
          <span className="producer">
            <span className="flag" aria-hidden><span style={{ background: "#3FA142" }} /><span style={{ background: "#F2C230" }} /><span style={{ background: "#2E4F9E" }} /></span>
            <span style={{ fontSize: 11, letterSpacing: "0.06em" }}>{t.ui.brazil}</span>
          </span>
        </div>
        <div className={s.grid}>
          {featured.map(m => (
            <Link key={m.id} href={m.href}>
              <img src={m.image} alt={m.alt} width="380" height="380" loading="lazy" />
              <h3 className="h9">{m.name}</h3>
              <p>{m.text}</p>
            </Link>
          ))}
        </div>
        <Link href={link("/katalog/")} className={`btn btn-line ${s.more}`}>{c.more}</Link>
      </section>
      <section id="design">
        <div className={`wrap ${s.section}`}>
          <h2 className="ghost">{t.ui.navDesign}</h2>
          <p><strong className="h9">Altaco</strong> {c.design}</p>
        </div>
        {interiors.length > 0 && <DesignGallery items={interiors} />}
      </section>
    </main>
  );
}
