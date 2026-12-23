// Метадані сторінок (title/description/canonical/OG) — абсолютні адреси з урахуванням бази.
import type { Metadata } from "next";
import { absoluteUrl } from "./base";
import { t } from "../i18n/uk";

export function pageMeta(opts: { title: string; description: string; path: string; image?: string; type?: "website" | "article" }): Metadata {
  const url = absoluteUrl(opts.path);
  const image = opts.image ? (opts.image.startsWith("http") ? opts.image : absoluteUrl(opts.image.replace(process.env.NEXT_PUBLIC_BASE_PATH ?? "", ""))) : undefined;
  return {
    title: opts.title,
    description: opts.description,
    alternates: { canonical: url, languages: { uk: url, "x-default": url } },
    openGraph: { type: opts.type ?? "website", siteName: t.site.name, title: opts.title, description: opts.description, url, ...(image ? { images: [image] } : {}) },
    twitter: { card: image ? "summary_large_image" : "summary", title: opts.title, description: opts.description, ...(image ? { images: [image] } : {}) },
  };
}
