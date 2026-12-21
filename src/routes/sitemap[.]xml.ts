import { createFileRoute } from "@tanstack/react-router";
import { relics } from "@/data/catalog";

const SITE = "https://mudrelics.in";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: () => {
        const urls = [
          `${SITE}/`,
          `${SITE}/archive`,
          ...relics.map((relic) => `${SITE}/relics/${relic.id}`),
        ];
        const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
          .map((url) => `  <url><loc>${url}</loc></url>`)
          .join("\n")}\n</urlset>\n`;
        return new Response(body, {
          headers: { "content-type": "application/xml; charset=utf-8" },
        });
      },
    },
  },
});
