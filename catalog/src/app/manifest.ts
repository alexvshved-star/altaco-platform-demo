// Маніфест для головного екрана iPhone й Android (Р-83). Service worker немає навмисно: ціни й наявність завжди з мережі.
import type { MetadataRoute } from "next";
import { withBase } from "@/lib/base";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  const icon = (name: string, size: number, purpose: "any" | "maskable") =>
    ({ src: withBase(`/icons/${name}.png`), sizes: `${size}x${size}`, type: "image/png", purpose });
  return {
    id: withBase("/"),
    name: "ALTACO",
    short_name: "ALTACO",
    lang: "uk",
    start_url: withBase("/"),
    scope: withBase("/"),
    display: "standalone",
    background_color: "#111820",
    theme_color: "#111820",
    icons: [icon("icon-192", 192, "any"), icon("icon-512", 512, "any"), icon("maskable-512", 512, "maskable")],
  };
}
