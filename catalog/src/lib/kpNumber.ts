// Номер, дата й строк дії КП (Р-47). Бекенду немає, тож номер — з дати й часу формування:
// різні КП одного дня мають різні номери, спільного лічильника не потрібно.
// Без імпортів, щоб модуль можна було перевірити окремо (scripts/test-units.mjs).
export const KP_VALID_DAYS = 14;

const pad = (n: number) => String(n).padStart(2, "0");
const dmy = (d: Date) => `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;

export function kpStamp(d: Date): { no: string; date: string; validUntil: string } {
  const until = new Date(d.getFullYear(), d.getMonth(), d.getDate() + KP_VALID_DAYS);
  return {
    no: `${d.getFullYear()}-${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}`,
    date: dmy(d),
    validUntil: dmy(until),
  };
}
