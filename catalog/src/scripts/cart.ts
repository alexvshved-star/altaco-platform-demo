// Заявка зберігається в браузері (localStorage), як кошик на NEURICA. Без бекенду.
// Ключ і формат — {id, q}[]; ціни й назви беруться з публічних даних сторінки.
export interface CartLine { id: string; q: number }

const KEY = "altaco.request.v1";
export const MAX_LINES = 20;

export function readCart(): CartLine[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    if (!Array.isArray(raw)) return [];
    return raw
      .filter((x) => x && typeof x.id === "string" && typeof x.q === "number" && x.q > 0)
      .slice(0, MAX_LINES);
  } catch {
    return [];
  }
}

export function writeCart(lines: CartLine[]): void {
  try { localStorage.setItem(KEY, JSON.stringify(lines.slice(0, MAX_LINES))); } catch { /* приватний режим */ }
  window.dispatchEvent(new CustomEvent("altaco:cart"));
}

export function addToCart(id: string, step = 1): void {
  const lines = readCart();
  if (!lines.some((l) => l.id === id)) {
    if (lines.length >= MAX_LINES) return;
    lines.push({ id, q: step });
  }
  writeCart(lines);
}

export function cartCount(): number {
  return readCart().length;
}
