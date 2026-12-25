// Порядок каталогу за замовчуванням (Р-49). Лише сітка каталогу; дані й фід не змінюються.
// 1) десять перших натуральних — у цьому порядку; 2) решта натурального за типом;
// 3) Santa Margherita в кінці. Позиції з однаковою назвою стоять поруч,
// одразу за першою з них. Усередині типу — порядок контракту.
// Без імпортів, щоб модуль можна було перевірити окремо (scripts/test-units.mjs).
const FIRST = [
  "azul-macauba", "arabescato-classico", "black-tempest", "brown-silk", "moon-rock",
  "atlantic-stone", "statuarietto", "calacatta-gold", "azul-aran", "palissandro-bluette",
];
const TYPES = ["quartzite", "marble", "granite", "travertine"];

export function catalogOrder<T extends { id: string; name: string; type: string; line: string }>(materials: T[]): T[] {
  const engineered = (m: T) => m.line === "santa-margherita";
  const rank = (m: T) => {
    if (engineered(m)) return 1000;
    const first = FIRST.indexOf(m.id);
    if (first >= 0) return first;
    const type = TYPES.indexOf(m.type);
    return 100 + (type >= 0 ? type : TYPES.length);
  };
  const sorted = [...materials].sort((a, b) => rank(a) - rank(b)); // стабільне: рівні — у порядку контракту
  // Map тримає порядок першої появи, тож позиція стає одразу за першою з тією самою назвою.
  const groups = new Map<string, T[]>();
  for (const m of sorted) {
    const key = engineered(m) ? m.id : m.name;
    groups.set(key, [...(groups.get(key) ?? []), m]);
  }
  return [...groups.values()].flat();
}
