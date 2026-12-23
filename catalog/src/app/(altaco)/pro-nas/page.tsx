// «Хто ми» з блоків макета ПРАВКИ (головна): шапка з мохом, текст, «Наші переваги».
// Текст у макеті — заготовка (lorem ipsum); переносимо як є, доки не буде остаточного (Р-31).
import MossHero from "@/components/MossHero";
import JsonLd from "@/components/JsonLd";
import { organizationJsonLd } from "@/lib/jsonld";
import { withBase, SITE_URL } from "@/lib/base";
import { pageMeta } from "@/lib/meta";
import { t } from "@/i18n/uk";

export const metadata = pageMeta({ title: `${t.ui.aboutTitle} | ${t.site.name}`, description: t.site.description, path: "/pro-nas/" });

const lorem = "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.";
const advs = [
  { n: "17+", l: ["Років", "на ринку"] },
  { n: "70+", l: ["Реалізованих", "проектів"] },
  { n: "20+", l: ["Постачальників", "з різних частин", "світу"] },
  { n: "8", l: ["Сертифікати", "якості"] },
];

export default function About() {
  return (
    <>
      <JsonLd blocks={[organizationJsonLd(`${SITE_URL}/`)]} />
      <MossHero logo={false} />
      <main className="wrap" style={{ paddingTop: 28, paddingBottom: 56 }}>
        <h1 className="ghost">{t.ui.aboutTitle}</h1>
        <p style={{ margin: "22px 0 0", fontSize: 14, lineHeight: 1.45, color: "#4c5158" }}>
          <span className="h9" style={{ fontSize: 26, color: "#9c7d43" }}>Altaco</span> – {lorem}<br />{lorem}
        </p>
      </main>
      <div style={{ background: "#111820" }}>
        <section className="adv" aria-labelledby="adv-h" style={{ backgroundImage: `url(${withBase("/img/adv-texture.webp")})` }}>
          <div className="wrap" style={{ paddingTop: 40, paddingBottom: 48 }}>
            <h2 id="adv-h" className="h9" style={{ margin: 0, fontSize: "clamp(34px, 6vw, 56px)", lineHeight: 1.05, color: "#f3f4f5" }}>{t.ui.advTitle}</h2>
            <div className="adv-grid">
              {advs.map((a) => (
                <div className="adv-item" key={a.n}>
                  <span className="n h9">{a.n}</span>
                  <span className="t"><span>{a.l.map((x, i) => <span key={i}>{x}<br /></span>)}</span><i aria-hidden /></span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
