import Link from "next/link";
import "../styles/altaco.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { t } from "@/i18n/uk";

export const metadata = { title: `Сторінку не знайдено | ${t.site.name}` };

export default function NotFound() {
  return (
    <div className="altaco altaco-root">
      <Header />
    <main className="wrap" style={{ paddingTop: 96, paddingBottom: 96, textAlign: "center" }}>
      <p className="cap">404</p>
      <h1 className="ghost" style={{ marginTop: 12 }}>Сторінку не знайдено</h1>
      <p className="lead">Матеріал відсутній або знятий з публікації.</p>
      <p className="lead" lang="en">Page not found. The material is missing or no longer published.</p>
      <p style={{ marginTop: 28, display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}><Link href="/katalog/" className="btn btn-gold">{t.nav.catalog}</Link><Link href="/en/katalog/" className="btn btn-line" lang="en">Catalogue</Link></p>
    </main>
      <Footer />
    </div>
  );
}
