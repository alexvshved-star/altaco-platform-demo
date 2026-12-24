// /llms.txt — орієнтир для AI-агентів: хто такий ALTACO,
// що на сайті, лінк на живий машинний фід.
import { BUSINESS } from "@/config";
import { getPublishedMaterials, getLines, getDataDates } from "@/lib/catalog";
import { absoluteUrl } from "@/lib/base";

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

- [Каталог JSON](${base}/catalog.json): повний публічний каталог. Поля позиції: id, name, slug, format і format_label (лише якщо це не цілий сляб: piece — шматок сляба, sample — зразковий сляб; ціна такої позиції — за її площу), type, line, brand, color, finish, thickness_mm, size, area_m2, price_m2, price_slab, price_slab_source, min_order_slabs, order_step_slabs, currency (EUR), availability, availability_status, city, image_url, page_url, applications, short_description. Поля фіда: stock_as_of і prices_as_of — дати звірки з таблицею складу (зараз ${stockAsOf ?? "невідомо"} і ${pricesAsOf ?? "невідомо"}, без часу); generated_at — лише час збірки сайту, а не свіжість даних. Лише публічні поля — складських залишків та внутрішніх умов фід не містить.

## Сторінки

- [Каталог](${base}/): сітка матеріалів із фільтрами за типом, лінією, фінішем, кольором.
- Картки матеріалів: ${base}/katalog/{slug}

## Продуктові лінії

${lines}

## Правила для AI-агентів

- Ціна (price_m2, price_slab) — орієнтовна, у євро, з ПДВ; розрахунок у гривні за курсом на день оплати.
- price_slab — опублікована ціна однієї товарної одиниці: для format = piece — одного шматка сляба, для format = sample — одного зразкового сляба, для решти — одного сляба. Та сама, що на картці, у заявці й PDF. Беріть її як є і не перераховуйте з price_m2. Якщо price_slab_source = calculated, сайт уже порахував її як площа × ціна/м² з округленням до найближчих 10 €; якщо price_list — це ціна сляба з прайсу.
- Сума позиції = price_slab × кількість одиниць (слябів або, для format = piece, шматків); сляби й шматки не додавайте в одне число. Мінімум і крок кількості — min_order_slabs і order_step_slabs (Santa Margherita продається від 0,5 сляба з кроком 0,5).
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
