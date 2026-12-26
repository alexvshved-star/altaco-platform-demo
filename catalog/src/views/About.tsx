// FINAL / sayt_ALTACO_page4. Текст про сторонній шоурум у макеті замінено фактами ALTACO.
import { Wordmark, Mark } from "@/components/Brand";
import JsonLd from "@/components/JsonLd";
import { organizationJsonLd } from "@/lib/jsonld";
import { absoluteUrl, withBase } from "@/lib/base";
import { keepBrand } from "@/lib/format";
import { pageMeta } from "@/lib/meta";
import { getT, type Locale } from "@/i18n";
import s from "./About.module.css";

const content = {
  uk: {
    director: "Олександр Швед",
    role: "Директор",
    experience: "17+ років на ринку",
    title: ["Елегантність", "унікальної", "продукції"],
    stone: "Ми продаємо матеріали, багаті на енергію та елегантність, для приватних будинків, готелів, магазинів та інтер’єрів.",
    catalogue: "Курований каталог слябів",
  },
  en: {
    director: "Alexander Shved",
    role: "Director",
    experience: "17+ years on the market",
    title: ["The elegance", "of unique", "materials"],
    stone: "We supply stone that brings energy and elegance to private homes, hotels, shops and interiors.",
    catalogue: "A curated slab catalogue",
  },
};

export const aboutMeta = (locale: Locale) => {
  const t = getT(locale);
  return pageMeta({ title: `${t.ui.aboutTitle} | ${t.site.name}`, description: `ALTACO ${t.ui.about[0]}`.slice(0, 200), path: "/pro-nas/", image: "/img/sculpture.webp", locale });
};

export default function About({ locale }: { locale: Locale }) {
  const t = getT(locale);
  const c = content[locale];
  return (
    <main className={s.about} lang={locale}>
      <JsonLd blocks={[organizationJsonLd(absoluteUrl("/"), locale)]} />
      <div className={s.banner}>
        <div className="wide" data-role="banner" style={{ backgroundImage: `url(${withBase("/img/granite.webp")})` }}>
          <Wordmark label="ALTACO" width={892} fill="#fff" />
        </div>
      </div>
      <div className={`wrap ${s.intro}`}>
        <h1 className="ghost">{t.ui.aboutTitle}</h1>
        <p><strong className="h9">Altaco</strong> {t.ui.about[0]}</p>
        <section className={s.profile}>
          <img className={s.portrait} src={withBase("/img/director.webp")} width="750" height="750" alt={c.director} />
          <div>
            <h2 className="h9">{c.director}</h2>
            <span>{c.role}</span>
            <p>{t.ui.about[1]}</p>
            <p>{c.experience}</p>
            <div className={s.flourish}><Mark width={54} /></div>
          </div>
        </section>
      </div>
      <div className={s.dark}>
        <section className={s.poster} style={{ backgroundImage: `linear-gradient(180deg,rgba(0,0,0,.52),transparent 55%,rgba(0,0,0,.25)),url(${withBase("/img/sculpture.webp")})` }}>
          <div>
            <h2 className="h9">{c.title.map(line => <span key={line}>{line}</span>)}</h2>
            <p>{c.stone}</p>
          </div>
          <a href="#atelier" className={s.atelier}>
            <strong className="h9">Stone<br />Interiors<br />Atelier</strong>
            <span data-role="hero-subtitle">{keepBrand(t.hero.subtitle)}</span>
          </a>
        </section>
        <section id="atelier" className={`wrap ${s.note}`}>
          <h2 className="h9">Stone · Interiors · Atelier</h2>
          <h3 className="h9">{c.catalogue}</h3>
          <p>{t.catalog.intro}</p>
        </section>
      </div>
    </main>
  );
}
