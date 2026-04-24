import type { Request, Response } from "express";

const ROBOTS_TXT = `User-agent: *
Allow: /

Disallow: /admin
Disallow: /admin/billing
Disallow: /api
Disallow: /success
Disallow: /lab
Disallow: /referral-portal
Disallow: /referral-success
Disallow: /invoice/
Disallow: /pay/

Sitemap: https://kernovate.com/sitemap.xml
`;

export function robotsHandler(_req: Request, res: Response) {
  res.status(200).set("Content-Type", "text/plain; charset=utf-8").end(ROBOTS_TXT);
}
