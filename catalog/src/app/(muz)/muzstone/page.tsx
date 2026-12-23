// Головна Muz Stone — за макетом PRAVKI 31.08 / sayt_Muz Stone_1.jpg (FINAL paga1 ще не відкрито: файл понад 10 МБ).
import MuzFooter from "@/components/muz/MuzFooter";
import { withBase } from "@/lib/base";
import { pageMeta } from "@/lib/meta";
import { muz } from "@/i18n/muz";

const h = muz.home;
export const metadata = pageMeta({ title: h.title, description: h.description, path: "/muzstone/", image: withBase("/muz/home-hero.webp") });

export default function MuzHome() {
  return (
    <>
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
          </div>
        </div>
      </section>

      <section className="mz-dark mz-services">
        <div className="mz-in">
          <h2 className="mz-ghost mz-ghost-dark mz-center">{h.servicesGhost[0]}<br />{h.servicesGhost[1]}</h2>
          <h3 className="mz-sub-t">{h.servicesTitle}</h3>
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
          <a href="#works" className="mz-down" aria-label="До робіт"><svg viewBox="0 0 40 20" width="34" height="17" aria-hidden><path d="M2 2l18 16L38 2" fill="none" stroke="#EC5A2B" strokeWidth="1.6" /></svg></a>
        </div>
      </section>

      <section id="works" className="mz-light mz-works-sec">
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

      <section id="reviews" className="mz-dark mz-reviews">
        <div className="mz-in">
          <h2 className="mz-h2 mz-center">{h.reviewsTitle}</h2>
          <p className="mz-placeholder mz-center">{h.reviewsNote}</p>
          <ul className="mz-revs">
            {h.reviews.map((r) => (
              <li key={r.name}>
                <div className="mz-rev-h"><span className="mz-ava" aria-hidden>{r.name[0]}</span>{r.name}</div>
                <p>{r.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <MuzFooter ghost />
    </>
  );
}
