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

    // Verify signature via stripe-replit-sync FIRST — business logic only runs after successful verification
    const sync = await getStripeSync();
    try {
      await sync.processWebhook(payload, signature);
      console.log('Webhook signature verified by stripe-replit-sync');
    } catch (syncError) {
      // If verification fails, stop processing — do not execute any business logic
      console.error('Webhook signature verification failed:', syncError);
      throw new Error('Webhook signature verification failed');
    }

    // Only parse and process the event after successful verification
    const rawEvent = JSON.parse(payload.toString());
    const eventType = rawEvent.type;
    const eventId = rawEvent.id;
    const paymentIntentId = rawEvent.data?.object?.id;

    console.log(`Processing verified webhook ${eventId}: ${eventType} for ${paymentIntentId}`);

    // Handle payment_intent.succeeded event
    if (eventType === 'payment_intent.succeeded') {
      const paymentIntent = rawEvent.data.object;
      const pickupRequestId = paymentIntent.metadata?.pickup_request_id;
      const stripeInvoiceId = paymentIntent.metadata?.stripeInvoiceId;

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

      // Handle payment for referral invoices via standalone PaymentIntent
      // The PaymentIntent was created with the Stripe invoice ID in metadata so that payment
      // via the embedded element settles both the PaymentIntent AND the underlying invoice.
      if (stripeInvoiceId) {
        console.log(`Webhook: PaymentIntent succeeded for invoice ${stripeInvoiceId}`);
        try {
          // Mark the Stripe invoice as paid out-of-band so invoice lifecycle is consistent
          const stripe = await getUncachableStripeClient();
          await stripe.invoices.pay(stripeInvoiceId, { paid_out_of_band: true });
          console.log(`Webhook: Marked Stripe invoice ${stripeInvoiceId} as paid out-of-band`);
        } catch (invoicePayError: unknown) {
          // If already paid (via invoice.paid event) this will error — that's fine
          const errMsg = invoicePayError instanceof Error ? invoicePayError.message : String(invoicePayError);
          console.log(`Webhook: Invoice ${stripeInvoiceId} pay out-of-band result: ${errMsg}`);
        }
        const referral = await storage.getAgencyReferralByStripeInvoiceId(stripeInvoiceId);
        if (referral && referral.invoiceStatus !== 'paid') {
          await storage.updateReferralInvoicePaid(referral.id, new Date());
          console.log(`Webhook: Marked referral ${referral.id} as paid via PaymentIntent`);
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

    // Handle invoice.paid event
    if (eventType === 'invoice.paid') {
      const invoice = rawEvent.data.object;
      const invoiceId = invoice.id;
      console.log(`Webhook: Invoice paid ${invoiceId}`);
      const referral = await storage.getAgencyReferralByStripeInvoiceId(invoiceId);
      if (referral) {
        await storage.updateReferralInvoicePaid(referral.id, new Date());
        console.log(`Webhook: Marked referral ${referral.id} invoice as paid`);
      }
    }
  }
}
