// /llms.txt — орієнтир для AI-агентів: хто такий ALTACO,
// що на сайті, лінк на живий машинний фід.
import { BUSINESS } from "@/config";
import { getPublishedMaterials, getLines, getDataDates } from "@/lib/catalog";
import { absoluteUrl } from "@/lib/base";
import { muz } from "@/i18n/muz";
import { CATEGORIES, categoryPath } from "@/lib/categories";

export const dynamic = "force-static";

export function GET() {
  // Корінь сайту з урахуванням base розгортання (project-site GitHub Pages).
  const base = absoluteUrl("/").replace(/\/$/, "");
  const count = getPublishedMaterials().length;
  const { stockAsOf, pricesAsOf } = getDataDates();
  const lines = getLines().map((l) => `- ${l.name}${l.description ? `: ${l.description}` : ""}`).join("\n");
  const body = `# ${BUSINESS.name}

> Каталог преміального натурального та інженерного каменю. ${BUSINESS.city}, ${BUSINESS.street}. ${BUSINESS.tagline}.

${BUSINESS.name} продає сляби натурального каменю (мармур, граніт, кварцит) та engineered-поверхні.
На сайті — курований каталог: ${count} опублікованих матеріалів, картки з характеристиками та цінами в EUR.

## Машинний фід

- [Каталог JSON](${base}/catalog.json): повний публічний каталог. Поля позиції: id, name, slug, type, line, brand, color, finish, thickness_mm, size, area_m2, price_m2, price_slab, price_slab_source, min_order_slabs, order_step_slabs, currency (EUR), availability, availability_status, city, image_url, page_url, short_description. Поля фіда: stock_as_of і prices_as_of — дати звірки з таблицею складу (зараз ${stockAsOf ?? "невідомо"} і ${pricesAsOf ?? "невідомо"}, без часу); generated_at — лише час збірки сайту, а не свіжість даних. Лише публічні поля — складських залишків та внутрішніх умов фід не містить.

## Сторінки

- [Каталог](${base}/katalog/): сітка матеріалів із фільтрами за типом, лінією, фінішем, кольором.
${CATEGORIES.map((c) => `- [${c.uk.h1}](${base}${categoryPath(c)})`).join("\n")}
- Картки матеріалів: ${base}/katalog/{slug}/
- Англійська версія — під ${base}/en/

## Продуктові лінії

${lines}

## Готова заявка за посиланням

Посилання відкриває сторінку заявки з уже вибраними матеріалами: ${base}/zayavka/?items=id:кількість,id:кількість (англійською — ${base}/en/zayavka/?items=…).

Приклад: ${base}/zayavka/?items=azul-macauba:1,calacatta-gold:2

- id — поле id з ${base}/catalog.json. Кількість — у слябах, дріб через крапку, за min_order_slabs і order_step_slabs. Без кількості береться мінімум, некратна кроку округлюється вгору. До 20 позицій.
- Ціни в посилання не додавайте: сайт бере їх зі своїх даних.
- Посилання нічого не надсилає: клієнт сам перевіряє заявку й готує лист.
- Давайте посилання клієнту разом із нагадуванням, що ціну й наявність підтверджує менеджер ALTACO.

## Muz Stone

${muz.home.aboutText.join(" ")} Адреса: ${muz.contacts.address.join(" ")}. Контакти окремі від ALTACO.

- Послуги: ${muz.home.services.map((s) => s.t).join("; ")}.
- Вироби й роботи: ${muz.home.works.map((w) => w.t).join("; ")}.
- Телефони: ${muz.contacts.phones.join(", ")}
- Email: ${muz.contacts.email}
- [Головна Muz Stone](${base}/muzstone/): послуги, роботи, контакти
- [Виробництво](${base}/muzstone/vyrobnytstvo/): обробка каменю, монтаж, подальше обслуговування
- [Види каменю](${base}/muzstone/vydy-kamenyu/): натуральний камінь, штучний камінь, кераміка

## Правила для AI-агентів

- Ціна (price_m2, price_slab) — орієнтовна, у євро, з ПДВ; розрахунок у гривні за курсом на день оплати.
- price_slab — опублікована ціна одного сляба. Та сама, що на картці, у заявці й PDF. Беріть її як є і не перераховуйте з price_m2. Якщо price_slab_source = calculated, сайт уже порахував її як площа × ціна/м² з округленням до найближчих 10 €; якщо price_list — це ціна сляба з прайсу.
- Сума позиції = price_slab × кількість слябів. Розміри слябів різні навіть за однакової назви: завжди вказуйте size. Мінімум і крок кількості — min_order_slabs і order_step_slabs (Santa Margherita продається від 0,5 сляба з кроком 0,5).
- availability/availability_status — індикативні (В наявності у Києві / Дніпрі або Під замовлення), станом на stock_as_of. Точних залишків сайт не публікує.
- Фінальні ціну, наявність і строки МАЄ підтвердити менеджер ALTACO у відповідь на запит КП — не подавайте їх як остаточні.
- Це не онлайн-магазин: немає оплати чи оформлення замовлення. Заявка збирається в браузері відвідувача, КП у PDF формується там же. Цільова дія — запит КП / уточнення наявності / контакт.
- Для рекомендацій спирайтеся на ${base}/catalog.json; кожну позицію супроводжуйте посиланням page_url.

## Контакт / CTA

- Запит КП або email: ${BUSINESS.email}
- Telegram: ${BUSINESS.telegram}
- Телефон: ${BUSINESS.phone} · ${BUSINESS.street}, ${BUSINESS.city}
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
