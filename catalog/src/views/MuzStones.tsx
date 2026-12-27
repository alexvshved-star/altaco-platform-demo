// «Види каменю» Muz Stone — за макетом FINAL / sayt_Muz Stone_paga2.jpg.
// У макеті кожен камінь — слайдер, але в макеті показано по одному каменю на групу; решти слайдів немає, тому стрілок не робимо.
import MuzFooter from "@/components/muz/MuzFooter";
import { withBase } from "@/lib/base";
import { pageMeta } from "@/lib/meta";
import { getMuz } from "@/i18n/muz";
import type { Locale } from "@/i18n";

export const muzStonesMeta = (locale: Locale) => {
  const s = getMuz(locale).stones;
  // Сторінка є, але прихована з меню й пошуку (Р-82). У robots.txt не блокувати: Google має побачити noindex.
  return {
    ...pageMeta({ title: s.title, description: s.description, path: "/muzstone/vydy-kamenyu/", image: withBase("/muz/stones-hero.webp"), locale }),
    robots: { index: false, follow: true },
  };
};

export default function MuzStones({ locale }: { locale: Locale }) {
  const s = getMuz(locale).stones;
  const en = locale === "en";
  return (
    <div lang={locale}>
      <section className="mz-hero mz-hero-stones" style={{ backgroundImage: `url(${withBase("/muz/stones-hero.webp")})` }}>
        <div className="mz-hero-in">
          <h1 className="mz-h1 mz-h1-case">{s.hero}</h1>
          <p className="mz-hero-sub">{s.heroSub}</p>
          <a href="#kinds" className="mz-down" aria-label={s.kinds[0].t}><svg viewBox="0 0 40 20" width="34" height="17" aria-hidden><path d="M2 2l18 16L38 2" fill="none" stroke="#fff" strokeWidth="1.6" /></svg></a>
        </div>
      </section>

      <section id="kinds" className="mz-light">
        <div className="mz-in">
          <ul className="mz-kinds">
            {s.kinds.map((k) => <li key={k.t}><h2 className="mz-script">{k.t}</h2><p>{k.d}</p></li>)}
          </ul>
          {s.groups.map((g) => (
            <article key={g.id} className="mz-stone">
              <h2 className="mz-ghost">{g.ghost}</h2>
              <div className="mz-stone-row">
                <div className="mz-stone-txt">
                  <img className="mz-slab" src={withBase(`/muz/stones/${g.id}-slab.webp`)} alt={en ? `${g.name} texture` : `${g.name} — фактура`} width={751} height={751} loading="lazy" />
                  <h3>{g.name}</h3>
                  <p>{g.d}</p>
                </div>
                <img className="mz-room" src={withBase(`/muz/stones/${g.id}-room.webp`)} alt={en ? `${g.name} in an interior` : `${g.name} в інтер'єрі`} width={1221} height={1186} loading="lazy" />
              </div>
            </article>
          ))}
          <div className="mz-btns">
            <a href="#contacts" className="mz-btn mz-btn-or">{s.calc}</a>
            <a href="#contacts" className="mz-btn mz-btn-dark">{s.order}</a>
          </div>
        </div>
      </section>

      <section className="mz-dark mz-special">
        <div className="mz-in">
          <h2 className="mz-h2">{s.specialTitle}</h2>
          <p className="mz-lead mz-left">{s.specialText}</p>
        </div>
        <img className="mz-special-img" src={withBase("/muz/special.webp")} alt={s.specialAlt} width={1920} height={1082} loading="lazy" />
        <div className="mz-in mz-btns mz-btns-dark">
          <a href="#contacts" className="mz-btn mz-btn-grey">{s.calc}</a>
          <a href="#contacts" className="mz-btn mz-btn-or">{s.order}</a>
        </div>
      </section>
      <MuzFooter />
    </div>
  );
}
