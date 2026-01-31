import { getStripeSync } from './stripeClient';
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

    const sync = await getStripeSync();
    
    // stripe-replit-sync handles webhook signature verification internally
    // It also syncs the event data to our database
    const event = await sync.processWebhook(payload, signature);

    if (!event) {
      console.log('Webhook processed by stripe-replit-sync (no event returned)');
      return;
    }

    // Handle payment_intent.succeeded event
    if (event.type === 'payment_intent.succeeded') {
      const paymentIntent = event.data.object as any;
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
    if (event.type === 'payment_intent.payment_failed') {
      const paymentIntent = event.data.object as any;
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
