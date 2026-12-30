# Сайт ALTACO: каталог, заявка з КП, Muz Stone

Публічний read-only шар платформи ALTACO Marketplace над `../data/altaco_materials.json`.
Next.js 15 (App Router) + TypeScript, статичний експорт (`output: "export"` → `out/`). Читає лише `published: true`.
Вигляд — за макетами FINAL (ALTACO PLATFORM) і брендбуком 2025 (DECISIONS Р-31…Р-36).

| Сторінка | Адреса |
|---|---|
| Головна ALTACO | `/` |
| Каталог із фільтрами | `/katalog/` |
| Категорії (Р-80) | `/katalog/marmur/`, `kvartsyt`, `granit`, `travertyn`, `santa-margherita` |
| Матеріал | `/katalog/{id}/` |
| «Хто ми» | `/pro-nas/` |
| Заявка й КП у PDF | `/zayavka/`, готова за посиланням: `/zayavka/?items=azul-macauba:1,calacatta-gold:2` (Р-79) |
| Muz Stone: головна, виробництво | `/muzstone/`, `/muzstone/vyrobnytstvo/` |
| Muz Stone: види каменю (прихована: без меню, sitemap і `/llms.txt`, noindex, Р-82) | `/muzstone/vydy-kamenyu/` |

Англійська версія кожної сторінки — під `/en/`.

Сайт ставиться на головний екран iPhone й Android: маніфест `src/app/manifest.ts`, іконки `public/icons/`, без service worker (Р-83).

Документи: правила — `CLAUDE.md`, журнал рішень — `DECISIONS.md`, фотоконвенція — `PHOTO_GUIDE.md`.

## Команди

```bash
npm install
npm run dev                  # дев-сервер; SHOW_DRAFTS=1 npm run dev — показ чернеток
npm run build                # validate → units → next build (out/) → html lang для /en/ → контроль артефактів
npm run preview              # статичний сервер для out/ (як GitHub Pages, з 404)
npm run validate             # схема + integrity контракту даних
npm run test:negative-data   # білд падає на зламаній копії даних
npm run test:units           # модульні тести (входять у build)
npm run test:marketplace     # копія даних із новими позиціями: фіксовані фільтри, лічильники з даних
npm run test:e2e             # Playwright по зібраному сайту (out/), спершу npm run build
npm run check                # tsc --noEmit (типи)
npm run icons                # іконки вкладки й головного екрана зі знака в Brand.tsx
npm run photos               # webp із нових фото
npm run presentation         # PDF-презентації UK/EN
```

## Архітектура

- `src/lib/catalog.ts` — ЄДИНЕ місце читання контракту (build-time fs). Компоненти імпортують
  звідси; підміна на API не зачіпає UI. Фасети фільтрів генеруються з даних.
- `src/lib/format.ts` — єдина функція форматування цін. `src/lib/jsonld.ts` — JSON-LD з контракту.
- `src/lib/publicFeed.ts` → `/catalog.json` (публічна проєкція, схема `catalog.public.schema.json`).
- `src/app/` — маршрути Next.js: групи `(altaco)` і `(muz)`, `/catalog.json`, `/llms.txt`, `/robots.txt`, `/sitemap.xml`.
  Самі сторінки — у `src/views/`, спільні для обох мов.
- `src/components/` — шапка, футер, сітка з фільтрами, заявка (клієнтські — з `"use client"`).
- `src/scripts/cart.ts` — заявка в localStorage; `src/scripts/kp-pdf.ts` — КП у PDF на бланку (jsPDF).
- `src/i18n/` — рядки: `uk.ts`, `en.ts`, `materials.en.ts` (описи матеріалів EN), `muz.ts` (Muz Stone, обидві мови).
- `src/styles/` — вигляд: `altaco.css` і `muz.css`.
- `scripts/` — валідація даних, контроль out/, негативний і marketplace тести, `serve-out.mjs`.
- Фото: `public/photos/{id}/1.webp`, `2.webp`… (див. PHOTO_GUIDE.md); без файлів — генерований плейсхолдер.

## Деплой

Кожен pull request і кожна публікація проходять завдання `test` (`.github/workflows/deploy-catalog.yml`): збірка, типи,
негативні дані, marketplace, повний Playwright. Якщо тести впали, публікації немає і лишається попередня версія (Р-55).

GitHub Pages або будь-який static-хостинг: публікується `out/`.
Змінні білду: `SITE_URL` — канонічний домен (плейсхолдер `https://altaco.example`), `BASE_PATH` — префікс
project-site (`/altaco-platform-demo`). Для Supabase й адмінки статичний експорт прибирається (Р-33).
