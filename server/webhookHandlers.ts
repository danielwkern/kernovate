import { getStripeSync, getUncachableStripeClient } from './stripeClient';
import { storage } from './storage';

export class WebhookHandlers {
  static async processWebhook(payload: Buffer, signature: string): Promise<void> {
    if (!Buffer.isBuffer(payload)) {
      throw new Error(
        'STRIPE WEBHOOK ERROR: Payload must be a Buffer. ' +
        'Received type: ' + typeof payload + '. ' +
        'This usually means express.json() parsed the body before reaching this handler. ' +
        'FIX: Ensure webhook route is registered BEFORE app.use(express.json()).'
      );
    }

    const sync = await getStripeSync();
    await sync.processWebhook(payload, signature);

    const stripe = await getUncachableStripeClient();
    const event = stripe.webhooks.constructEvent(
      payload,
      signature,
      (await sync.findOrCreateManagedWebhook('')).webhook.secret
    );

    if (event.type === 'payment_intent.succeeded') {
      const paymentIntent = event.data.object as any;
      const pickupRequestId = paymentIntent.metadata?.pickup_request_id;

      if (pickupRequestId) {
        console.log(`Payment succeeded for pickup request ${pickupRequestId}`);
        await storage.updatePickupPaymentStatus(
          parseInt(pickupRequestId),
          'paid',
          paymentIntent.id
        );
      }
    }

    if (event.type === 'payment_intent.payment_failed') {
      const paymentIntent = event.data.object as any;
      const pickupRequestId = paymentIntent.metadata?.pickup_request_id;

      if (pickupRequestId) {
        console.log(`Payment failed for pickup request ${pickupRequestId}`);
        await storage.updatePickupPaymentStatus(
          parseInt(pickupRequestId),
          'failed',
          paymentIntent.id
        );
      }
    }
  }
}
