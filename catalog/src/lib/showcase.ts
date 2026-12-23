// Матеріали сторінки з макету FINAL page2 (Azul Macaubas): кадри й текст «Використання».
// Це вміст макета, а не контракт даних: решта матеріалів сторінку будує лише з контракту (Р-31).
import { withBase } from "./base";

export interface Showcase {
  /** Кадр шапки; heroHasName — назва вже є на кадрі (як у макеті). */
  hero?: string;
  heroHasName?: boolean;
  square?: string;
  slab?: string;
  interior?: string;
  use?: string;
}

const SHOWCASE: Record<string, Showcase> = {
  "azul-macauba": {
    hero: "/photos/azul-macauba/showcase/hero.webp",
    heroHasName: true,
    square: "/photos/azul-macauba/showcase/square.webp",
    slab: "/photos/azul-macauba/showcase/slab.webp",
    interior: "/photos/azul-macauba/showcase/interior.webp",
    use: "Блакитний кварцит, оброблений з глянсовою або матовою обробкою, є матеріалом, який дуже цінується і використовується для: внутрішнього облицювання та підлогових покриттів, стільниць для ванних кімнат, розкішних магазинів та виставкових площ, меблевих аксесуарів.",
  },
};

export function getShowcase(id: string): Showcase {
  const s = SHOWCASE[id];
  if (!s) return {};
  const w = (p?: string) => (p ? withBase(p) : undefined);
  return { ...s, hero: w(s.hero), square: w(s.square), slab: w(s.slab), interior: w(s.interior) };
}
