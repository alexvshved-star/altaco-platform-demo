// Головна Muz Stone — за макетом FINAL / sayt_Muz Stone_paga1.jpg; обидві мови (Р-36).
// Блок відгуків з макета прибрано до появи справжніх відгуків.
import MuzFooter from "@/components/muz/MuzFooter";
import JsonLd from "@/components/JsonLd";
import { SITE_URL, withBase } from "@/lib/base";
import { muzBusinessJsonLd } from "@/lib/jsonld";
import { pageMeta } from "@/lib/meta";
import { getMuz } from "@/i18n/muz";
import type { Locale } from "@/i18n";

export const muzHomeMeta = (locale: Locale) => {
  const h = getMuz(locale).home;
  return pageMeta({ title: h.title, description: h.description, path: "/muzstone/", image: withBase("/muz/home-hero.webp"), locale });
};

export default function MuzHome({ locale }: { locale: Locale }) {
  const h = getMuz(locale).home;
  return (
    <div lang={locale} className="mz-front">
      <JsonLd blocks={[muzBusinessJsonLd(SITE_URL, locale)]} />
      <main>
      <section className="mz-hero mz-hero-home" style={{ backgroundImage: `url(${withBase("/muz/home-hero.webp")})` }}>
        <div className="mz-hero-in">
          <h1 className="mz-h1">{h.hero[0]}<br />{h.hero[1]}</h1>
          <p className="mz-hero-sub">{h.heroSub[0]}<br />{h.heroSub[1]}</p>
          <a href="#contacts" className="mz-btn mz-btn-line">{h.consult}</a>
        </div>
      </section>

      <section id="about" className="mz-light">
        <div className="mz-in mz-about">
          <img className="mz-team" src={withBase("/muz/team.webp")} alt={h.teamAlt} width={751} height={747} />
          <div>
            <img className="mz-logo" src={withBase("/muz/logo-light.png")} alt="MUZ STONE" width={190} height={41} />
            <h2 className="mz-about-t">{h.aboutTitle}</h2>
            {h.aboutText.map((p) => <p key={p} className="mz-p">{p}</p>)}
            <img className="mz-stamp" alt="" width={126} height={130} src={withBase("/muz/stamp.webp")} />
          </div>
        </div>
      </section>

      <section id="services" className="mz-dark mz-services" style={{ backgroundImage: `linear-gradient(#11161bed,#11161bc9),url(${withBase("/muz/atelier.webp")})` }}>
        <div className="mz-in">
          <h2 className="mz-ghost mz-ghost-dark mz-center">{h.servicesGhost[0]}<br />{h.servicesGhost[1]}</h2>
          <p className="mz-lead">{h.servicesLead}</p>
          <ol className="mz-cards">
            {h.services.map((s, i) => (
              <li key={s.t}>
                <h4>{s.t}</h4>
                {s.d.map((d) => <p key={d}>{d}</p>)}
                <span className={`mz-num${i === 0 ? " on" : ""}`} aria-hidden>{i + 1}</span>
              </li>
            ))}
          </ol>
          <a href="#works" className="mz-down" aria-label={h.works[0].t}><svg viewBox="0 0 40 20" width="34" height="17" aria-hidden><path d="M2 2l18 16L38 2" fill="none" stroke="#EC5A2B" strokeWidth="1.6" /></svg></a>
          {/* Заголовок робіт стоїть на темному тлі, бо фото нижче заходять на цю секцію. */}
          <h2 id="works" className="mz-h2 mz-center mz-works-t">{h.worksTitle}</h2>
        </div>
      </section>

      <section aria-labelledby="works" className="mz-light mz-works-sec">
        <div className="mz-in">
          <ul className="mz-works">
            {h.works.map((w) => (
              <li key={w.id}>
                <img src={withBase(`/muz/works/${w.id}.webp`)} alt={w.t} width={745} height={745} loading="lazy" />
                <h3>{w.t}</h3>
                <p>{w.d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      </main>
      <div style={{ background: `linear-gradient(#12171b66,#12171b33),url(${withBase("/muz/fabric.webp")}) center/cover` }}>
        <MuzFooter />
      </div>
    </div>
  );
}
