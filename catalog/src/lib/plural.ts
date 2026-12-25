// Форми кількості слябів (Р-46, Р-49): «1 сляб», «2 сляби», «5 слябів», «2,5 сляба»; EN «1 slab», «2.5 slabs».
// Без імпортів, щоб модуль можна було перевірити окремо (scripts/test-units.mjs).
const UK = { one: "сляб", few: "сляби", many: "слябів", frac: "сляба" };
const ukRules = new Intl.PluralRules("uk");
const enRules = new Intl.PluralRules("en");

/** Слово до числа: дробова кількість українською — родовий однини («2,5 сляба»). */
export function slabWord(n: number, locale: string = "uk"): string {
  if (locale === "en") return enRules.select(n) === "one" ? "slab" : "slabs";
  if (!Number.isInteger(n)) return UK.frac;
  const r = ukRules.select(n);
  return r === "one" ? UK.one : r === "few" ? UK.few : UK.many;
}
