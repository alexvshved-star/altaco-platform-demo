import OpenAtTop from "@/components/OpenAtTop";
import type { Metadata, Viewport } from "next";
import { t } from "@/i18n/uk";
import { withBase, absoluteUrl } from "@/lib/base";

// Версія в адресі, щоб браузери не показували стару іконку вкладки з кешу (Р-83).
const FAVICON_V = 2;
const tabIcon = (path: string) => `${withBase(path)}?v=${FAVICON_V}`;

export const metadata: Metadata = {
  metadataBase: new URL(absoluteUrl("/")),
  title: t.home.title,
  description: t.site.description,
  icons: {
    icon: [
      { url: tabIcon("/favicon.ico"), sizes: "16x16 32x32 48x48", type: "image/x-icon" },
      { url: tabIcon("/icons/favicon-32.png"), sizes: "32x32", type: "image/png" },
      { url: tabIcon("/icons/favicon-48.png"), sizes: "48x48", type: "image/png" },
      { url: tabIcon("/favicon.svg"), sizes: "any", type: "image/svg+xml" },
    ],
    apple: { url: withBase("/icons/apple-touch-icon.png"), sizes: "180x180" },
  },
  // З іконки на iPhone (Р-83): звичайний рядок стану, щоб закріплена смуга не заходила під годинник.
  appleWebApp: { capable: true, title: "ALTACO", statusBarStyle: "default" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#111820" };

// Корінь: лише html/body. Шапка й підвал — у групах (altaco) і (muz), бо Muz Stone має свій вигляд.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={t.htmlLang}>
      <head>
        <link rel="sitemap" href={withBase("/sitemap.xml")} />
        {/* Щоб AI-агент знайшов машинні дані з будь-якої сторінки. */}
        <link rel="alternate" type="application/json" title="ALTACO catalog feed" href={withBase("/catalog.json")} />
        <link rel="alternate" type="text/plain" title="llms.txt" href={withBase("/llms.txt")} />
      </head>
      <body style={{ margin: 0 }}><OpenAtTop />{children}</body>
    </html>
  );
}
