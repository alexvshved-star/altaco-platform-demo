import "@fontsource/unbounded/cyrillic-400.css";
import "@fontsource/unbounded/latin-400.css";
import "@fontsource/unbounded/cyrillic-800.css";
import "@fontsource/unbounded/latin-800.css";
import "@fontsource/manrope/cyrillic-400.css";
import "@fontsource/manrope/latin-400.css";
import "@fontsource/manrope/cyrillic-600.css";
import "@fontsource/manrope/latin-600.css";
import "@fontsource/great-vibes/cyrillic-400.css";
import "@fontsource/great-vibes/latin-400.css";
import "../../styles/muz.css";
import MuzHeader from "@/components/muz/MuzHeader";

// Muz Stone — окремий вигляд за макетами Muz Stone (помаранчевий акцент, темні й світло-сірі секції).
export default function MuzLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="muz">
      <MuzHeader />
      {children}
    </div>
  );
}
