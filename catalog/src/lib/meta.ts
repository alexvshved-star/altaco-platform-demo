// Метадані сторінок (title/description/canonical/OG/hreflang) — абсолютні адреси з урахуванням бази.
// path — шлях без мовного префікса; для EN сторінок canonical отримує /en (Р-36).
import type { Metadata } from "next";
import { absoluteUrl } from "./base";
import { localePath, type Locale } from "../i18n";

export function pageMeta(opts: { title: string; /** Заголовок прев'ю посилання, якщо він інший, ніж у вкладці. */ previewTitle?: string; description: string; /** Опис прев'ю, якщо він інший, ніж meta description. */ previewDescription?: string; path: string; image?: string; type?: "website" | "article"; locale?: Locale }): Metadata {
  const locale = opts.locale ?? "uk";
  const ukUrl = absoluteUrl(opts.path);
  const enUrl = absoluteUrl(localePath("en", opts.path));
  const url = locale === "en" ? enUrl : ukUrl;
  const image = opts.image ? (opts.image.startsWith("http") ? opts.image : absoluteUrl(opts.image.replace(process.env.NEXT_PUBLIC_BASE_PATH ?? "", ""))) : undefined;
  const previewTitle = opts.previewTitle ?? opts.title;
  const previewDescription = opts.previewDescription ?? opts.description;
  return {
    title: opts.title,
    description: opts.description,
    alternates: { canonical: url, languages: { uk: ukUrl, en: enUrl, "x-default": ukUrl } },
    openGraph: { type: opts.type ?? "website", siteName: "ALTACO", locale: locale === "en" ? "en_GB" : "uk_UA", title: previewTitle, description: previewDescription, url, ...(image ? { images: [image] } : {}) },
    twitter: { card: image ? "summary_large_image" : "summary", title: previewTitle, description: previewDescription, ...(image ? { images: [image] } : {}) },
  };
}
