import { TOOLS } from "@/lib/tools-registry";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  const urls = [
    `${SITE_URL}/`,
    `${SITE_URL}/privacy`,
    `${SITE_URL}/contact`,
    `${SITE_URL}/llms.txt`,
    ...TOOLS.map((tool) => `${SITE_URL}/tools/${tool.slug}`),
  ];

  return new Response(urls.join("\n") + "\n", {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
