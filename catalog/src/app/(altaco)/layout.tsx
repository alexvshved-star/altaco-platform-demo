import "@fontsource/arimo/latin-400.css";
import "@fontsource/arimo/cyrillic-400.css";
import "@fontsource/arimo/latin-700.css";
import "@fontsource/arimo/cyrillic-700.css";
import "@fontsource/inter/latin-900.css";
import "@fontsource/inter/cyrillic-900.css";
import "../../styles/altaco.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function AltacoLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="altaco altaco-root">
      <Header />
      {children}
      <Footer />
    </div>
  );
}
