// Next.js (App Router) зі статичним експортом: GitHub Pages віддає готові файли з out/.
// BASE_PATH — префікс project-site (/altaco-platform-demo), SITE_URL — домен для canonical/фідів.
// Коли з'явиться Supabase й адмінка, output: "export" прибирається (потрібен сервер) — DECISIONS Р-33.
const BASE = (process.env.BASE_PATH ?? "").replace(/\/$/, "");
const SITE = process.env.SITE_URL ?? "https://altaco.example";

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  // Тестові білди (test-marketplace) збирають в окрему теку, не чіпаючи .next/ і out/.
  ...(process.env.NEXT_DIST_DIR ? { distDir: process.env.NEXT_DIST_DIR } : {}),
  trailingSlash: true,
  basePath: BASE || undefined,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
  env: {
    NEXT_PUBLIC_BASE_PATH: BASE,
    NEXT_PUBLIC_SITE_URL: SITE,
  },
};

export default nextConfig;
