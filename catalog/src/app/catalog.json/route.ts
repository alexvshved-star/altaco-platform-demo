// Публічний машинний фід /catalog.json (PHASE1_BRIEF §5): тільки published, без внутрішніх полів.
import { buildPublicFeed } from "@/lib/publicFeed";
import { SITE_URL } from "@/lib/base";

export const dynamic = "force-static";

export function GET() {
  return new Response(JSON.stringify(buildPublicFeed(`${SITE_URL}/`), null, 2), {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}
