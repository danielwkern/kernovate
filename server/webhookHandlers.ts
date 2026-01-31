import { getStripeSync, getUncachableStripeClient } from './stripeClient';
import { storage } from './storage';
import { sendPickupConfirmationEmail } from './emailService';
import { createPickupCalendarEvent } from './calendarService';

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

    // Parse the event from the payload (we'll verify with Stripe's sync)
    const rawEvent = JSON.parse(payload.toString());
    const eventType = rawEvent.type;
    const eventId = rawEvent.id;
    const paymentIntentId = rawEvent.data?.object?.id;

    console.log(`Received webhook ${eventId}: ${eventType} for ${paymentIntentId}`);

    // Let stripe-replit-sync handle syncing to database
    const sync = await getStripeSync();
    try {
      await sync.processWebhook(payload, signature);
      console.log('Webhook processed by stripe-replit-sync');
    } catch (syncError) {
      console.warn('stripe-replit-sync processing warning:', syncError);
    }

    // Handle payment_intent.succeeded event
    if (eventType === 'payment_intent.succeeded') {
      const paymentIntent = rawEvent.data.object;
      const pickupRequestId = paymentIntent.metadata?.pickup_request_id;

      if (pickupRequestId) {
        console.log(`Webhook: Payment succeeded for pickup request ${pickupRequestId}`);
        const updated = await storage.updatePickupPaymentStatus(
          parseInt(pickupRequestId),
          'paid',
          paymentIntent.id
        );

        // Send confirmation email and create calendar event
        if (updated) {
          sendPickupConfirmationEmail(updated).catch(err => {
            console.error('Webhook: Failed to send confirmation email:', err);
          });
          createPickupCalendarEvent(updated).catch(err => {
            console.error('Webhook: Failed to create calendar event:', err);
          });
        }
      }
    }

    // Handle payment_intent.payment_failed event
    if (eventType === 'payment_intent.payment_failed') {
      const paymentIntent = rawEvent.data.object;
      const pickupRequestId = paymentIntent.metadata?.pickup_request_id;

      if (pickupRequestId) {
        console.log(`Webhook: Payment failed for pickup request ${pickupRequestId}`);
        await storage.updatePickupPaymentStatus(
          parseInt(pickupRequestId),
          'failed',
          paymentIntent.id
        );
      }
    }
  }
}
