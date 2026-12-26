"use client";
// Фільтри й сітка (FINAL page3). Фасети й значення — з контракту; комбінація = перетин.
// Вибір фільтрів і сортування живе в адресі (?line=…&sort=…), тож «Назад» з картки
// повертає той самий список (Р-39).
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { CardView } from "@/lib/cards";
import type { Facet } from "@/lib/catalog";
import { localePath, pluralMaterials } from "@/i18n";
import { useLocale } from "@/i18n/useLocale";
import { rememberCatalogReturn } from "./CatalogBackLink";

function Chevron() {
  return <svg aria-hidden viewBox="0 0 16 10" width="14" height="9"><path d="M1 1l7 7 7-7" fill="none" stroke="#AD8B4F" strokeWidth="1.4" /></svg>;
}

const SORTS = ["price-asc", "price-desc", "name"];

// Після першої гідратації сторінки читати адресу можна вже в початковому стані:
// так при поверненні «Назад» перший кадр одразу відфільтрований і прокрутка не стрибає.
let hydrated = false;

// Список, у якому зробили вибір на сторінці категорії: після переходу до каталогу фокус повертається в нього (Р-80).
let refocus = "";

// Списки «Кварц» і «Камінь» мають один спільний вибір sel.group у вигляді «параметр=значення»
// (line=…, type=… або stone=natural), тож вибір в одному сам повертає інший до першого пункту (Р-62).
const GROUP_PARAMS = ["line", "type", "stone"]; // за пріоритетом: якщо в адресі є і line, і type, діє line
const LEGACY: Record<string, string> = { "type=sm-quartz": "line=santa-margherita" }; // старі посилання

/** category — сторінка категорії: вибір у «Кварц» і «Камінь» задає вона, а не адреса (Р-80). */
function readUrl(facets: Facet[], category?: string): { sel: Record<string, string>; sort: string } {
  const q = new URLSearchParams(window.location.search);
  const sel: Record<string, string> = {};
  const groups = facets.flatMap((f) => (f.group ? f.values.map((v) => v.value) : []));
  const group = category ?? GROUP_PARAMS.map((k) => `${k}=${q.get(k)}`).map((v) => LEGACY[v] ?? v).find((v) => groups.includes(v));
  if (group) sel.group = group;
  for (const f of facets) {
    if (f.group) continue;
    const v = q.get(f.key);
    if (v && f.values.some((x) => x.value === v)) sel[f.key] = v;
  }
  const sort = q.get("sort") ?? "";
  return { sel, sort: SORTS.includes(sort) ? sort : "" };
}

/** Власні параметри каталогу в адресі: спершу список «Кварц»/«Камінь», далі решта. */
function ownParams(sel: Record<string, string>, sort: string): [string, string][] {
  const { group, ...rest } = sel;
  return [
    ...(group ? [group.split("=") as [string, string]] : []),
    ...Object.entries(rest).filter(([, v]) => v),
    ...(sort ? [["sort", sort] as [string, string]] : []),
  ];
}

// Змінюємо лише власні параметри (фасети й sort): utm-мітки, gclid тощо лишаються в адресі (Р-58).
function searchWith(facets: Facet[], sel: Record<string, string>, sort: string): string {
  const q = new URLSearchParams(window.location.search);
  for (const k of [...GROUP_PARAMS, ...facets.filter((f) => !f.group).map((f) => f.key), "sort"]) q.delete(k);
  for (const [k, v] of ownParams(sel, sort)) q.set(k, v);
  const qs = q.toString();
  return qs ? `?${qs}` : "";
}

function writeUrl(facets: Facet[], sel: Record<string, string>, sort: string) {
  const next = `${window.location.pathname}${searchWith(facets, sel, sort)}${window.location.hash}`;
  if (next !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
    window.history.replaceState(window.history.state, "", next);
  }
}

// Для «← Каталог» на картці: лише фільтри й сортування, без рекламних міток.
function filterSearch(facets: Facet[], category?: string): string {
  const { sel, sort } = readUrl(facets, category);
  const qs = new URLSearchParams(ownParams(sel, sort)).toString();
  return qs ? `?${qs}` : "";
}

/** Скільки вибрано серед того, що на телефоні сховано під «Ще фільтри»: обробка, колір, товщина, сортування (Р-73). */
const hiddenCount = (sel: Record<string, string>, sort: string) =>
  Object.entries(sel).filter(([k, v]) => k !== "group" && v).length + (sort ? 1 : 0);

export default function CatalogGrid({ cards, facets, category }: { cards: CardView[]; facets: Facet[]; category?: string }) {
  const { locale, t } = useLocale();
  const router = useRouter();
  // Зі сторінки категорії — до каталогу з новим вибором; прокрутка лишається, як при звичайній зміні фільтра.
  const toCatalog = (next: Record<string, string>, nextSort: string) =>
    router.push(`${localePath(locale, "/katalog/")}${searchWith(facets, next, nextSort)}`, { scroll: false });
  const [init] = useState(() => (hydrated ? readUrl(facets, category) : { sel: category ? { group: category } : {} as Record<string, string>, sort: "" }));
  const [sel, setSel] = useState<Record<string, string>>(init.sel);
  const [sort, setSort] = useState(init.sort);
  const [more, setMore] = useState(hiddenCount(init.sel, init.sort) > 0);
  const [ready, setReady] = useState(false);
  const bar = useRef<HTMLDivElement>(null);

  // Після монтування адреса вже остаточна (перше завантаження за посиланням із фільтрами,
  // перехід «← Каталог» чи зміна мови), тож читаємо її ще раз і лише тоді починаємо писати.
  useEffect(() => {
    const u = readUrl(facets, category);
    if (refocus) bar.current?.querySelector<HTMLElement>(`[data-facet="${refocus}"]`)?.focus({ preventScroll: true });
    refocus = "";
    let group = category;
    // Списки працюють у браузері ще до завантаження скриптів: вибране за цей час
    // важливіше за адресу, інакше воно б скинулося (Р-55).
    if (!hydrated) {
      // У списках «Кварц» і «Камінь» на цей момент вибрано щонайбільше один: про це дбає EarlyLists.
      if (category) group = [...(bar.current?.querySelectorAll<HTMLSelectElement>("select[data-group]") ?? [])].map((s) => s.value).find(Boolean) ?? "";
      for (const s of bar.current?.querySelectorAll<HTMLSelectElement>("select[data-facet]") ?? []) {
        if (s.value) u.sel[s.dataset.group ? "group" : s.dataset.facet!] = s.value;
      }
      u.sort = bar.current?.querySelector<HTMLSelectElement>('select[data-role="sort"]')?.value || u.sort;
    }
    hydrated = true;
    if (group !== category) { toCatalog({ ...u.sel, group: group! }, u.sort); return; }
    setSel(u.sel);
    setSort(u.sort);
    // Відкрито, якщо щось сховане вже вибрано або блок відкрили ще до завантаження скриптів (EarlyLists).
    setMore(hiddenCount(u.sel, u.sort) > 0 || bar.current?.dataset.open === "true");
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [facets, category]);

  useEffect(() => {
    if (ready) writeUrl(facets, category ? { ...sel, group: "" } : sel, sort);
  }, [facets, category, sel, sort, ready]);
  const shown = useMemo(() => {
    const list = cards.filter((c) => Object.entries(sel).every(([k, v]) => !v || (c.facets[k] ?? []).includes(v)));
    if (!sort) return list;
    return [...list].sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name, locale);
      const pa = a.price ?? Infinity, pb = b.price ?? Infinity;
      return sort === "price-desc" && pa !== Infinity && pb !== Infinity ? pb - pa : pa - pb;
    });
  }, [cards, sel, sort]);

  const chosen = hiddenCount(sel, sort);
  const moreIds = ["sort", ...facets.filter((f) => !f.group).map((f) => f.key)].map((k) => `filter-${k}`).join(" ");

  return (
    <>
      <div ref={bar} className="filters" data-open={more} suppressHydrationWarning role="search" aria-label={t.ui.filtersAria} data-role="filterbar">
        <label id="filter-sort" className="more">
          <span className="cap">{t.catalog.sort}</span>
          <span className="sel">
            <select data-role="sort" aria-label={t.catalog.sort} value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="">{t.catalog.sortDefault}</option>
              <option value="price-asc">{t.catalog.sortPriceAsc}</option>
              <option value="price-desc">{t.catalog.sortPriceDesc}</option>
              <option value="name">{t.catalog.sortName}</option>
            </select>
            <Chevron />
          </span>
        </label>
        {facets.map((f) => {
          const k = f.group ? "group" : f.key;
          const value = f.values.some((v) => v.value === sel[k]) ? sel[k] : "";
          return (
          <label key={f.key} id={`filter-${f.key}`} className={f.group ? "main" : "more"}>
            <span className="cap">{f.label}</span>
            <span className="sel">
              <select data-facet={f.key} data-group={f.group || undefined} aria-label={f.label} value={value} onChange={(e) => {
                const next = { ...sel, [k]: e.target.value };
                if (category && f.group) { refocus = f.key; toCatalog(next, sort); } else setSel(next);
              }}>
                <option value="">{f.placeholder}</option>
                {f.values.map((v) => <option key={v.value} value={v.value}>{v.label} ({v.count})</option>)}
              </select>
              <Chevron />
            </span>
          </label>
          );
        })}
        {/* Лише на телефоні (altaco.css): решта списків ховається під цю кнопку. */}
        <div className="more-box">
        <span className="cap">{t.catalog.filters}</span>
        <button type="button" className="btn btn-line more-btn" data-role="more-filters" data-ready={ready || undefined} suppressHydrationWarning
          aria-expanded={more} aria-controls={moreIds} onClick={() => setMore(!more)}>
          {t.ui.moreFilters}{chosen > 0 && ` (${chosen})`}<Chevron />
        </button>
        </div>
      </div>

      <div className="count-row">
        <button type="button" className="lnk ulink" data-role="reset" style={{ minHeight: 44, padding: "0 4px" }} onClick={() => { if (category) toCatalog({}, ""); else { setSel({}); setSort(""); } }}>{t.ui.resetFilters}</button>
        <span role="status" style={{ fontSize: 14, color: "#7d8086" }} data-role="count">{shown.length} {pluralMaterials(shown.length, locale)}</span>
      </div>

      {shown.length === 0 && <p style={{ margin: "40px 0", fontSize: 15, color: "#4c5158" }} data-role="empty">{t.ui.emptyFilters}</p>}
      <div className="grid" data-role="grid">
        {shown.map((c) => (
          <article key={c.id} className="material-card" data-id={c.id} data-name={c.name} data-price={c.price ?? ""}>
            <Link href={c.url.replace(process.env.NEXT_PUBLIC_BASE_PATH ?? "", "") || "/"} aria-label={`${c.name}, ${c.meta}, ${c.priceText}`} onClick={() => rememberCatalogReturn(c.id, filterSearch(facets, category))}>
              <span className="frame">
                {c.photo ? <img src={c.photo} alt={c.alt} loading="lazy" decoding="async" /> : <span className="ph" dangerouslySetInnerHTML={{ __html: c.placeholder ?? "" }} />}
              </span>
              <h2 className="name">{c.name}</h2>
              <span className="meta">{c.meta}</span>
              <span className="foot">
                <span className="price" data-role="price" data-price-text={c.priceText}><span className="v">{c.priceShort}</span>{c.hasPrice && <span className="u">{t.ui.perM2}</span>}</span>
                <span className={`status${c.onOrder ? " order" : ""}`}>{c.status}</span>
              </span>
              {!c.published && <span className="status">{t.catalog.draftBadge}</span>}
            </Link>
          </article>
        ))}
      </div>
    </>
  );
}
