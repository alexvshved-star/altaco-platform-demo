// Відкриває поштову програму листом mailto: (Р-10). Тести Playwright підставляють
// window.__altacoMailto, бо перехід на mailto: перехопити інакше не можна (Р-41).
// На сайті цієї функції немає, і лист відкривається як завжди.
export function openMailto(url: string): void {
  const hook = (window as Window & { __altacoMailto?: (u: string) => void }).__altacoMailto;
  if (typeof hook === "function") {
    hook(url);
    return;
  }
  window.location.href = url;
}
