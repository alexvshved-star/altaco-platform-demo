// Заявка зберігається в браузері (localStorage), як кошик на NEURICA. Без бекенду.
import { RENAMED_IDS } from "../lib/renamed";

// Ключ і формат — {id, q}[]; ціни й назви беруться з публічних даних сторінки.
export interface CartLine { id: string; q: number }

const KEY = "altaco.request.v1";
export const MAX_LINES = 20;

export function readCart(): CartLine[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    if (!Array.isArray(raw)) return [];
    const seen = new Set<string>();
    return raw
      .filter((x) => x && typeof x.id === "string" && typeof x.q === "number" && x.q > 0)
      // Стара адреса матеріалу → нова (Р-50); та сама позиція двічі не потрапляє.
      .map((x): CartLine => ({ id: Object.hasOwn(RENAMED_IDS, x.id) ? RENAMED_IDS[x.id] : x.id, q: x.q }))
      .filter((x) => !seen.has(x.id) && seen.add(x.id))
      .slice(0, MAX_LINES);
  } catch {
    return [];
  }
}

/** false — браузер не дав зберегти заявку (приватний режим, заборонене сховище). */
export function writeCart(lines: CartLine[]): boolean {
  let saved = true;
  try { localStorage.setItem(KEY, JSON.stringify(lines.slice(0, MAX_LINES))); } catch { saved = false; }
  window.dispatchEvent(new CustomEvent("altaco:cart"));
  return saved;
}

/** Чому матеріал не потрапив у заявку: full — уже MAX_LINES позицій, blocked — сховище недоступне (Р-48). */
export type AddResult = "ok" | "full" | "blocked";

export function addToCart(id: string, step = 1): AddResult {
  const lines = readCart();
  if (lines.some((l) => l.id === id)) return "ok";
  if (lines.length >= MAX_LINES) return "full";
  lines.push({ id, q: step });
  return writeCart(lines) ? "ok" : "blocked";
}

export function cartCount(): number {
  return readCart().length;
}
