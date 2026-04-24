import type { Request, Response } from "express";
import { seoRoutes } from "./seo-routes.js";

function xmlEsc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function sitemapHandler(_req: Request, res: Response) {
  const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD

  const urlBlocks = Object.values(seoRoutes)
    .filter((meta) => !meta.noindex)
    .map(
      (meta) => `  <url>
    <loc>${xmlEsc(meta.canonical)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${meta.changefreq}</changefreq>
    <priority>${meta.priority.toFixed(1)}</priority>
  </url>`
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlBlocks}
</urlset>`;

  res.status(200).set("Content-Type", "application/xml; charset=utf-8").end(xml);
}
