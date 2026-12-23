import type { Metadata, Viewport } from "next";
import "@fontsource/arimo/latin-400.css";
import "@fontsource/arimo/cyrillic-400.css";
import "@fontsource/arimo/latin-700.css";
import "@fontsource/arimo/cyrillic-700.css";
import "@fontsource/inter/latin-900.css";
import "@fontsource/inter/cyrillic-900.css";
import "../styles/altaco.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { t } from "@/i18n/uk";
import { withBase, absoluteUrl } from "@/lib/base";

export const metadata: Metadata = {
  metadataBase: new URL(absoluteUrl("/")),
  title: t.home.title,
  description: t.site.description,
  icons: { icon: { url: withBase("/favicon.svg"), type: "image/svg+xml" } },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={t.htmlLang}>
      <head>
        <link rel="sitemap" href={withBase("/sitemap.xml")} />
      </head>
      <body className="altaco">
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
