import Link from "next/link";
import { t } from "@/i18n/uk";

export const metadata = { title: `Сторінку не знайдено | ${t.site.name}` };

export default function NotFound() {
  return (
    <main className="wrap" style={{ paddingTop: 96, paddingBottom: 96, textAlign: "center" }}>
      <p className="cap">404</p>
      <h1 className="ghost" style={{ marginTop: 12 }}>Сторінку не знайдено</h1>
      <p className="lead">Матеріал відсутній або знятий з публікації.</p>
      <p style={{ marginTop: 28 }}><Link href="/" className="btn btn-gold">{t.nav.catalog}</Link></p>
    </main>
  );
}
