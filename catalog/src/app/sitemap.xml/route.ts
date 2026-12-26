// Sitemap: лише видимі сторінки (published), латиниця в URL.
import { getMaterials } from "@/lib/catalog";
import { absoluteUrl } from "@/lib/base";
import { CATEGORIES, categoryPath } from "@/lib/categories";
import { localePath } from "@/i18n";

export const dynamic = "force-static";

export function GET() {
  const paths = ["/", "/pro-nas/", "/zayavka/", "/muzstone/", "/muzstone/vydy-kamenyu/", ...getMaterials().filter((m) => m.published).map((m) => `/katalog/${m.id}/`)];
  paths.push("/muzstone/vyrobnytstvo/");
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${["/katalog/", ...CATEGORIES.map(categoryPath), ...paths].flatMap(p => [p, localePath("en", p)]).map((p) => `  <url><loc>${absoluteUrl(p)}</loc></url>`).join("\n")}
</urlset>
`;
  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
