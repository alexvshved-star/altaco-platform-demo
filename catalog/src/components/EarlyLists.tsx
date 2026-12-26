// Крихітний скрипт прямо в HTML: працює ще до завантаження React, а після його запуску не заважає.
// 1) Вибір у списку «Кварц» або «Камінь» одразу повертає інший до першого пункту, тож завжди діє
//    останній вибір, навіть якщо людина потім клацнула деінде (Р-72).
// 2) «Ще фільтри» на телефоні відкриваються й до завантаження скриптів; далі кнопкою керує React (data-ready, Р-73).
const SCRIPT = `document.addEventListener("change",function(e){var t=e.target;if(t&&t.matches&&t.matches("select[data-group]")&&t.value)document.querySelectorAll("select[data-group]").forEach(function(s){if(s!==t)s.value=""})});document.addEventListener("click",function(e){var b=e.target&&e.target.closest&&e.target.closest('[data-role="more-filters"]');if(!b||b.hasAttribute("data-ready"))return;var o=String(b.getAttribute("aria-expanded")!=="true");b.setAttribute("aria-expanded",o);b.closest(".filters").setAttribute("data-open",o)})`;

export default function EarlyLists() {
  return <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />;
}
