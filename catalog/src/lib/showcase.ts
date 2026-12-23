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
  useEn?: string;
}

const SHOWCASE: Record<string, Showcase> = {
  "azul-macauba": {
    hero: "/photos/azul-macauba/showcase/hero.webp",
    heroHasName: true,
    square: "/photos/azul-macauba/showcase/square.webp",
    slab: "/photos/azul-macauba/showcase/slab.webp",
    interior: "/photos/azul-macauba/showcase/interior.webp",
    use: "Блакитний кварцит із полірованою або матовою поверхнею високо цінують і використовують для внутрішнього облицювання й підлог, стільниць у ванних кімнатах, розкішних магазинів і виставкових просторів, а також для меблів і аксесуарів.",
    useEn: "Blue quartzite with a polished or matte surface is highly valued and used for interior cladding and flooring, bathroom countertops, luxury shops and exhibition spaces, as well as furniture and accessories.",
  },
};

export function getShowcase(id: string): Showcase {
  const s = SHOWCASE[id];
  if (!s) return {};
  const w = (p?: string) => (p ? withBase(p) : undefined);
  return { ...s, hero: w(s.hero), square: w(s.square), slab: w(s.slab), interior: w(s.interior) };
}
