# Фаза 1 · Сайт-каталог

Публічний read-only шар платформи ALTACO Marketplace над `../data/altaco_materials.json`.
Next.js 15 (App Router) + TypeScript, статичний експорт (`output: "export"` → `out/`). Читає лише `published: true`.
Вигляд — за макетами FINAL (ALTACO PLATFORM) і брендбуком 2025; сторінки: каталог `/`, матеріал `/katalog/{id}/`,
«Хто ми» `/pro-nas/`, заявка з КП у PDF `/zayavka/` (DECISIONS Р-31…Р-33).

Документи сесії: правила — `CLAUDE.md`, ТЗ — `PHASE1_BRIEF.md`, журнал рішень — `DECISIONS.md`,
прогін чеклісту — `ACCEPTANCE.md`, фотоконвенція — `PHOTO_GUIDE.md`, макети — `docs-mockups/`.

## Команди

```bash
npm install
npm run dev                  # дев-сервер; SHOW_DRAFTS=1 npm run dev — показ чернеток
npm run build                # validate → next build (out/) → контроль публічних артефактів
npm run preview              # статичний сервер для out/ (як GitHub Pages, з 404)
npm run validate             # схема + integrity контракту даних
npm run test:negative-data   # білд падає на зламаній копії даних
npm run test:marketplace     # нова лінія в копії даних → нові секції без зміни коду
npm run test:e2e             # Playwright smoke по продакшн-білду (out/)
npm run check                # tsc --noEmit (типи)
```

## Архітектура

- `src/lib/catalog.ts` — ЄДИНЕ місце читання контракту (build-time fs). Компоненти імпортують
  звідси; підміна на API не зачіпає UI. Фасети фільтрів генеруються з даних.
- `src/lib/format.ts` — єдина функція форматування цін. `src/lib/jsonld.ts` — JSON-LD з контракту.
- `src/lib/publicFeed.ts` → `/catalog.json` (публічна проєкція, схема `catalog.public.schema.json`).
- `src/app/` — маршрути Next.js (сторінки, `/catalog.json`, `/llms.txt`, `/robots.txt`, `/sitemap.xml`).
- `src/components/` — шапка, футер, сітка з фільтрами, заявка (клієнтські — з `"use client"`).
- `src/scripts/cart.ts` — заявка в localStorage; `src/scripts/kp-pdf.ts` — КП у PDF (jsPDF).
- `src/i18n/uk.ts` — усі UI-рядки (i18n-ready). `src/styles/altaco.css` — увесь вигляд.
- `scripts/` — валідація даних, контроль out/, негативний і marketplace тести, `serve-out.mjs`.
- Фото: `public/photos/{id}/slab.jpg|webp` + `detail-1.*` (див. PHOTO_GUIDE.md); без файлів —
  генерований плейсхолдер.

## Деплой

GitHub Pages (`.github/workflows/deploy-catalog.yml`) або будь-який static-хостинг: публікується `out/`.
Змінні білду: `SITE_URL` — канонічний домен (плейсхолдер `https://altaco.example`), `BASE_PATH` — префікс
project-site (`/altaco-platform-demo`). Для Supabase й адмінки статичний експорт прибирається (Р-33).
