// Обсяг заявки й КП (Р-45). Окремий модуль, щоб сторінка заявки не тягнула jsPDF.
/** Обсяг заявки окремо для слябів і шматків (Р-45): сляби й шматки не додаються в одне число. */
export function qtySummary(
  lines: { q: number; piece?: boolean }[],
  L: { slabs: string; pieces: string; unitSl: string; unitPc: string },
  num: (n: number) => string,
): { slabs: number; pieces: number; long: string; short: string } {
  const slabs = lines.filter((l) => !l.piece).reduce((s, l) => s + l.q, 0);
  const pieces = lines.filter((l) => l.piece).reduce((s, l) => s + l.q, 0);
  const long: string[] = [];
  const short: string[] = [];
  if (slabs > 0 || pieces === 0) { long.push(L.slabs + num(slabs)); short.push(`${num(slabs)} ${L.unitSl}`); }
  if (pieces > 0) { long.push(L.pieces + num(pieces)); short.push(`${num(pieces)} ${L.unitPc}`); }
  return { slabs, pieces, long: long.join(" · "), short: short.join(" · ") };
}
