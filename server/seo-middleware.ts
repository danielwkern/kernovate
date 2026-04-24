// Manual verification (dev):
//   curl -s http://localhost:5000/bloomington | grep -E "<title>|description"
//   curl -s http://localhost:5000/beds        | grep -E "<title>|description"
//   curl -s http://localhost:5000/            | grep -E "<title>|description"
//   curl -s http://localhost:5000/random-page | grep -E "<title>"   # should show default
//   curl -s http://localhost:5000/api/impact-stats                   # should return JSON untouched

import type { Request, Response, NextFunction } from "express";
import fs from "fs/promises";
import path from "path";
import { seoRoutes, type SeoMeta } from "./seo-routes.js";

const isDev = process.env.NODE_ENV !== "production";

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function injectSeo(html: string, meta: SeoMeta): string {
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(meta.title)}</title>`);
  html = html.replace(
    /<meta name="description" content="[^"]*"/,
    `<meta name="description" content="${esc(meta.description)}"`
  );
  html = html.replace(
    /<link rel="canonical" href="[^"]*"/,
    `<link rel="canonical" href="${esc(meta.canonical)}"`
  );
  const ogTitle = meta.ogTitle ?? meta.title;
  const ogDesc = meta.ogDescription ?? meta.description;
  html = html.replace(
    /<meta property="og:title" content="[^"]*"/,
    `<meta property="og:title" content="${esc(ogTitle)}"`
  );
  html = html.replace(
    /<meta property="og:description" content="[^"]*"/,
    `<meta property="og:description" content="${esc(ogDesc)}"`
  );
  html = html.replace(
    /<meta property="og:url" content="[^"]*"/,
    `<meta property="og:url" content="${esc(meta.canonical)}"`
  );
  html = html.replace(
    /<meta name="twitter:title" content="[^"]*"/,
    `<meta name="twitter:title" content="${esc(ogTitle)}"`
  );
  html = html.replace(
    /<meta name="twitter:description" content="[^"]*"/,
    `<meta name="twitter:description" content="${esc(ogDesc)}"`
  );
  if (meta.keywords) {
    html = html.replace(
      "</head>",
      `  <meta name="keywords" content="${esc(meta.keywords)}" />\n  </head>`
    );
  }
  // noindex: inject/replace robots meta tag — "follow" keeps link equity flowing
  if (meta.noindex) {
    if (/<meta name="robots"/.test(html)) {
      html = html.replace(
        /<meta name="robots" content="[^"]*"/,
        `<meta name="robots" content="noindex, follow"`
      );
    } else {
      html = html.replace(
        "</head>",
        `  <meta name="robots" content="noindex, follow" />\n  </head>`
      );
    }
  }
  return html;
}

export async function seoMiddleware(req: Request, res: Response, next: NextFunction) {
  if (req.method !== "GET") return next();
  if (req.path.startsWith("/api/")) return next();
  if (/\.\w{1,5}$/.test(req.path)) return next(); // skip static assets (.png, .js, .css, etc.)

  const accept = req.headers.accept ?? "";
  const ua = req.headers["user-agent"] ?? "";
  const wantsHtml =
    accept.includes("text/html") ||
    accept.includes("*/*") ||
    /googlebot|bingbot|facebookexternalhit|twitterbot|linkedinbot|slackbot/i.test(ua);
  if (!wantsHtml) return next();

  const meta = seoRoutes[req.path];
  if (!meta) return next();

  try {
    const htmlPath = isDev
      ? path.resolve(import.meta.dirname, "..", "client", "index.html")
      : path.resolve(import.meta.dirname, "public", "index.html");

    let html = await fs.readFile(htmlPath, "utf-8");

    // In dev, inject Vite HMR client + React Fast Refresh preamble that
    // vite.transformIndexHtml() normally provides. Without the preamble,
    // @vitejs/plugin-react throws "can't detect preamble" and React won't mount.
    if (isDev) {
      const preamble = [
        `<script type="module">`,
        `import RefreshRuntime from '/@react-refresh'`,
        `RefreshRuntime.injectIntoGlobalHook(window)`,
        `window.$RefreshReg$ = () => {}`,
        `window.$RefreshSig$ = () => (type) => type`,
        `window.__vite_plugin_react_preamble_installed__ = true`,
        `</script>`,
      ].join("\n");
      html = html.replace(
        '<script type="module" src="/src/main.tsx">',
        `${preamble}\n  <script type="module" src="/@vite/client"></script>\n  <script type="module" src="/src/main.tsx">`
      );
    }

    html = injectSeo(html, meta);
    res.status(200).set("Content-Type", "text/html").end(html);
  } catch (err) {
    next(err);
  }
}
