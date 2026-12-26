// Готова заявка за посиланням: /zayavka/?items=azul-macauba:1,calacatta-gold:2 (Р-79).
// З адреси беруться лише id і кількість; назви й ціни — з даних сторінки.
import { RENAMED_IDS } from "./renamed";
import { MAX_LINES, type CartLine } from "@/scripts/cart";

export interface RequestLink {
  lines: CartLine[];
  /** Невідомі id, хибна кількість і повтори. */
  skipped: number;
  /** Кількість округлено вгору до кроку. */
  rounded: string[];
  /** Не вмістилися в MAX_LINES. */
  over: string[];
}

/** null — параметра items в адресі немає. steps: id → мінімум, він же крок. */
export function parseRequestLink(search: string, steps: Map<string, number>): RequestLink | null {
  const params = new URLSearchParams(search);
  if (!params.has("items")) return null;
  const out: RequestLink = { lines: [], skipped: 0, rounded: [], over: [] };
  const seen = new Set<string>();
  for (const part of params.getAll("items").join(",").split(",").map((s) => s.trim()).filter(Boolean)) {
    const [rawId, ...rest] = part.split(":").map((s) => s.trim());
    const id = Object.hasOwn(RENAMED_IDS, rawId) ? RENAMED_IDS[rawId] : rawId;
    const step = steps.get(id);
    const raw = rest.join(":");
    const asked = raw === "" ? step : /^\d+(\.\d+)?$/.test(raw) ? Number(raw) : 0;
    if (!step || !asked || !Number.isSafeInteger(Math.ceil(asked)) || seen.has(id)) { out.skipped++; continue; }
    seen.add(id);
    if (out.lines.length >= MAX_LINES) { out.over.push(id); continue; }
    const q = Math.ceil(asked / step) * step;
    if (q !== asked) out.rounded.push(id);
    out.lines.push({ id, q });
  }
  return out;
}

/** «Додати до моєї»: наявні позиції лишаються зі своєю кількістю, понад MAX_LINES не додаємо. */
export function mergeRequest(mine: CartLine[], link: CartLine[]): { lines: CartLine[]; over: string[] } {
  const fresh = link.filter((l) => !mine.some((m) => m.id === l.id));
  const room = Math.max(0, MAX_LINES - mine.length);
  return { lines: [...mine, ...fresh.slice(0, room)], over: fresh.slice(room).map((l) => l.id) };
}

/** Прибирає з адреси лише items; решта параметрів лишається символ у символ. */
export function dropItemsParam(search: string): string {
  const rest = search.replace(/^\?/, "").split("&").filter((p) => p && !new URLSearchParams(p).has("items"));
  return rest.length ? `?${rest.join("&")}` : "";
}
