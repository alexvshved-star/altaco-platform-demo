// Сторінки категорій каталогу: /katalog/marmur/ тощо (Р-80).
// Тексти складено лише з описів матеріалів і сторінок сайту. Прибираєте камінь або країну з даних — перегляньте текст.
// Без імпортів, щоб збірка могла перевірити адреси окремо (scripts/test-units.mjs).

interface CategoryText { name: string; h1: string; title: string; intro: string; description: string }
export interface Category {
  slug: string;
  /** Значення списків «Кварц» і «Камінь»: «параметр=значення», як в адресі каталогу. */
  group: string;
  uk: CategoryText;
  en: CategoryText;
}

export const CATEGORIES: Category[] = [
  {
    slug: "marmur", group: "type=marble",
    uk: {
      name: "Мармур", h1: "Мармур у слябах",
      title: "Мармур у слябах, Київ: ціни та наявність | ALTACO",
      intro: "Мармур з Італії, Туреччини, Франції та Канади: від білих Calacatta Gold і Bianco Carrara до темно-коричневого Eramosa CC. Поверхня полірована, сатинова або матова. Продаємо цілими слябами, розмір і ціна в євро вказані біля кожного каменю.",
      description: "Мармур у слябах у Києві: Calacatta Gold, Statuarietto, Bianco Carrara та інші. Розміри слябів, обробка, наявність і ціни в євро з ПДВ.",
    },
    en: {
      name: "Marble", h1: "Marble slabs",
      title: "Marble slabs in Kyiv: prices and availability | ALTACO",
      intro: "Marble from Italy, Turkey, France and Canada, from white Calacatta Gold and Bianco Carrara to dark brown Eramosa CC. Polished, satin or honed finish. Sold in whole slabs, with the size and price in euros shown for each stone.",
      description: "Marble slabs in Kyiv: Calacatta Gold, Statuarietto, Bianco Carrara and others. Slab sizes, finishes, availability and prices in euros, VAT included.",
    },
  },
  {
    slug: "kvartsyt", group: "type=quartzite",
    uk: {
      name: "Кварцит", h1: "Кварцит у слябах",
      title: "Кварцит у слябах, Київ: ціни та наявність | ALTACO",
      intro: "Кварцит, зокрема з Бразилії та Анголи: синьо-блакитний Azul Macauba, напівпрозорий Cristallo, чорні Black Tempest і Kuroka Gold. Поверхня полірована, сатинова, матова, браширована або структурована. Продаємо цілими слябами, розмір і ціна в євро вказані біля кожного каменю.",
      description: "Кварцит у слябах у Києві: Azul Macauba, Cristallo, Black Tempest та інші. Розміри слябів, обробка, наявність і ціни в євро з ПДВ.",
    },
    en: {
      name: "Quartzite", h1: "Quartzite slabs",
      title: "Quartzite slabs in Kyiv: prices and availability | ALTACO",
      intro: "Quartzite, including stones from Brazil and Angola: blue Azul Macauba, translucent Cristallo, black Black Tempest and Kuroka Gold. Polished, satin, honed, brushed or textured finish. Sold in whole slabs, with the size and price in euros shown for each stone.",
      description: "Quartzite slabs in Kyiv: Azul Macauba, Cristallo, Black Tempest and others. Slab sizes, finishes, availability and prices in euros, VAT included.",
    },
  },
  {
    slug: "granit", group: "type=granite",
    uk: {
      name: "Граніт", h1: "Граніт у слябах",
      title: "Граніт у слябах, Київ: ціни та наявність | ALTACO",
      intro: "Граніт з Іспанії, Бразилії, Італії, США, Туреччини та Зімбабве: сіро-блакитний Azul Aran, білий Bethel White, золотистий Ouro Brazil, чорний Nero Zimbabwe. Поверхня полірована, сатинова, матова або термооброблена й браширована. Продаємо цілими слябами, розмір і ціна в євро вказані біля кожного каменю.",
      description: "Граніт у слябах у Києві: Azul Aran, Bethel White, Nero Zimbabwe та інші. Розміри слябів, обробка, наявність і ціни в євро з ПДВ.",
    },
    en: {
      name: "Granite", h1: "Granite slabs",
      title: "Granite slabs in Kyiv: prices and availability | ALTACO",
      intro: "Granite from Spain, Brazil, Italy, the USA, Turkey and Zimbabwe: grey-blue Azul Aran, white Bethel White, golden Ouro Brazil, black Nero Zimbabwe. Polished, satin, honed or flamed and brushed finish. Sold in whole slabs, with the size and price in euros shown for each stone.",
      description: "Granite slabs in Kyiv: Azul Aran, Bethel White, Nero Zimbabwe and others. Slab sizes, finishes, availability and prices in euros, VAT included.",
    },
  },
  {
    slug: "travertyn", group: "type=travertine",
    uk: {
      name: "Травертин", h1: "Травертин у слябах",
      title: "Травертин у слябах, Київ: ціни та наявність | ALTACO",
      intro: "Італійський травертин бежевих, сірих і сріблястих тонів, зокрема римський у поздовжньому й поперечному розпилі. Поверхня полірована або матова. Продаємо цілими слябами, розмір і ціна в євро вказані біля кожного каменю.",
      description: "Італійський травертин у слябах у Києві: Romano Classico, Striato Silver, Grigio та інші. Розміри слябів, обробка, наявність і ціни в євро з ПДВ.",
    },
    en: {
      name: "Travertine", h1: "Travertine slabs",
      title: "Travertine slabs in Kyiv: prices and availability | ALTACO",
      intro: "Italian travertine in beige, grey and silvery tones, including Roman travertine in vein cut and cross cut. Polished or honed finish. Sold in whole slabs, with the size and price in euros shown for each stone.",
      description: "Italian travertine slabs in Kyiv: Romano Classico, Striato Silver, Grigio and others. Slab sizes, finishes, availability and prices in euros, VAT included.",
    },
  },
  {
    slug: "santa-margherita", group: "line=santa-margherita",
    uk: {
      name: "Кварц Santa Margherita", h1: "Кварц Santa Margherita",
      title: "Кварц Santa Margherita у слябах, Київ: ціни та наявність | ALTACO",
      intro: "Кварцовий агломерат Santa Margherita (SM Quartz) для кухонь і ванних: однотонні кольори, ефект бетону та мармуровий рисунок. Поверхня полірована, шовковиста матова або Metropolis. ALTACO — офіційний представник Santa Margherita, продаємо від половини сляба.",
      description: "Кварцовий агломерат Santa Margherita (SM Quartz) у Києві, від половини сляба. Кольори, розміри слябів, обробка, наявність і ціни в євро з ПДВ.",
    },
    en: {
      name: "Santa Margherita quartz", h1: "Santa Margherita quartz",
      title: "Santa Margherita quartz slabs in Kyiv: prices and availability | ALTACO",
      intro: "Santa Margherita quartz agglomerate (SM Quartz) for kitchens and bathrooms: solid colours, concrete effects and marble patterns. Polished, silky matte or Metropolis finish. ALTACO is an official representative of Santa Margherita and sells from half a slab.",
      description: "Santa Margherita quartz agglomerate (SM Quartz) in Kyiv, from half a slab. Colours, slab sizes, finishes, availability and prices in euros, VAT included.",
    },
  },
];

export const categoryBySlug = (slug: string) => CATEGORIES.find((c) => c.slug === slug);
export const categoryPath = (c: Category) => `/katalog/${c.slug}/`;
/** Категорія матеріалу; null — для неї немає окремої сторінки. */
export const categoryOf = (m: { line: string; type: string }) =>
  CATEGORIES.find((c) => c.group === `line=${m.line}`) ?? CATEGORIES.find((c) => c.group === `type=${m.type}`) ?? null;
