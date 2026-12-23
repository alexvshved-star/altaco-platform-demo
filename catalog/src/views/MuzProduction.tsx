// FINAL / sayt_Muz Stone_paga3. У вихідних матеріалах є один кадр для кожного епізоду.
import MuzFooter from "@/components/muz/MuzFooter";
import { withBase } from "@/lib/base";
import { pageMeta } from "@/lib/meta";
import { getMuz } from "@/i18n/muz";
import type { Locale } from "@/i18n";

const copy = {
  uk: {
    title: "Виробництво",
    hero: "MUZ STONE — це місце, де досвід та технології об’єднуються для створення вишуканих кам’яних виробів",
    intro: "Наше виробництво оснащене сучасним обладнанням, що дозволяє нам працювати з мармуром, гранітом, оніксом, керамікою та іншими матеріалами. Ми виконуємо повний цикл робіт від обробки каменю до монтажу на об’єкті та подальшого обслуговування.",
    studio: "Зразки каменю в шоурумі MUZ STONE",
    craft: "Майстри MUZ STONE за роботою",
    team: "Наша команда — це професіонали, які мають багаторічний досвід роботи з каменем",
    detail: "Кожен із нас — майстер своєї справи. Нас об’єднує спільна мета створювати вироби, які стануть окрасою будь-якого простору.",
    suppliers: "Ми співпрацюємо з провідними постачальниками натурального, штучного каменю та кераміки з усього світу",
    partners: "Наші партнери — перевірені постачальники з відмінною репутацією.",
    unique: "Якщо ви шукаєте унікальний камінь, ми готові привезти його під замовлення з-за кордону",
    help: "Ми допоможемо підібрати натуральний камінь для вашого проєкту. Наші фахівці виїжджають на заміри зі зразками каменю.",
    end: "Звертаючись до MUZ STONE, ви обираєте надійного партнера, який цінує ваш час і пропонує кращі рішення у світі каменю.",
  },
  en: {
    title: "Production",
    hero: "At MUZ STONE, experience and technology come together to create exquisite stone pieces",
    intro: "Our workshop has the equipment to work with marble, granite, onyx, ceramics and other materials. We handle the entire process, from fabrication to installation and aftercare.",
    studio: "Stone samples in the MUZ STONE showroom",
    craft: "MUZ STONE craftspeople at work",
    team: "Our team brings years of experience working with stone",
    detail: "Each of us has a craft. We share the goal of creating pieces that bring character to any space.",
    suppliers: "We work with leading suppliers of natural stone, engineered stone and ceramics from around the world",
    partners: "Our partners are trusted suppliers with an excellent reputation.",
    unique: "Looking for a unique stone? We can source it abroad for your project.",
    help: "We help you choose natural stone for your project. Our specialists bring samples when they visit your site to take measurements.",
    end: "With MUZ STONE, you choose a partner who values your time and helps you find the right stone solution.",
  },
};
const src = (id: string) => withBase(`/muz/${id}.webp`);
export function productionMeta(locale: Locale) {
  const t = copy[locale];
  return pageMeta({ locale, title: `${t.title} | MUZ STONE`, description: t.hero, image: src("cutting"), path: "/muzstone/vyrobnytstvo/" });
}

export default function MuzProduction({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const c = getMuz(locale).stones;
  return (
    <div lang={locale} className="mz-production">
      <main>
        <div className="mz-machine">
          <div className="mz-cut" style={{ backgroundImage: `url(${src("cutting")})` }}>
            <h1>{t.hero}</h1>
            <a href="#workshop" className="mz-down" aria-label={t.title}>
              <svg viewBox="0 0 40 20" width="34" height="17" aria-hidden><path d="M2 2l18 16L38 2" fill="none" stroke="#ec5a2b" strokeWidth="1.6" /></svg>
            </a>
          </div>
        </div>
        <p id="workshop" className="mz-intro">{t.intro}</p>
        <div className="mz-film"><img src={src("studio")} width="1500" height="845" alt={t.studio} /></div>
        <div className="mz-in mz-story">
          <h2>{t.team}</h2>
          <p>{t.detail}</p>
          <img className="mz-craft" src={src("craft")} width="1360" height="767" loading="lazy" alt={t.craft} />
          <h2>{t.suppliers}</h2>
          <p>{t.partners}</p>
          <img src={src("partners")} alt="Avant Quartz, Santamargherita, Silestone, Vicostone, Ascale, Cosentino, Bagnara, Antolini, Caesarstone, Atlas Concorde, Marazzi, Infinity, Cosmolite, Energieker" width="1300" height="759" loading="lazy" />
        </div>
      </main>
      <div className="mz-last" style={{ backgroundImage: `linear-gradient(#10151adc,#10151ac9),url(${src("atelier")})` }}>
        <section className="mz-inlay">
          <img src={src("inlay")} width="1600" height="1519" loading="lazy" alt="" />
          <div>
            <h2>{t.unique}</h2>
            <p>{t.help}</p>
          </div>
        </section>
        <div className="mz-in mz-conclusion">
          <h2>{t.end}</h2>
          <div className="mz-btns">
            <a href="#contacts" className="mz-btn mz-btn-grey">{c.calc}</a>
            <a href="#contacts" className="mz-btn mz-btn-or">{c.order}</a>
          </div>
        </div>
        <MuzFooter />
      </div>
    </div>
  );
}
