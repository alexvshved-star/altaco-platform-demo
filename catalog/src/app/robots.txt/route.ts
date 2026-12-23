// robots.txt: AI-краулери НЕ блокуються — агентська видимість це канал продажів (PHASE1_BRIEF §5).
import { absoluteUrl } from "@/lib/base";

export const dynamic = "force-static";

export function GET() {
  const body = `User-agent: *
Allow: /

User-agent: GPTBot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: PerplexityBot
Allow: /

Sitemap: ${absoluteUrl("/sitemap.xml")}
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
