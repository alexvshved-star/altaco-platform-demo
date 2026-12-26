// Р-28: значення фільтра та їх порядок фіксовані, кількість карток — з даних.
// Збираємо окрему копію сайту і контракту, не торкаючись .next/ та out/.
import { cpSync, symlinkSync, readFileSync, writeFileSync, mkdtempSync, rmSync, existsSync, readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import path from "node:path";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const realData = path.join(root, "..", "data", "altaco_materials.json");
const realBefore = readFileSync(realData, "utf-8");

let failures = 0;
const fail = (msg) => { failures++; console.error(`✗ ${msg}`); };
const pass = (msg) => console.log(`✓ ${msg}`);

// ── 1. Grep: компоненти не імпортують JSON напряму ──
function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) yield* walk(p);
    else yield p;
  }
}
const offenders = [];
for (const file of walk(path.join(root, "src"))) {
  const rel = path.relative(root, file);
  const text = readFileSync(file, "utf-8");
  if (/(?:import|from|readFileSync\().*altaco_materials/.test(text) && !rel.startsWith(path.join("src", "lib"))) {
    offenders.push(rel);
  }
}
offenders.length
  ? fail(`доступ до altaco_materials поза src/lib/: ${offenders.join(", ")}`)
  : pass("grep: доступ до altaco_materials.json — лише у src/lib/ (компоненти не читають JSON напряму)");

// ── 2. Білд на копії з новою лінією ──
const tmp = mkdtempSync(path.join(tmpdir(), "altaco-marketplace-"));
const extended = JSON.parse(realBefore);
// Р-62: пункти списків «Кварц» і «Камінь» та їх порядок; значення — «параметр=значення».
const natural = (m) => m.line !== "santa-margherita" && !m.type.startsWith("sm-");
const lists = {
  quartz: ["line=santa-margherita"],
  stone: ["stone=natural", "line=bagnara-selection", "line=italian-stone", "type=marble", "type=quartzite", "type=granite", "type=travertine"],
};
const sample = extended.materials.find((m) => m.published);
extended.lines.push({ id: "marmo-elite-test", name: "Marmo Elite (тест)" });
for (const [id, line] of [["test-statuario-marketplace", "marmo-elite-test"], ["test-sm", "santa-margherita"]]) {
  extended.materials.push({ ...sample, id, name: id, line });
}
// Р-73: варіант, якого в реальних даних немає, з'являється сам, щойно є хоч одна така позиція.
Object.assign(extended.materials.at(-1), { finish: "raw", tags: [...(sample.tags ?? []), "green"] });
const tagged = (v) => extended.materials.filter((m) => m.published && (m.tags ?? []).includes(v)).length;
const plain = {
  finish: { raw: extended.materials.filter((m) => m.published && m.finish === "raw").length },
  color: { green: tagged("green"), red: tagged("red") },
};

try {
  const copyPath = path.join(tmp, "altaco_materials.json");
  writeFileSync(copyPath, JSON.stringify(extended));
  for (const entry of ["src", "package.json", "tsconfig.json", "next.config.mjs"]) {
    cpSync(path.join(root, entry), path.join(tmp, entry), { recursive: true });
  }
  for (const entry of ["node_modules", "public"]) {
    symlinkSync(path.join(root, entry), path.join(tmp, entry), "junction");
  }
  execFileSync(process.execPath, [path.join(root, "node_modules/next/dist/bin/next"), "build"], {
    cwd: tmp,
    env: { ...process.env, DATA_FILE: copyPath },
    stdio: "pipe",
  });
  const out = path.join(tmp, "out");
  for (const locale of ["uk", "en"]) {
    const dir = locale === "uk" ? out : path.join(out, locale);
    const catalog = path.join(dir, "katalog", "index.html");
    const html = readFileSync(existsSync(catalog) ? catalog : path.join(dir, "index.html"), "utf-8");
    for (const [key, values] of Object.entries(lists)) {
      const select = html.match(new RegExp(`<select[^>]*data-facet="${key}"[^>]*>(.*?)</select>`, "s"))?.[1] ?? "";
      const options = [...select.matchAll(/<option value="([^"]+)"[^>]*>(.*?)<\/option>/gs)];
      if (options.map(([, id]) => id).join() !== values.join()) fail(`${locale}: змінився перелік або порядок списку ${key}`);
      for (const [, id, label] of options) {
        const [param, value] = id.split("=");
        const count = extended.materials.filter((m) => m.published && (param === "stone" ? natural(m) : m[param] === value)).length;
        if (!label.replaceAll("<!-- -->", "").endsWith(`(${count})`)) fail(`${locale}: лічильник ${id}`);
      }
    }
    for (const [key, values] of Object.entries(plain)) {
      const select = html.match(new RegExp(`<select[^>]*data-facet="${key}"[^>]*>(.*?)</select>`, "s"))?.[1].replaceAll("<!-- -->", "") ?? "";
      for (const [value, count] of Object.entries(values)) {
        const label = select.match(new RegExp(`<option value="${value}"[^>]*>(.*?)</option>`))?.[1];
        if (count ? !label?.endsWith(`(${count})`) : label != null) fail(`${locale}: варіант ${key}=${value}: ${label ?? "немає"}, позицій ${count}`);
      }
      if (/\(0\)/.test(select)) fail(`${locale}: порожній варіант у списку ${key}`);
    }
    for (const id of ["test-statuario-marketplace", "test-sm"]) {
      if (!html.includes(`data-id="${id}"`) || !existsSync(path.join(dir, "katalog", id, "index.html"))) {
        fail(`${locale}: відсутня картка або сторінка ${id}`);
      }
    }
    if (!failures) pass(`${locale}: списки «Кварц» і «Камінь» за Р-62, кількості й обидві нові картки з даних`);
  }
} catch (e) {
  fail(`Перевірка тимчасової збірки: ${e.message}\n${e.stdout ?? ""}\n${e.stderr ?? ""}`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

// ── 3. Інваріанти: реальні дані й робочий out/ недоторкані ──
readFileSync(realData, "utf-8") === realBefore
  ? pass("data/altaco_materials.json не змінився")
  : fail("реальний контракт ЗМІНИВСЯ");


if (failures > 0) {
  console.error(`\nMarketplace-ready тест провалено: ${failures}.`);
  process.exit(1);
}
console.log("\nMarketplace-ready тест пройдено: фіксовані фільтри й динамічні лічильники.");
