// Номер, дата й строк дії КП (Р-47, Р-60). Бекенду з лічильником немає, тож номер — з дати й часу
// формування та випадкового суфікса: 2026-1225-1513-A7K4. Суфікс розрізняє КП, сформовані
// в ту саму хвилину, зокрема на різних пристроях. В абетці немає схожих знаків (0/O, 1/I).
// Без імпортів, щоб модуль можна було перевірити окремо (scripts/test-units.mjs).
export const KP_VALID_DAYS = 14;

const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"; // рівно 32 знаки: байт & 31 дає рівномірний вибір

function randomSuffix(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => ALPHABET[b & 31]).join("");
}

const pad = (n: number) => String(n).padStart(2, "0");
const dmy = (d: Date) => `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;

/** suffix задають лише тести; за замовчуванням він щоразу новий. */
export function kpStamp(d: Date, suffix: string = randomSuffix()): { no: string; date: string; validUntil: string } {
  const until = new Date(d.getFullYear(), d.getMonth(), d.getDate() + KP_VALID_DAYS);
  return {
    no: `${d.getFullYear()}-${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}-${suffix}`,
    date: dmy(d),
    validUntil: dmy(until),
  };
}
