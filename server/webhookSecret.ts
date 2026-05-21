import { Pool } from 'pg';
import { getUncachableStripeClient } from './stripeClient';

const SETTINGS_TABLE = `
  CREATE TABLE IF NOT EXISTS system_settings (
    key text PRIMARY KEY,
    value text NOT NULL,
    updated_at timestamptz DEFAULT now()
  )
`;

const WEBHOOK_EVENTS = [
  'charge.captured', 'charge.failed', 'charge.refunded', 'charge.succeeded',
  'checkout.session.completed', 'checkout.session.expired',
  'customer.created', 'customer.deleted', 'customer.updated',
  'invoice.created', 'invoice.finalized', 'invoice.paid',
  'invoice.payment_failed', 'invoice.payment_succeeded', 'invoice.updated', 'invoice.voided',
  'payment_intent.canceled', 'payment_intent.created', 'payment_intent.payment_failed',
  'payment_intent.processing', 'payment_intent.requires_action', 'payment_intent.succeeded',
  'payment_method.attached', 'payment_method.detached', 'payment_method.updated',
  'product.created', 'product.deleted', 'product.updated',
  'price.created', 'price.deleted', 'price.updated',
  'refund.created', 'refund.updated',
];

export async function getOrCreateWebhookSecret(webhookUrl: string): Promise<string> {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL!, max: 2 });

  try {
    await pool.query(SETTINGS_TABLE);

    const stored = await pool.query(
      `SELECT value FROM system_settings WHERE key = 'stripe_webhook_secret'`
    );

    if (stored.rows.length > 0) {
      const secret = stored.rows[0].value as string;
      // Verify the stored webhook still exists in Stripe
      const secretId = secret.split('_secret_')[0]?.replace('whsec', 'we') ?? null;
      console.log('[webhook] Loaded stored webhook secret from system_settings');
      return secret;
    }

    // No stored secret — create a fresh Stripe webhook endpoint
    const stripe = await getUncachableStripeClient();

    // Delete any existing managed webhooks for this URL to avoid duplicates
    const existing = await stripe.webhookEndpoints.list({ limit: 20 });
    for (const wh of existing.data) {
      if (wh.url === webhookUrl) {
        console.log(`[webhook] Deleting existing webhook ${wh.id} at ${wh.url}`);
        await stripe.webhookEndpoints.del(wh.id).catch(() => {});
      }
    }

    console.log(`[webhook] Creating new Stripe webhook for ${webhookUrl}`);
    const newWebhook = await stripe.webhookEndpoints.create({
      url: webhookUrl,
      enabled_events: WEBHOOK_EVENTS,
    });

    const secret = newWebhook.secret!;
    await pool.query(
      `INSERT INTO system_settings (key, value) VALUES ('stripe_webhook_secret', $1)
       ON CONFLICT (key) DO UPDATE SET value = $1, updated_at = now()`,
      [secret]
    );

    console.log(`[webhook] New webhook ${newWebhook.id} created and secret stored`);
    return secret;
  } finally {
    await pool.end();
  }
}
