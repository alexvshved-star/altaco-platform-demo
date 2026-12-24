// Адреса листа mailto: (Р-10). Одна функція і для переходу в поштову програму,
// і для атрибута data-mailto у блоці підготовленого листа: тест читає лист звідти,
// тож службової функції для тестів на сайті немає (Р-42).
export function mailtoUrl(email: string, subject: string, body: string): string {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
