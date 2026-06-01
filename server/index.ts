import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { serveStatic } from "./static";
import { createServer } from "http";
import { runMigrations } from 'stripe-replit-sync';
import { getStripeSync } from './stripeClient';
import { getOrCreateWebhookSecret } from './webhookSecret';
import { WebhookHandlers } from './webhookHandlers';
import { runDataMigrations } from './dataMigrations';
import { seoMiddleware } from './seo-middleware';
import { sitemapHandler } from './sitemap';
import { robotsHandler } from './robots';

const app = express();
const httpServer = createServer(app);

declare module "http" {
  interface IncomingMessage {
    rawBody: unknown;
  }
}

async function initStripe() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    console.warn('DATABASE_URL not found, skipping Stripe initialization');
    return;
  }

  try {
    console.log('Initializing Stripe schema...');
    await runMigrations({ databaseUrl });
    console.log('Stripe schema ready');

    const replitDomains = process.env.REPLIT_DOMAINS;
    const isProduction = process.env.NODE_ENV === 'production';

    // In production: create/load a persistent webhook secret and set it before
    // initializing StripeSync so signature verification always uses the correct secret.
    // This bypasses stripe-replit-sync's unreliable findOrCreateManagedWebhook.
    if (isProduction && replitDomains) {
      const webhookUrl = `https://${replitDomains.split(',')[0]}/api/stripe/webhook`;
      try {
        const webhookSecret = await getOrCreateWebhookSecret(webhookUrl);
        process.env.STRIPE_WEBHOOK_SECRET = webhookSecret;
        console.log('[webhook] Secret ready for', webhookUrl);
      } catch (webhookErr) {
        console.error('[webhook] Failed to set up webhook secret:', webhookErr);
      }
      if (!process.env.STRIPE_WEBHOOK_SECRET) {
        throw new Error('[webhook] STRIPE_WEBHOOK_SECRET is not set — cannot verify Stripe webhooks. Refusing to start.');
      }
    } else if (!isProduction) {
      console.log('[webhook] Skipping webhook setup in development');
    }

    const stripeSync = await getStripeSync();

    console.log('Syncing Stripe data...');
    stripeSync.syncBackfill()
      .then(() => {
        console.log('Stripe data synced');
      })
      .catch((err: any) => {
        console.error('Error syncing Stripe data:', err);
      });
  } catch (error) {
    console.error('Failed to initialize Stripe:', error);
  }
}

initStripe().catch(console.error);

async function handleStripeWebhook(req: express.Request, res: express.Response) {
  const signature = req.headers['stripe-signature'];

  if (!signature) {
    return res.status(400).json({ error: 'Missing stripe-signature' });
  }

  try {
    const sig = Array.isArray(signature) ? signature[0] : signature;

    if (!Buffer.isBuffer(req.body)) {
      console.error('STRIPE WEBHOOK ERROR: req.body is not a Buffer');
      return res.status(500).json({ error: 'Webhook processing error' });
    }

    await WebhookHandlers.processWebhook(req.body as Buffer, sig);

    res.status(200).json({ received: true });
  } catch (error: any) {
    console.error('Webhook error:', error.message);
    res.status(400).json({ error: 'Webhook processing error' });
  }
}

app.post('/api/stripe/webhook', express.raw({ type: 'application/json' }), handleStripeWebhook);
app.post('/api/webhooks/stripe', express.raw({ type: 'application/json' }), handleStripeWebhook);

app.use(
  express.json({
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    },
  }),
);

app.use(express.urlencoded({ extended: false }));

export function log(message: string, source = "express") {
  const formattedTime = new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  console.log(`${formattedTime} [${source}] ${message}`);
}

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  await runDataMigrations();

  await registerRoutes(httpServer, app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    console.error(err);
  });

  // Sitemap and robots.txt — must be before SEO middleware and SPA fallback
  app.get("/sitemap.xml", sitemapHandler);
  app.get("/robots.txt", robotsHandler);

  // Per-route SEO meta tag injection — runs before the SPA catch-all
  app.use(seoMiddleware);

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (process.env.NODE_ENV === "production") {
    serveStatic(app);
  } else {
    const { setupVite } = await import("./vite");
    await setupVite(httpServer, app);
  }

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Other ports are firewalled. Default to 5000 if not specified.
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = parseInt(process.env.PORT || "5000", 10);
  httpServer.listen(
    {
      port,
      host: "0.0.0.0",
      reusePort: true,
    },
    () => {
      log(`serving on port ${port}`);
    },
  );
})();
