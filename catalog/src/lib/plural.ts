// Форми кількості (Р-46): «1 сляб», «2 сляби», «5 слябів», «2,5 сляба»; EN «1 slab», «2.5 slabs».
// Без імпортів, щоб модуль можна було перевірити окремо (scripts/test-units.mjs).
export type CountKind = "slab" | "piece";

const UK: Record<CountKind, { one: string; few: string; many: string; frac: string }> = {
  slab: { one: "сляб", few: "сляби", many: "слябів", frac: "сляба" },
  piece: { one: "шматок", few: "шматки", many: "шматків", frac: "шматка" },
};
const EN: Record<CountKind, { one: string; other: string }> = {
  slab: { one: "slab", other: "slabs" },
  piece: { one: "piece", other: "pieces" },
};
const ukRules = new Intl.PluralRules("uk");
const enRules = new Intl.PluralRules("en");

/** Слово до числа: дробова кількість українською — родовий однини («2,5 сляба»). */
export function countWord(n: number, kind: CountKind, locale: string = "uk"): string {
  if (locale === "en") return enRules.select(n) === "one" ? EN[kind].one : EN[kind].other;
  const w = UK[kind];
  if (!Number.isInteger(n)) return w.frac;
  const r = ukRules.select(n);
  return r === "one" ? w.one : r === "few" ? w.few : w.many;
}
