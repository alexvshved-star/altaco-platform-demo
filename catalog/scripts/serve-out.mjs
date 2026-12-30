// Мінімальний статичний сервер для out/ (preview і Playwright): index.html для теки,
// 404.html зі статусом 404 — як GitHub Pages. Без залежностей.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(path.dirname(fileURLToPath(import.meta.url))), "out");
const port = Number(process.env.PORT ?? 4321);
const host = process.env.HOST ?? "127.0.0.1";
const TYPES = { ".html": "text/html; charset=utf-8", ".pdf": "application/pdf", ".js": "text/javascript", ".css": "text/css", ".json": "application/json; charset=utf-8", ".txt": "text/plain; charset=utf-8", ".webmanifest": "application/manifest+json", ".xml": "application/xml", ".ico": "image/x-icon", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf" };

async function file(p) {
  try {
    const s = await stat(p);
    if (s.isDirectory()) return file(path.join(p, "index.html"));
    return p;
  } catch {
    return null;
  }
}

createServer(async (req, res) => {
  const url = decodeURIComponent(new URL(req.url ?? "/", "http://x").pathname);
  const target = path.join(root, path.normalize(url).replace(/^(\.\.[/\\])+/, ""));
  const found = target.startsWith(root) ? (await file(target)) ?? (await file(`${target}.html`)) : null;
  if (!found) {
    res.writeHead(404, { "Content-Type": TYPES[".html"] });
    res.end(await readFile(path.join(root, "404.html")).catch(() => "404"));
    return;
  }
  res.writeHead(200, { "Content-Type": TYPES[path.extname(found)] ?? "application/octet-stream" });
  res.end(await readFile(found));
}).listen(port, host, () => console.log(`out/ → http://${host}:${port}`));
