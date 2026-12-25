// Читає готовий PDF з jsPDF без сторонніх бібліотек: сторінки, картинки й текст (через ToUnicode шрифтів).
import { inflateSync } from "node:zlib";

export function readPdf(buf: Buffer) {
  const raw = buf.toString("latin1");
  const objects = new Map([...raw.matchAll(/(?:^|\n)(\d+) 0 obj\n([\s\S]*?)\nendobj/g)].map((m) => [m[1], m[2]]));
  const stream = (id: string) => {
    const body = objects.get(id) ?? "";
    const at = body.indexOf("stream\n");
    if (at < 0) return "";
    const data = Buffer.from(body.slice(at + 7, body.lastIndexOf("\nendstream")), "latin1");
    return (body.slice(0, at).includes("/FlateDecode") ? inflateSync(data) : data).toString("latin1");
  };
  const all = [...objects.values()];
  // Шрифти: /F15 → таблиця «код гліфа → символ».
  const fonts = new Map<string, Map<string, string>>();
  for (const body of all) for (const [, name, id] of body.matchAll(/\/(F\d+) (\d+) 0 R/g)) {
    const cmap = objects.get(id)?.match(/\/ToUnicode (\d+) 0 R/)?.[1];
    if (!cmap) continue;
    const pairs = [...stream(cmap).matchAll(/<([0-9a-f]{4})>\s*<([0-9a-f]{4})>/gi)];
    fonts.set(name, new Map(pairs.map(([, g, u]) => [g.toLowerCase(), String.fromCharCode(parseInt(u, 16))])));
  }
  const pages = all.filter((b) => /\/Type \/Page\b(?!s)/.test(b)).map((b) => {
    let font = "";
    let text = "";
    for (const [, f, hex] of stream(b.match(/\/Contents (\d+) 0 R/)![1]).matchAll(/\/(F\d+) [\d.]+ Tf|<([0-9a-f]+)> Tj/gi)) {
      if (f) { font = f; continue; }
      text += (hex.match(/.{4}/g) ?? []).map((g) => fonts.get(font)?.get(g.toLowerCase()) ?? "?").join("") + "\n";
    }
    return text.replace(/[\u00a0\u202f]/g, " ");
  });
  return { pages, text: pages.join("\n"), images: all.filter((b) => b.includes("/Subtype /Image")).length };
}
