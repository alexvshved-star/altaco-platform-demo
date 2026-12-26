// Крихітний скрипт прямо в HTML: працює ще до завантаження React (Р-72). Вибір у списку «Кварц» або «Камінь»
// одразу повертає інший до першого пункту, як і після завантаження, тож завжди діє останній вибір,
// навіть якщо людина потім клацнула деінде. Після запуску React робить те саме й не заважає.
const SCRIPT = `document.addEventListener("change",function(e){var t=e.target;if(t&&t.matches&&t.matches("select[data-group]")&&t.value)document.querySelectorAll("select[data-group]").forEach(function(s){if(s!==t)s.value=""})})`;

export default function EarlyLists() {
  return <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />;
}
