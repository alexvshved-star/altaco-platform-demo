/** Сайт відкрито з іконки на iPhone чи iPad (Р-83): кнопок браузера немає, і відкритий PDF не має шляху назад. */
export const isIosApp = () => (navigator as Navigator & { standalone?: boolean }).standalone === true;
