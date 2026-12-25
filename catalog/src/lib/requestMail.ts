// Заявка → КП і лист (Р-46). Одне розбиття для сторінки заявки, листа й КП:
// у КП і в суму «разом» ідуть лише позиції в наявності; позиції під замовлення
// лишаються в листі окремою групою, без ціни: ціну й строк уточнює менеджер.
// Без імпортів, щоб модуль можна було перевірити окремо (scripts/test-units.mjs).

/** spec — обробка й формат: у кількох матеріалів однакова назва (Trevi, City Beige…), і без них лист неоднозначний (Р-48). */
export interface OfferLine { name: string; spec?: string; q: number; slab: number; stock: boolean; piece?: boolean }

export const lineTotal = (slab: number, q: number) => Math.round(slab * q);

export function splitOffer<T extends { m: { stock: boolean; slab: number }; q: number }>(lines: T[]) {
  const inOffer = lines.filter((l) => l.m.stock);
  const toOrder = lines.filter((l) => !l.m.stock);
  const total = inOffer.reduce((s, l) => s + lineTotal(l.m.slab, l.q), 0);
  return { inOffer, toOrder, total };
}

export interface MailLabels {
  mailSl: string; mailPc: string; mailTotal: string;
  mailInStock: string; mailToOrder: string; mailTotalInStock: string;
}

/** Текст позицій для листа. Сума — та сама, що на сторінці заявки й у КП. */
export function requestMailText(
  lines: OfferLine[],
  L: MailLabels,
  eur: (n: number) => string,
  num: (n: number) => string,
): string {
  if (!lines.length) return "";
  const { inOffer, toOrder, total } = splitOffer(lines.map((l) => ({ m: l, q: l.q })));
  const unit = (l: OfferLine) => (l.piece ? L.mailPc : L.mailSl);
  const title = (l: OfferLine) => (l.spec ? `${l.name}, ${l.spec}` : l.name);
  let i = 0;
  const priced = inOffer.map(({ m }) => `${++i}. ${title(m)}: ${num(m.q)} ${unit(m)} × ${eur(m.slab)} = ${eur(lineTotal(m.slab, m.q))}`);
  if (!toOrder.length) return [...priced, `${L.mailTotal}: ${eur(total)}`].join("\n");
  const out: string[] = [];
  if (inOffer.length) out.push(L.mailInStock, ...priced, `${L.mailTotalInStock}: ${eur(total)}`, "");
  out.push(L.mailToOrder, ...toOrder.map(({ m }) => `${++i}. ${title(m)}: ${num(m.q)} ${unit(m)}`));
  return out.join("\n");
}
