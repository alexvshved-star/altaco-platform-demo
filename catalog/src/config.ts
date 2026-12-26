// Конфіг збірки. SHOW_DRAFTS живе тут.
// У production build — завжди false: draft/не-published ніколи не потрапляють у публічні артефакти.

const isProd = process.env.NODE_ENV === "production";

/**
 * Показ не-published (`published:false`) позицій з ГЕНЕРОВАНИМ плейсхолдером для локальної розробки.
 * Увімкнути локально: SHOW_DRAFTS=1 npm run dev. У production — примусово false.
 */
export const SHOW_DRAFTS: boolean =
  !isProd && (process.env.SHOW_DRAFTS === "1" || process.env.SHOW_DRAFTS === "true");

export const BUSINESS = {
  name: "ALTACO",
  street: "вул. Будіндустрії, 7",
  city: "Київ",
  postalCode: "01013",
  country: "UA",
  phone: "+380 97 242 21 21",
  email: "altacostone@gmail.com",
  hours: "Mo-Fr 09:00-18:00",
  tagline: "Beyond the Surface",
  // Канал «Додати в запит» / «Запросити КП» поки без бекенду — mailto/Telegram (§1).
  telegram: "https://t.me/ALTACO_STONE",
} as const;

export interface SocialLinks { telegram: string; viber: string; instagram: string; facebook: string }

/** Заглушка: іконку видно, але вона нікуди не веде, доки Олександр не дасть посилання (Р-75). */
export const SOON = "soon";

/** Соцмережі у футерах (Р-74): посилання, SOON (заглушка) або "" (іконки немає). */
export const SOCIALS: { altaco: SocialLinks; muz: SocialLinks } = {
  altaco: { telegram: BUSINESS.telegram, viber: SOON, instagram: SOON, facebook: SOON },
  muz: { telegram: SOON, viber: SOON, instagram: SOON, facebook: SOON },
};
