import type { Express, Request } from "express";
import type { Server } from "http";
import type Stripe from "stripe";
import { randomBytes } from "crypto";
import PDFDocument from "pdfkit";
import QRCode from "qrcode";
import * as fs from "fs";
import * as path from "path";
import multer from "multer";
import archiver from "archiver";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { insertAgencySchema, insertBlockedSlotSchema, insertNewsItemSchema, insertRecyclingCertificateSchema, createPickupWithItemsSchema, type BlockedSlot } from "@shared/schema";
import { calculateWeightFromCounts, lbsToTons } from "@shared/weights";
import { z } from "zod";
import rateLimit from "express-rate-limit";
import {
  getUncachableStripeClient,
  getStripePublishableKey,
} from "./stripeClient";

import { sendPickupConfirmationEmail, sendReferralConfirmationEmail, sendManualPickupStripeEmail, sendManualPickupConfirmationEmail, sendBrandedInvoiceEmail } from "./emailService";
import { createPickupCalendarEvent, createReferralCalendarEvent, createPickupTask, createReferralTask } from "./calendarService";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { isAddressInServiceArea, OUT_OF_SERVICE_AREA_MESSAGE } from "./lib/geo-fence";

const formLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many submissions. Please try again in 15 minutes." },
});

const paymentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many payment attempts. Please try again later." },
});

const CHICAGO_TZ = "America/Chicago";
const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** Returns "YYYY-MM-DD" for a given instant, in Chicago local time. */
function chicagoDateString(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: CHICAGO_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const y = parts.find(p => p.type === "year")!.value;
  const m = parts.find(p => p.type === "month")!.value;
  const d = parts.find(p => p.type === "day")!.value;
  return `${y}-${m}-${d}`;
}

/** Returns 0 (Sun) – 6 (Sat) for a given instant, in Chicago local time. */
function chicagoDayOfWeek(date: Date): number {
  const wd = new Intl.DateTimeFormat("en-US", {
    timeZone: CHICAGO_TZ,
    weekday: "short",
  }).format(date);
  return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(wd);
}

function generateAvailableSlots() {
  const slots = [];
  let cursor = new Date(); // current UTC instant
  let daysAdded = 0;

  while (daysAdded < 5) {
    // Advance by exactly 24 h — safe across DST because we only care about calendar date
    cursor = new Date(cursor.getTime() + 24 * 60 * 60 * 1000);
    const dow = chicagoDayOfWeek(cursor);
    // Available days: Monday (1), Wednesday (3), Friday (5), Saturday (6)
    if (dow === 0 || dow === 2 || dow === 4) continue; // skip Sun, Tue, Thu

    slots.push({
      date: chicagoDateString(cursor), // YYYY-MM-DD in Chicago calendar
      day: DAY_NAMES[dow],
      slots: ["9-10 AM", "10-11 AM", "11 AM-12 PM", "12-1 PM", "1-2 PM", "2-3 PM", "3-4 PM", "4-5 PM"],
    });
    daysAdded++;
  }

  return slots;
}

function isDateFullyBlocked(dateStr: string, blocked: BlockedSlot): boolean {
  if (blocked.isRecurring && blocked.recurringDay !== null && blocked.recurringDay !== undefined) {
    const date = new Date(dateStr + "T12:00:00");
    if (date.getDay() !== blocked.recurringDay) return false;
    if (dateStr < blocked.date) return false;
    if (blocked.endDate && dateStr > blocked.endDate) return false;
    return true;
  }
  if (blocked.isFullDay && blocked.date === dateStr) return true;
  return false;
}

function isSlotBlocked(dateStr: string, time: string, blockedList: BlockedSlot[]): boolean {
  for (const b of blockedList) {
    if (isDateFullyBlocked(dateStr, b)) return true;
    if (!b.isFullDay && !b.isRecurring && b.date === dateStr && b.time === time) return true;
  }
  return false;
}

const ACH_ROUTING = process.env.ACH_ROUTING ?? "071921891";
const ACH_ACCOUNT = process.env.ACH_ACCOUNT ?? "4767652176";

function generateConfirmationNumber(prefix = "KRN") {
  return prefix + "-" + randomBytes(4).toString("hex").toUpperCase();
}

export async function registerRoutes(
  httpServer: Server,
  app: Express,
): Promise<Server> {

  await setupAuth(app);
  registerAuthRoutes(app);

  // ==========================================
  // CONTACT
  // ==========================================
  app.post(api.contact.submit.path, formLimiter, async (req, res) => {
    try {
      const input = api.contact.submit.input.parse(req.body);
      const message = await storage.createContactMessage(input);
      res.status(201).json(message);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join(".") });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // ==========================================
  // METRICS
  // ==========================================
  app.get(api.metrics.get.path, async (req, res) => {
    try {
      const csvUrl = "https://docs.google.com/spreadsheets/d/e/2PACX-1vR70Nce4rzh4JM-rcRzTRZqUeOCGWOQNVUXZn9JCvvmGFrtH76JFGbeVwgG0Kx6xEZK0JnJ4oM05woA/pub?gid=1392079697&single=true&output=csv";
      const response = await fetch(csvUrl);
      if (!response.ok) throw new Error(`Failed to fetch CSV: ${response.statusText}`);
      const csvText = await response.text();
      const records: Record<string, string> = {};
      const lines = csvText.split(/\r?\n/);
      for (const line of lines) {
        if (!line.trim()) continue;
        const parts = line.split(",");
        if (parts.length >= 2) {
          const key = parts[0].trim();
          const value = parts[1].trim();
          if (key && value) records[key] = value;
        }
      }
      res.json(records);
    } catch (error) {
      console.error("Error fetching metrics:", error);
      res.status(500).json({ message: "Failed to fetch metrics" });
    }
  });

  // ==========================================
  // IMPACT STATS (computed from DB)
  // ==========================================
  app.get("/api/impact-stats", async (req, res) => {
    try {
      const [pickups, referrals, intakes] = await Promise.all([
        storage.getPickupRequests(),
        storage.getAgencyReferrals(),
        storage.getWarehouseIntakes(),
      ]);

      const completedPickups = pickups.filter(p => p.status === "completed" || p.paymentStatus === "paid");
      const fulfilledReferrals = referrals.filter(r => r.status === "delivered" || r.status === "completed" || r.paymentStatus === "paid");

      let totalWeightLbs = 0;
      let totalItems = 0;

      const normalizeSize = (size: string | null | undefined): string => {
        if (!size) return "";
        const lower = size.toLowerCase().trim();
        if (lower === "twin" || lower === "twin xl") return "twin";
        if (lower === "full") return "full";
        if (lower === "queen") return "queen";
        if (lower === "king" || lower === "california king" || lower === "cal king") return "king";
        return "";
      };

      for (const p of completedPickups) {
        const mSize = normalizeSize(p.mattressSize);
        const bSize = normalizeSize(p.boxSpringSize);
        const counts = {
          mattressTwin: p.hasMattress && mSize === "twin" ? 1 : 0,
          mattressFull: p.hasMattress && mSize === "full" ? 1 : 0,
          mattressQueen: p.hasMattress && mSize === "queen" ? 1 : 0,
          mattressKing: p.hasMattress && mSize === "king" ? 1 : 0,
          boxspringTwin: p.hasBoxSpring && bSize === "twin" ? 1 : 0,
          boxspringFull: p.hasBoxSpring && bSize === "full" ? 1 : 0,
          boxspringQueen: p.hasBoxSpring && bSize === "queen" ? 1 : 0,
          boxspringKing: p.hasBoxSpring && bSize === "king" ? 1 : 0,
        };
        totalWeightLbs += calculateWeightFromCounts(counts);
        const itemCount = Object.values(counts).filter(v => v > 0).length;
        totalItems += itemCount > 0 ? itemCount : 1;
      }

      for (const r of fulfilledReferrals) {
        totalWeightLbs += calculateWeightFromCounts({
          mattressTwin: r.mattressTwin,
          mattressFull: r.mattressFull,
          mattressQueen: r.mattressQueen,
          mattressKing: r.mattressKing,
          boxspringTwin: r.boxspringTwin,
          boxspringFull: r.boxspringFull,
          boxspringQueen: r.boxspringQueen,
          boxspringKing: r.boxspringKing,
        });
        totalItems += r.mattressTwin + r.mattressFull + r.mattressQueen + r.mattressKing
          + r.boxspringTwin + r.boxspringFull + r.boxspringQueen + r.boxspringKing;
      }

      for (const intake of intakes) {
        if (intake.totalWeight) {
          totalWeightLbs += intake.totalWeight;
        } else {
          totalWeightLbs += calculateWeightFromCounts({
            mattressTwin: intake.mattressTwin,
            mattressFull: intake.mattressFull,
            mattressQueen: intake.mattressQueen,
            mattressKing: intake.mattressKing,
            boxspringTwin: intake.boxspringTwin,
            boxspringFull: intake.boxspringFull,
            boxspringQueen: intake.boxspringQueen,
            boxspringKing: intake.boxspringKing,
          });
        }
        totalItems += intake.mattressTwin + intake.mattressFull + intake.mattressQueen + intake.mattressKing
          + intake.boxspringTwin + intake.boxspringFull + intake.boxspringQueen + intake.boxspringKing;
      }

      const uniqueHouseholds = new Set(
        fulfilledReferrals.map(r => `${r.clientName}-${r.address1}-${r.city}`.toLowerCase())
      ).size;

      const tonnage = lbsToTons(totalWeightLbs);
      const allAgencies = await storage.getAgencies();

      res.json({
        lifetimeTonnageDiverted: parseFloat(tonnage.toFixed(2)),
        totalWeightLbs,
        totalHouseholdsHelped: uniqueHouseholds,
        totalItemsProcessed: totalItems,
        bedsDelivered: fulfilledReferrals.reduce((s, r) =>
          s + r.mattressTwin + r.mattressFull + r.mattressQueen + r.mattressKing, 0),
        totalReferrals: fulfilledReferrals.length,
        totalPickups: completedPickups.length,
        totalIntakes: intakes.length,
        totalAgencies: allAgencies.length,
      });
    } catch (error) {
      console.error("Error fetching impact stats:", error);
      res.status(500).json({ message: "Failed to fetch impact stats" });
    }
  });

  // ==========================================
  // PICKUP SCHEDULING (RECYCLING)
  // ==========================================
  app.get(api.pickup.getSlots.path, async (req, res) => {
    try {
      const serviceType = (req.query.serviceType as string) || "pickup";
      const slots = generateAvailableSlots();
      const blocked = await storage.getBlockedSlots();

      // Fetch all bookings once — used to enforce per-slot capacity on both calendars
      const [allPickups, allReferrals] = await Promise.all([
        storage.getPickupRequests(),
        storage.getAgencyReferrals(),
      ]);

      const occupiedSlots = new Set<string>();

      if (serviceType === "pickup" || serviceType === "delivery") {
        // STAFF calendar: Recycling Pickup + BEDS Delivery share 1 slot per hour
        for (const p of allPickups) {
          if (p.serviceType === "pickup" && p.status !== "cancelled" && p.scheduledDate && p.scheduledTime) {
            occupiedSlots.add(`${p.scheduledDate}|${p.scheduledTime}`);
          }
        }
        for (const r of allReferrals) {
          if (r.fulfillmentType === "delivery" && r.status !== "cancelled" && r.scheduledDate && r.scheduledTime) {
            occupiedSlots.add(`${r.scheduledDate}|${r.scheduledTime}`);
          }
        }
      } else if (serviceType === "dropoff" || serviceType === "warehouse_pickup") {
        // CLIENT calendar: Recycling Drop-off + BEDS Donation Pickup share 1 slot per hour
        for (const p of allPickups) {
          if (p.serviceType === "dropoff" && p.status !== "cancelled" && p.scheduledDate && p.scheduledTime) {
            occupiedSlots.add(`${p.scheduledDate}|${p.scheduledTime}`);
          }
        }
        for (const r of allReferrals) {
          if (r.fulfillmentType === "warehouse_pickup" && r.status !== "cancelled" && r.scheduledDate && r.scheduledTime) {
            occupiedSlots.add(`${r.scheduledDate}|${r.scheduledTime}`);
          }
        }
      }

      const filteredSlots = slots.map(daySlot => ({
        ...daySlot,
        slots: daySlot.slots.filter(time =>
          !isSlotBlocked(daySlot.date, time, blocked) &&
          !occupiedSlots.has(`${daySlot.date}|${time}`)
        ),
      })).filter(daySlot => daySlot.slots.length > 0);

      res.json(filteredSlots);
    } catch (error) {
      console.error("Error generating slots:", error);
      res.status(500).json({ message: "Failed to get available slots" });
    }
  });

  app.post(api.pickup.submit.path, formLimiter, async (req, res) => {
    try {
      const input = api.pickup.submit.input.parse(req.body);

      const geoCheck = await isAddressInServiceArea(input.address1, input.city, input.state, input.zip);
      if (!geoCheck.inRange) {
        return res.status(422).json({ message: geoCheck.error ?? OUT_OF_SERVICE_AREA_MESSAGE, field: "address1" });
      }

      const confirmationNumber = generateConfirmationNumber("KRN");
      const request = await storage.createPickupRequest({ ...input, confirmationNumber });

      if (input.serviceType === "dropoff") {
        sendPickupConfirmationEmail(request).catch(err =>
          console.error(`Email sync failed for ${request.confirmationNumber}:`, err)
        );
        try {
          await createPickupCalendarEvent(request);
        } catch (err) {
          console.error(`Calendar sync failed for ${request.confirmationNumber}:`, err);
        }
        try {
          await createPickupTask(request);
        } catch (err) {
          console.error(`Task sync failed for ${request.confirmationNumber}:`, err);
        }
      } else if (input.serviceType === "pickup") {
        try {
          await createPickupCalendarEvent(request);
        } catch (err) {
          console.error(`Calendar sync failed for ${request.confirmationNumber}:`, err);
        }
        try {
          await createPickupTask(request);
        } catch (err) {
          console.error(`Task sync failed for ${request.confirmationNumber}:`, err);
        }
      }

      res.status(201).json(request);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join(".") });
      }
      console.error("Error creating pickup request:", err);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.pickup.list.path, isAuthenticated, async (req, res) => {
    try {
      const requests = await storage.getPickupRequests();
      res.json(requests);
    } catch (error) {
      console.error("Error fetching pickup requests:", error);
      res.status(500).json({ message: "Failed to fetch pickup requests" });
    }
  });

  app.patch("/api/pickup/:id/status", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { status } = api.pickup.updateStatus.input.parse(req.body);
      const updated = await storage.updatePickupStatus(id, status);
      if (!updated) return res.status(404).json({ message: "Pickup request not found" });
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join(".") });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/pickup/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const pickupRequest = await storage.getPickupRequestById(id);
      if (!pickupRequest) return res.status(404).json({ message: "Pickup request not found" });
      res.json(pickupRequest);
    } catch (error) {
      console.error("Error fetching pickup request:", error);
      res.status(500).json({ message: "Failed to fetch pickup request" });
    }
  });

  // ==========================================
  // STRIPE (shared by pickup + referral)
  // ==========================================
  app.get("/api/stripe/publishable-key", async (req, res) => {
    try {
      const publishableKey = await getStripePublishableKey();
      res.json({ publishableKey });
    } catch (error) {
      console.error("Error getting publishable key:", error);
      res.status(500).json({ message: "Failed to get Stripe publishable key" });
    }
  });

  app.post("/api/pickup/:id/create-payment-intent", paymentLimiter, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const pickupRequest = await storage.getPickupRequestById(id);
      if (!pickupRequest) return res.status(404).json({ message: "Pickup request not found" });
      if (pickupRequest.paymentStatus === "paid") return res.status(400).json({ message: "Payment already completed" });

      if (pickupRequest.stripePaymentIntentId) {
        const stripe = await getUncachableStripeClient();
        const existingIntent = await stripe.paymentIntents.retrieve(pickupRequest.stripePaymentIntentId);
        if (existingIntent.status === "succeeded") {
          await storage.updatePickupPaymentStatus(id, "paid", existingIntent.id);
          return res.status(400).json({ message: "Payment already completed" });
        }
        if (existingIntent.status !== "canceled") {
          return res.json({ clientSecret: existingIntent.client_secret });
        }
      }

      const stripe = await getUncachableStripeClient();
      const paymentIntent = await stripe.paymentIntents.create({
        amount: pickupRequest.amount * 100,
        currency: "usd",
        description: "Mattress Recycling Pickup – Kernovate",
        metadata: {
          pickup_request_id: id.toString(),
          customer_email: pickupRequest.email,
          confirmation_number: pickupRequest.confirmationNumber,
        },
      });
      await storage.updatePickupStripePaymentIntentId(id, paymentIntent.id);
      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error) {
      console.error("Error creating payment intent:", error);
      res.status(500).json({ message: "Failed to create payment intent" });
    }
  });

  app.post("/api/pickup/:id/verify-payment", paymentLimiter, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const pickupRequest = await storage.getPickupRequestById(id);
      if (!pickupRequest) return res.status(404).json({ message: "Pickup request not found" });
      if (pickupRequest.paymentStatus === "waived") return res.json({ verified: true, pickupRequest });

      if (pickupRequest.paymentStatus === "paid") {
        const confirmationNumber = pickupRequest.confirmationNumber;
        try {
          await createPickupCalendarEvent(pickupRequest);
        } catch (err) {
          console.error(`Calendar sync failed for ${confirmationNumber}:`, err);
        }
        try {
          await createPickupTask(pickupRequest);
        } catch (err) {
          console.error(`Task sync failed for ${confirmationNumber}:`, err);
        }
        return res.json({ verified: true, pickupRequest });
      }

      if (!pickupRequest.stripePaymentIntentId) return res.json({ verified: false, message: "No payment intent found" });

      const stripe = await getUncachableStripeClient();
      const paymentIntent = await stripe.paymentIntents.retrieve(pickupRequest.stripePaymentIntentId);

      if (paymentIntent.status === "succeeded") {
        const updated = await storage.updatePickupPaymentStatus(id, "paid", paymentIntent.id);
        if (updated) {
          const confirmationNumber = updated.confirmationNumber;
          sendPickupConfirmationEmail(updated).catch(err =>
            console.error(`Email sync failed for ${confirmationNumber}:`, err)
          );
          try {
            await createPickupCalendarEvent(updated);
          } catch (err) {
            console.error(`Calendar sync failed for ${confirmationNumber}:`, err);
          }
          try {
            await createPickupTask(updated);
          } catch (err) {
            console.error(`Task sync failed for ${confirmationNumber}:`, err);
          }
        }
        return res.json({ verified: true, pickupRequest: updated });
      }
      return res.json({ verified: false, message: "Payment not completed" });
    } catch (error) {
      console.error("Error verifying payment:", error);
      res.status(500).json({ message: "Failed to verify payment" });
    }
  });

  // ==========================================
  // AGENCY ENDPOINTS
  // ==========================================
  app.get(api.agency.lookup.path, async (req, res) => {
    try {
      const email = (req.query.email as string || "").trim().toLowerCase();
      if (!email) return res.status(400).json({ message: "Email is required" });
      const agency = await storage.getAgencyByEmail(email);
      if (!agency) return res.json({ found: false });
      res.json({ found: true, agency });
    } catch (error) {
      console.error("Error looking up agency:", error);
      res.status(500).json({ message: "Failed to look up agency" });
    }
  });

  app.get(api.agency.list.path, isAuthenticated, async (req, res) => {
    try {
      const agencyList = await storage.getAgencies();
      res.json(agencyList);
    } catch (error) {
      console.error("Error fetching agencies:", error);
      res.status(500).json({ message: "Failed to fetch agencies" });
    }
  });

  app.post(api.agency.create.path, isAuthenticated, async (req, res) => {
    try {
      const input = insertAgencySchema.parse(req.body);
      const agency = await storage.createAgency({ ...input, email: input.email.toLowerCase() });
      res.status(201).json(agency);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join(".") });
      }
      console.error("Error creating agency:", err);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // ==========================================
  // AGENCY REFERRAL ENDPOINTS
  // ==========================================
  app.post(api.referral.submit.path, formLimiter, async (req, res) => {
    try {
      const input = api.referral.submit.input.parse(req.body);
      const confirmationNumber = generateConfirmationNumber("REF");

      let paymentStatus = "pending";
      if (input.fundingSource === "agency_invoice") {
        paymentStatus = "pending_invoice";
      } else if (input.fundingSource === "hardship_waiver") {
        paymentStatus = "waiver_pending_review";
      }

      let stripeInvoiceIdForReferral: string | undefined;
      let portalAccessToken: string | undefined;
      let _newReferralInvoiceData: { hostedInvoiceUrl: string | null; amountCents: number; billingEmail: string } | undefined;
      if (input.fundingSource === "agency_invoice") {
        // billingContactEmail is required for agency_invoice — enforce server-side
        if (!input.billingContactEmail || !input.billingContactEmail.trim()) {
          return res.status(400).json({ message: "Billing contact email is required for agency invoices", field: "billingContactEmail" });
        }

        const { randomBytes } = await import("crypto");
        portalAccessToken = randomBytes(32).toString("hex");

        try {
          const billingEmail = input.billingContactEmail;
          const stripe = await getUncachableStripeClient();

          const existingCustomers = await stripe.customers.list({ email: billingEmail, limit: 1 });
          let customer;
          if (existingCustomers.data.length > 0) {
            customer = existingCustomers.data[0];
          } else {
            customer = await stripe.customers.create({
              email: billingEmail,
              name: input.agencyName,
              metadata: { agencyEmail: input.agencyEmail },
            });
          }

          const invoice = await stripe.invoices.create({
            customer: customer.id,
            collection_method: "send_invoice",
            days_until_due: 30,
            metadata: {
              agencyEmail: input.agencyEmail,
              caseManagerName: input.caseManagerName ?? "",
              fulfillmentType: input.fulfillmentType ?? "",
            },
          });

          await stripe.invoiceItems.create({
            customer: customer.id,
            invoice: invoice.id,
            description: "BEDS Referral — Delivery Fee",
            amount: 4000,
            currency: "usd",
          });

          const finalizedInvoice = await stripe.invoices.finalizeInvoice(invoice.id);
          stripeInvoiceIdForReferral = finalizedInvoice.id;
          // Capture invoice data so we can send the branded email after the referral is saved
          _newReferralInvoiceData = {
            hostedInvoiceUrl: finalizedInvoice.hosted_invoice_url ?? null,
            amountCents: finalizedInvoice.amount_due ?? 4000,
            billingEmail,
          };
        } catch (stripeErr) {
          // Stripe invoice creation failed (misconfigured key or API error).
          // Referral is still saved — admin must manually issue the invoice.
          console.error("[agency_invoice] Stripe invoice creation failed — referral will be saved without invoice ID:", stripeErr);
        }
      }

      const referral = await storage.createAgencyReferral({
        ...input,
        confirmationNumber,
        paymentStatus,
        ...(portalAccessToken ? { portalAccessToken } : {}),
        ...(stripeInvoiceIdForReferral ? { stripeInvoiceId: stripeInvoiceIdForReferral, invoiceStatus: "pending" } : {}),
      });

      // Auto-save the agency so future look-ups auto-fill their details
      storage.upsertAgencyFromReferral(
        input.agencyName,
        input.agencyEmail,
        input.agencyPhone,
        input.caseManagerName || "",
        input.agencyAddress || undefined,
      ).catch(err => console.error("Failed to upsert agency from referral:", err));

      if (input.fundingSource === "agency_invoice" || input.fundingSource === "hardship_waiver" || input.fulfillmentType === "warehouse_pickup") {
        createReferralCalendarEvent(referral).catch(err =>
          console.error("Failed to create referral calendar event:", err)
        );
        createReferralTask(referral).catch(err =>
          console.error("Failed to create referral prep task:", err)
        );
        sendReferralConfirmationEmail(referral).then(() => {
          storage.updateReferralConfirmationSent(referral.id).catch(err =>
            console.error("Failed to stamp confirmationSentAt:", err)
          );
        }).catch(err => {
          if (err?.message === 'Gmail not connected') {
            console.error(`[ACTION REQUIRED] Gmail not connected — confirmation email not sent for ${referral.confirmationNumber}. Reconnect the Google Mail integration in Replit Integrations settings.`);
          } else {
            console.error("Failed to send referral confirmation email:", err);
          }
        });
      }

      // Send branded invoice email immediately after referral creation for agency_invoice funding
      if (_newReferralInvoiceData) {
        const _invData = _newReferralInvoiceData;
        const _invReferral = referral;
        (async () => {
          try {
            const _invLogoPath = path.join(process.cwd(), "client", "public", "logo.png");
            const _invNumber = `BEDS-${String(_invReferral.id).padStart(4, "0")}`;
            const _invFmt = (dateStr: string | null | undefined, fallbackNow = true): string => {
              if (dateStr) {
                const d = new Date(dateStr.includes("T") ? dateStr : dateStr + "T00:00:00");
                return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
              }
              return fallbackNow ? new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : "";
            };
            const _invDueDate = new Date();
            _invDueDate.setDate(_invDueDate.getDate() + 30);
            const _invDueDateDisplay = _invDueDate.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
            const _invTotalCents = _invData.amountCents;
            const _invPayUrl = _invData.hostedInvoiceUrl;
            const _invServiceDateDisplay = _invFmt(_invReferral.scheduledDate, false);

            const _invDonatedItems: Array<[string, number]> = [
              ["Twin Mattress", _invReferral.mattressTwin ?? 0],
              ["Full Mattress", _invReferral.mattressFull ?? 0],
              ["Queen Mattress", _invReferral.mattressQueen ?? 0],
              ["King Mattress", _invReferral.mattressKing ?? 0],
              ["Twin Box Spring", _invReferral.boxspringTwin ?? 0],
              ["Full Box Spring", _invReferral.boxspringFull ?? 0],
              ["Queen Box Spring", _invReferral.boxspringQueen ?? 0],
              ["King Box Spring", _invReferral.boxspringKing ?? 0],
            ].filter(([, qty]) => qty > 0) as Array<[string, number]>;

            const _invPdfBuffer = await new Promise<Buffer>((resolve, reject) => {
              const _doc = new PDFDocument({ margin: 50, size: "letter" });
              const _chunks: Buffer[] = [];
              _doc.on("data", (c: Buffer) => _chunks.push(c));
              _doc.on("end", () => resolve(Buffer.concat(_chunks)));
              _doc.on("error", reject);
              const ML = 50, MR = 545, CW = 495, RCX = 340, RCW = MR - RCX;
              const hTop = 50;
              if (fs.existsSync(_invLogoPath)) _doc.image(_invLogoPath, ML, hTop, { width: 130 });
              _doc.fontSize(24).font("Helvetica-Bold").fillColor("#1B2A4A").text("INVOICE", RCX, hTop, { width: RCW, align: "right" });
              _doc.fontSize(9.5).font("Helvetica").fillColor("#333333");
              const metaY = hTop + 32;
              _doc.text(`Invoice #: ${_invNumber}`, RCX, metaY, { width: RCW, align: "right" });
              _doc.text(`Invoice Date: ${_invFmt(null)}`, RCX, _doc.y, { width: RCW, align: "right" });
              if (_invServiceDateDisplay) _doc.text(`Service Date: ${_invServiceDateDisplay}`, RCX, _doc.y, { width: RCW, align: "right" });
              _doc.text(`Due Date: ${_invDueDateDisplay}`, RCX, _doc.y, { width: RCW, align: "right" });
              _doc.text(`Ref: ${_invReferral.confirmationNumber}`, RCX, _doc.y, { width: RCW, align: "right" });
              _doc.y = hTop + 95;
              _doc.fontSize(13).font("Helvetica-Bold").fillColor("#1B2A4A").text("Kernovate Inc.", ML, _doc.y);
              _doc.fontSize(9.5).font("Helvetica").fillColor("#444444")
                .text("Mattress Recycling & BEDS Program", ML, _doc.y)
                .text("107 Caroline St, Bloomington, IL 61701", ML, _doc.y)
                .text("309-846-1070  |  daniel.kern@kernovate.com", ML, _doc.y)
                .text("EIN: 41-2681068", ML, _doc.y);
              const divY1 = _doc.y + 10;
              _doc.moveTo(ML, divY1).lineTo(MR, divY1).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
              _doc.lineWidth(1).strokeColor("black");
              const billToX = ML, refColX = 310, twoColTop = divY1 + 14;
              _doc.fontSize(8.5).font("Helvetica-Bold").fillColor("#888888").text("BILL TO", billToX, twoColTop).text("DELIVERY", refColX, twoColTop);
              const bodyY = twoColTop + 13;
              _doc.fontSize(9.5).font("Helvetica").fillColor("#1A1A1A");
              _doc.text(_invReferral.agencyName, billToX, bodyY, { width: 240 });
              if (_invReferral.caseManagerName) _doc.text(`Attn: ${_invReferral.caseManagerName}`, billToX, _doc.y, { width: 240 });
              _doc.text(_invData.billingEmail, billToX, _doc.y);
              const billToBottom = _doc.y;
              let rY = bodyY;
              _doc.text(_invReferral.clientName, refColX, rY, { width: 230 }); rY = _doc.y;
              _doc.text(_invReferral.address1, refColX, rY, { width: 230 }); rY = _doc.y;
              if (_invReferral.address2) { _doc.text(_invReferral.address2, refColX, rY, { width: 230 }); rY = _doc.y; }
              _doc.text(`${_invReferral.city}, ${_invReferral.state} ${_invReferral.zip}`, refColX, rY, { width: 230 });
              const refBottom = _doc.y;
              const divY2 = Math.max(billToBottom, refBottom) + 14;
              _doc.moveTo(ML, divY2).lineTo(MR, divY2).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
              _doc.lineWidth(1).strokeColor("black");
              const tblTop = divY2 + 12;
              const cDesc = ML, cQty = 320, cUnit = 400, cAmt = 470;
              const cQtyW = cUnit - cQty, cUnitW = cAmt - cUnit, cAmtW = MR - cAmt;
              _doc.fontSize(8.5).font("Helvetica-Bold").fillColor("#888888");
              _doc.text("DESCRIPTION", cDesc, tblTop, { width: cQty - cDesc - 4 });
              _doc.text("QTY", cQty, tblTop, { width: cQtyW, align: "right" });
              _doc.text("UNIT PRICE", cUnit, tblTop, { width: cUnitW, align: "right" });
              _doc.text("AMOUNT", cAmt, tblTop, { width: cAmtW, align: "right" });
              const tblHeaderBottom = tblTop + 11;
              _doc.moveTo(ML, tblHeaderBottom).lineTo(MR, tblHeaderBottom).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
              _doc.lineWidth(1).strokeColor("black");
              let currentRowY = tblHeaderBottom + 10;
              _doc.fontSize(10).font("Helvetica-Bold").fillColor("#1A1A1A");
              _doc.text("BEDS Program Delivery Fee", cDesc, currentRowY, { width: cQty - cDesc - 10 });
              _doc.fontSize(9).font("Helvetica").fillColor("#555555");
              _doc.text("Delivery of donated beds to client household", cDesc, _doc.y + 2, { width: cQty - cDesc - 10 });
              const deliveryRowBottom = _doc.y;
              _doc.fontSize(10).font("Helvetica").fillColor("#1A1A1A");
              _doc.text("1", cQty, currentRowY, { width: cQtyW, align: "right" });
              _doc.text(`$${(_invTotalCents / 100).toFixed(2)}`, cUnit, currentRowY, { width: cUnitW, align: "right" });
              _doc.text(`$${(_invTotalCents / 100).toFixed(2)}`, cAmt, currentRowY, { width: cAmtW, align: "right" });
              currentRowY = Math.max(deliveryRowBottom, _doc.y) + 8;
              if (_invDonatedItems.length > 0) {
                const donatedDesc = _invDonatedItems.map(([label, qty]) => `${qty}× ${label}`).join(", ");
                _doc.fontSize(10).font("Helvetica-Bold").fillColor("#1A1A1A");
                _doc.text("Items Delivered (Donated)", cDesc, currentRowY, { width: cQty - cDesc - 10 });
                _doc.fontSize(9).font("Helvetica").fillColor("#555555");
                _doc.text(donatedDesc, cDesc, _doc.y + 2, { width: cQty - cDesc - 10 });
                const donatedRowBottom = _doc.y;
                _doc.fontSize(10).font("Helvetica").fillColor("#888888");
                _doc.text("—", cQty, currentRowY, { width: cQtyW, align: "right" });
                _doc.text("No charge", cUnit, currentRowY, { width: cUnitW, align: "right" });
                _doc.text("$0.00", cAmt, currentRowY, { width: cAmtW, align: "right" });
                currentRowY = Math.max(donatedRowBottom, _doc.y) + 8;
              }
              const totalsY = currentRowY + 4;
              _doc.moveTo(ML, totalsY).lineTo(MR, totalsY).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
              _doc.lineWidth(1).strokeColor("black");
              const totLabelX = 380;
              let tY = totalsY + 10;
              _doc.moveTo(ML, tY + 20).lineTo(MR, tY + 20).lineWidth(1).strokeColor("#333333").stroke();
              tY += 28;
              _doc.fontSize(12).font("Helvetica-Bold").fillColor("#1B2A4A");
              _doc.text("TOTAL DUE:", totLabelX, tY, { width: cAmt - totLabelX - 6, align: "right" });
              _doc.text(`$${(_invTotalCents / 100).toFixed(2)}`, cAmt, tY, { width: cAmtW, align: "right" });
              const pmtDivY = _doc.y + 22;
              _doc.moveTo(ML, pmtDivY).lineTo(MR, pmtDivY).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
              _doc.lineWidth(1).strokeColor("black");
              _doc.fontSize(8.5).font("Helvetica-Bold").fillColor("#888888").text("PAYMENT INSTRUCTIONS", ML, pmtDivY + 12);
              const pmtBodyY = _doc.y + 4;
              _doc.fontSize(9.5).font("Helvetica").fillColor("#1A1A1A")
                .text("Payment may be made by ACH transfer or check payable to Kernovate Inc.", ML, pmtBodyY, { width: CW })
                .text(`ACH: PNC Bank  |  Routing: ${ACH_ROUTING}  |  Account: ${ACH_ACCOUNT}`, ML, _doc.y)
                .text("107 Caroline St, Bloomington, IL 61701", ML, _doc.y)
                .text(`Net 30 — payment due ${_invDueDateDisplay}`, ML, _doc.y);
              if (_invPayUrl) {
                _doc.moveDown(0.4);
                _doc.fontSize(9.5).font("Helvetica-Bold").fillColor("#1A1A1A").text("Pay online: ", ML, _doc.y, { continued: true });
                _doc.font("Helvetica").fillColor("#1a5ca8").text(_invPayUrl, { link: _invPayUrl, underline: true, width: CW });
                _doc.fillColor("#1A1A1A");
              }
              const footerDivY = _doc.y + 18;
              _doc.moveTo(ML, footerDivY).lineTo(MR, footerDivY).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
              _doc.lineWidth(1).strokeColor("black");
              const footY = footerDivY + 12, footColW = 220;
              _doc.fontSize(8.5).font("Helvetica-Bold").fillColor("#888888");
              _doc.text("REMIT PAYMENT TO", ML, footY);
              _doc.text("QUESTIONS?", ML + footColW + 20, footY);
              const footBodyY = footY + 13;
              _doc.fontSize(9.5).font("Helvetica").fillColor("#1A1A1A");
              _doc.text("Kernovate Inc.", ML, footBodyY);
              _doc.text("107 Caroline St, Bloomington, IL 61701", ML, _doc.y, { width: footColW });
              _doc.text(`ACH: PNC Bank  |  Routing: ${ACH_ROUTING}`, ML, _doc.y, { width: footColW });
              _doc.text(`Account: ${ACH_ACCOUNT}`, ML, _doc.y, { width: footColW });
              _doc.text("daniel.kern@kernovate.com", ML + footColW + 20, footBodyY);
              _doc.text("309-846-1070", ML + footColW + 20, _doc.y);
              const legalY = _doc.y + 18;
              _doc.moveTo(ML, legalY).lineTo(MR, legalY).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
              _doc.fontSize(8).font("Helvetica").fillColor("#777777").text("Kernovate Inc. is a 501(c)(3) nonprofit organization. EIN: 41-2681068  |  Mattress Recycling & BEDS Program  |  Bloomington, IL", ML, legalY + 8, { width: CW, align: "center" });
              _doc.end();
            });

            const _invLineRows = `<tr><td style="padding: 10px 16px; font-size: 14px; color: #333333; border-bottom: 1px solid #eeeeee;">BEDS Program Delivery Fee</td><td style="padding: 10px 16px; font-size: 14px; color: #333333; text-align: right; border-bottom: 1px solid #eeeeee;">1</td><td style="padding: 10px 16px; font-size: 14px; color: #333333; text-align: right; border-bottom: 1px solid #eeeeee;">$${(_invTotalCents / 100).toFixed(2)}</td></tr>`;
            await sendBrandedInvoiceEmail({
              to: _invData.billingEmail,
              recipientName: _invReferral.caseManagerName || _invReferral.agencyName,
              invoiceNumber: _invNumber,
              totalDisplay: `$${(_invTotalCents / 100).toFixed(2)}`,
              dueDateDisplay: _invDueDateDisplay,
              payLink: _invPayUrl,
              lineRows: _invLineRows,
              pdfBuffer: _invPdfBuffer,
              pdfFilename: `${_invNumber}.pdf`,
              subject: `Invoice ${_invNumber} from Kernovate`,
            });
            console.log(`[agency_invoice] Branded invoice email sent for referral ${_invReferral.confirmationNumber} to ${_invData.billingEmail}`);
          } catch (emailErr) {
            console.error(`[agency_invoice] Failed to send branded invoice email for ${_invReferral.confirmationNumber}:`, emailErr);
          }
        })();
      }

      // Strip portalAccessToken from API response — stored server-side in DB only
      const { portalAccessToken: _omit, ...safeReferral } = referral as typeof referral & { portalAccessToken?: string };
      res.status(201).json(safeReferral);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join(".") });
      }
      console.error("Error creating referral:", err);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.referral.list.path, isAuthenticated, async (req, res) => {
    try {
      const referrals = await storage.getAgencyReferrals();
      res.json(referrals);
    } catch (error) {
      console.error("Error fetching referrals:", error);
      res.status(500).json({ message: "Failed to fetch referrals" });
    }
  });

  app.get("/api/referral/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const referral = await storage.getAgencyReferralById(id);
      if (!referral) return res.status(404).json({ message: "Referral not found" });
      res.json(referral);
    } catch (error) {
      console.error("Error fetching referral:", error);
      res.status(500).json({ message: "Failed to fetch referral" });
    }
  });

  app.patch("/api/referral/:id/status", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { status } = api.referral.updateStatus.input.parse(req.body);
      const updated = await storage.updateReferralStatus(id, status);
      if (!updated) return res.status(404).json({ message: "Referral not found" });
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join(".") });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Referral payment
  app.post("/api/referral/:id/create-payment-intent", paymentLimiter, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const referral = await storage.getAgencyReferralById(id);
      if (!referral) return res.status(404).json({ message: "Referral not found" });
      if (referral.paymentStatus === "paid") return res.status(400).json({ message: "Payment already completed" });

      if (referral.stripePaymentIntentId) {
        const stripe = await getUncachableStripeClient();
        const existingIntent = await stripe.paymentIntents.retrieve(referral.stripePaymentIntentId);
        if (existingIntent.status === "succeeded") {
          await storage.updateReferralPaymentStatus(id, "paid", existingIntent.id);
          return res.status(400).json({ message: "Payment already completed" });
        }
        if (existingIntent.status !== "canceled") {
          return res.json({ clientSecret: existingIntent.client_secret });
        }
      }

      const stripe = await getUncachableStripeClient();
      const paymentIntent = await stripe.paymentIntents.create({
        amount: referral.amount * 100,
        currency: "usd",
        description: "Agency Referral Delivery – Kernovate",
        metadata: {
          referral_id: id.toString(),
          agency_email: referral.agencyEmail,
          confirmation_number: referral.confirmationNumber,
        },
      });
      await storage.updateReferralStripePaymentIntentId(id, paymentIntent.id);
      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error) {
      console.error("Error creating referral payment intent:", error);
      res.status(500).json({ message: "Failed to create payment intent" });
    }
  });

  app.post("/api/referral/:id/verify-payment", paymentLimiter, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const referral = await storage.getAgencyReferralById(id);
      if (!referral) return res.status(404).json({ message: "Referral not found" });

      // Never expose the portalAccessToken in client-facing responses
      const sanitize = (r: typeof referral) => {
        const { portalAccessToken: _omit, ...safe } = r;
        return safe;
      };

      if (referral.paymentStatus === "paid") return res.json({ verified: true, referral: sanitize(referral) });
      if (referral.paymentStatus === "pending_invoice" || referral.paymentStatus === "waiver_pending_review") {
        return res.json({ verified: true, referral: sanitize(referral) });
      }
      if (referral.fulfillmentType === "warehouse_pickup") {
        return res.json({ verified: true, referral: sanitize(referral) });
      }
      if (!referral.stripePaymentIntentId) return res.json({ verified: false, message: "No payment intent found" });

      const stripe = await getUncachableStripeClient();
      const paymentIntent = await stripe.paymentIntents.retrieve(referral.stripePaymentIntentId);

      if (paymentIntent.status === "succeeded") {
        const updated = await storage.updateReferralPaymentStatus(id, "paid", paymentIntent.id);

        if (updated) {
          createReferralCalendarEvent(updated).catch(err =>
            console.error("Failed to create referral calendar event:", err)
          );
          createReferralTask(updated).catch(err =>
            console.error("Failed to create referral prep task:", err)
          );
          sendReferralConfirmationEmail(updated).then(() => {
            storage.updateReferralConfirmationSent(updated.id).catch(err =>
              console.error("Failed to stamp confirmationSentAt:", err)
            );
          }).catch(err => {
            if (err?.message === 'Gmail not connected') {
              console.error(`[ACTION REQUIRED] Gmail not connected — confirmation email not sent for ${updated.confirmationNumber}. Reconnect the Google Mail integration in Replit Integrations settings.`);
            } else {
              console.error("Failed to send referral confirmation email:", err);
            }
          });
        }

        return res.json({ verified: true, referral: updated ? sanitize(updated) : null });
      }
      return res.json({ verified: false, message: "Payment not completed" });
    } catch (error) {
      console.error("Error verifying referral payment:", error);
      res.status(500).json({ message: "Failed to verify payment" });
    }
  });

  // ==========================================
  // INVOICE ENDPOINTS
  // ==========================================

  // GET /api/invoices — all referrals with a stripeInvoiceId
  app.get("/api/invoices", isAuthenticated, async (req, res) => {
    try {
      const referrals = await storage.getAgencyReferralsWithInvoice();
      res.json(referrals);
    } catch (error) {
      console.error("Error fetching invoices:", error);
      res.status(500).json({ message: "Failed to fetch invoices" });
    }
  });

  // GET /api/invoices/:invoiceId — Stripe invoice details + payment intent client secret
  app.get("/api/invoices/:invoiceId", async (req, res) => {
    try {
      const { invoiceId } = req.params;
      const stripe = await getUncachableStripeClient();
      const invoice = await stripe.invoices.retrieve(invoiceId, {
        expand: ["payment_intent"],
      }) as Awaited<ReturnType<typeof stripe.invoices.retrieve>> & {
        payment_intent?: { id: string; client_secret: string | null } | string | null;
      };

      const pi = invoice.payment_intent;
      let clientSecret: string | null = pi && typeof pi === "object" && "client_secret" in pi
        ? pi.client_secret
        : null;

      // For send_invoice flow the invoice's payment_intent may not have a usable client_secret.
      // Create a dedicated PaymentIntent with an idempotency key derived from the invoice ID
      // so that repeated page loads return the SAME intent (preventing duplicate charges).
      // The webhook handles payment_intent.succeeded → marks referral paid via metadata.
      if (!clientSecret && invoice.status !== "paid" && invoice.amount_due > 0) {
        const customerId = typeof invoice.customer === "string"
          ? invoice.customer
          : (invoice.customer as { id: string } | null)?.id ?? undefined;
        const intent = await stripe.paymentIntents.create(
          {
            amount: invoice.amount_due,
            currency: invoice.currency,
            customer: customerId,
            metadata: { stripeInvoiceId: invoice.id },
            automatic_payment_methods: { enabled: true },
            description: invoice.lines.data[0]?.description || "BEDS Referral — Delivery Fee",
          },
          { idempotencyKey: `pi-for-inv-${invoice.id}` }
        );
        clientSecret = intent.client_secret;
      }

      res.json({
        invoiceId: invoice.id,
        invoiceNumber: invoice.number ?? null,
        dueDate: invoice.due_date ?? null,
        amount: invoice.amount_due,
        currency: invoice.currency,
        status: invoice.status,
        description: invoice.lines.data[0]?.description || "BEDS Referral — Delivery Fee",
        lineItems: invoice.lines.data.map((item) => ({
          description: item.description || "Item",
          amount: item.amount,
          currency: item.currency,
        })),
        hostedInvoiceUrl: invoice.hosted_invoice_url ?? null,
        clientSecret,
      });
    } catch (error: any) {
      if (error?.statusCode === 404 || error?.code === 'resource_missing') {
        return res.status(404).json({ message: "Invoice not found" });
      }
      console.error("Error fetching invoice:", error);
      res.status(500).json({ message: "Failed to fetch invoice" });
    }
  });

  // POST /api/invoices/:invoiceId/remind — resend the invoice
  app.post("/api/invoices/:invoiceId/remind", isAuthenticated, async (req, res) => {
    try {
      const { invoiceId } = req.params;
      const stripe = await getUncachableStripeClient();
      await stripe.invoices.sendInvoice(invoiceId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error sending invoice reminder:", error);
      res.status(500).json({ message: "Failed to send invoice reminder" });
    }
  });

  // GET /api/billing-portal?referralId=N&token=T — create Stripe billing portal session
  // Requires both referralId AND portalAccessToken (256-bit server-generated secret stored in DB).
  // Only the agency that submitted the referral has the token (returned in creation response).
  // Token validation prevents IDOR — guessing/bruteforcing 256-bit tokens is computationally infeasible.
  app.get("/api/billing-portal", async (req, res) => {
    try {
      const referralId = parseInt(req.query.referralId as string || "0");
      const token = (req.query.token as string || "").trim();
      if (!referralId || !token) {
        return res.status(400).json({ message: "referralId and token are required" });
      }

      const referral = await storage.getAgencyReferralById(referralId);
      if (
        !referral ||
        !referral.stripeInvoiceId ||
        !referral.portalAccessToken ||
        referral.portalAccessToken !== token
      ) {
        return res.status(401).json({ message: "Invalid billing portal credentials" });
      }

      const billingEmail = referral.billingContactEmail!;
      const stripe = await getUncachableStripeClient();
      const customers = await stripe.customers.list({ email: billingEmail, limit: 1 });
      if (customers.data.length === 0) {
        return res.status(404).json({ message: "No Stripe billing account found for this referral" });
      }
      const customer = customers.data[0];
      const session = await stripe.billingPortal.sessions.create({
        customer: customer.id,
        return_url: `${req.headers.origin || "https://kernovate.com"}/referral-success`,
      });
      res.json({ url: session.url });
    } catch (error) {
      console.error("Error creating billing portal session:", error);
      res.status(500).json({ message: "Failed to create billing portal session" });
    }
  });

  // ==========================================
  // INVENTORY ENDPOINTS
  // ==========================================
  app.get(api.inventory.list.path, isAuthenticated, async (req, res) => {
    try {
      const items = await storage.getInventoryItems();
      res.json(items);
    } catch (error) {
      console.error("Error fetching inventory:", error);
      res.status(500).json({ message: "Failed to fetch inventory" });
    }
  });

  app.post(api.inventory.adjust.path, isAuthenticated, async (req, res) => {
    try {
      const { itemType, size, condition, delta } = z.object({
        itemType: z.string(),
        size: z.string(),
        condition: z.string(),
        delta: z.number(),
      }).parse(req.body);
      const item = await storage.adjustInventory(itemType, size, condition, delta);
      res.json(item);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      console.error("Error adjusting inventory:", err);
      res.status(500).json({ message: "Failed to adjust inventory" });
    }
  });

  // ==========================================
  // BLOCKED SLOTS ENDPOINTS
  // ==========================================
  app.get(api.slots.blocked.path, async (req, res) => {
    try {
      const slots = await storage.getBlockedSlots();
      res.json(slots);
    } catch (error) {
      console.error("Error fetching blocked slots:", error);
      res.status(500).json({ message: "Failed to fetch blocked slots" });
    }
  });

  app.post(api.slots.block.path, isAuthenticated, async (req, res) => {
    try {
      const input = insertBlockedSlotSchema.parse(req.body);
      const slot = await storage.createBlockedSlot(input);
      res.status(201).json(slot);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      console.error("Error blocking slot:", err);
      res.status(500).json({ message: "Failed to block slot" });
    }
  });

  app.post("/api/slots/block-day", isAuthenticated, async (req, res) => {
    try {
      const { date, reason } = z.object({
        date: z.string(),
        reason: z.string().optional(),
      }).parse(req.body);

      const [pickups, referrals] = await Promise.all([
        storage.getPickupRequests(),
        storage.getAgencyReferrals(),
      ]);

      const conflicts = [
        ...pickups.filter(p => p.scheduledDate === date && p.status === "upcoming").map(p => ({
          id: `pickup-${p.id}`,
          type: p.serviceType === "dropoff" ? "dropoff" : "recycling",
          title: p.serviceType === "dropoff" ? `DROP-OFF: ${p.fullName}` : `Pickup: ${p.fullName}`,
          confirmationNumber: p.confirmationNumber,
          time: p.scheduledTime,
        })),
        ...referrals.filter(r => r.scheduledDate === date && r.status === "upcoming").map(r => ({
          id: `referral-${r.id}`,
          type: r.fulfillmentType === "warehouse_pickup" ? "agency_pickup" : "delivery",
          title: r.fulfillmentType === "warehouse_pickup" ? `AGENCY PICKUP: ${r.agencyName}` : `Delivery: ${r.clientName} (${r.agencyName})`,
          confirmationNumber: r.confirmationNumber,
          time: r.scheduledTime,
        })),
      ];

      const slot = await storage.createBlockedSlot({
        date,
        time: "all",
        reason: reason || "Full day blocked",
        isFullDay: true,
        isRecurring: false,
        recurringDay: null,
        endDate: null,
      });
      res.status(201).json({ slot, conflicts });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      console.error("Error blocking day:", err);
      res.status(500).json({ message: "Failed to block day" });
    }
  });

  app.post("/api/slots/block-recurring", isAuthenticated, async (req, res) => {
    try {
      const { dayOfWeek, reason, startDate, endDate } = z.object({
        dayOfWeek: z.number().min(0).max(6),
        reason: z.string().optional(),
        startDate: z.string(),
        endDate: z.string().optional(),
      }).parse(req.body);
      const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
      const slot = await storage.createBlockedSlot({
        date: startDate,
        time: "all",
        reason: reason || `Recurring block: ${dayNames[dayOfWeek]}`,
        isFullDay: true,
        isRecurring: true,
        recurringDay: dayOfWeek,
        endDate: endDate || null,
      });
      res.status(201).json(slot);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      console.error("Error creating recurring block:", err);
      res.status(500).json({ message: "Failed to create recurring block" });
    }
  });

  app.delete("/api/slots/block/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteBlockedSlot(id);
      if (!deleted) return res.status(404).json({ message: "Blocked slot not found" });
      res.json({ success: true });
    } catch (error) {
      console.error("Error unblocking slot:", error);
      res.status(500).json({ message: "Failed to unblock slot" });
    }
  });

  // ==========================================
  // WAREHOUSE SOURCES ENDPOINTS
  // ==========================================

  // GET /api/warehouse/sources — active sources (for intake form)
  app.get("/api/warehouse/sources", isAuthenticated, async (req, res) => {
    try {
      const sources = await storage.getWarehouseSources();
      res.json(sources);
    } catch (error) {
      console.error("Error fetching warehouse sources:", error);
      res.status(500).json({ message: "Failed to fetch warehouse sources" });
    }
  });

  // GET /api/admin/warehouse/sources — all sources (for admin manage sources)
  app.get("/api/admin/warehouse/sources", isAuthenticated, async (req, res) => {
    try {
      const sources = await storage.getAllWarehouseSources();
      res.json(sources);
    } catch (error) {
      console.error("Error fetching all warehouse sources:", error);
      res.status(500).json({ message: "Failed to fetch warehouse sources" });
    }
  });

  // POST /api/admin/warehouse/sources — create new source
  app.post("/api/admin/warehouse/sources", isAuthenticated, async (req, res) => {
    try {
      const input = z.object({
        label: z.string().min(1),
        name: z.string().min(1),
        active: z.boolean().default(true),
        billable: z.boolean().default(false),
        billingRate: z.number().int().min(0).default(0),
      }).parse(req.body);
      const source = await storage.createWarehouseSource(input);
      res.status(201).json(source);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      console.error("Error creating warehouse source:", err, {
        code: (err as any)?.code,
        detail: (err as any)?.detail,
        constraint: (err as any)?.constraint,
      });
      res.status(500).json({ message: "Failed to create warehouse source" });
    }
  });

  // PATCH /api/admin/warehouse/sources/:id — update source
  app.patch("/api/admin/warehouse/sources/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const input = z.object({
        label: z.string().min(1).optional(),
        name: z.string().min(1).optional(),
        active: z.boolean().optional(),
        billable: z.boolean().optional(),
        billingRate: z.number().int().min(0).optional(),
      }).parse(req.body);
      const updated = await storage.updateWarehouseSource(id, input);
      if (!updated) return res.status(404).json({ message: "Source not found" });
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      console.error("Error updating warehouse source:", err);
      res.status(500).json({ message: "Failed to update warehouse source" });
    }
  });

  // DELETE /api/admin/warehouse/sources/:id — delete source
  app.delete("/api/admin/warehouse/sources/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteWarehouseSource(id);
      if (!deleted) return res.status(404).json({ message: "Source not found" });
      res.json({ success: true });
    } catch (err) {
      console.error("Error deleting warehouse source:", err);
      res.status(500).json({ message: "Failed to delete warehouse source" });
    }
  });

  // ==========================================
  // WAREHOUSE INTAKE ENDPOINTS
  // ==========================================
  app.post(api.warehouseIntake.submit.path, isAuthenticated, async (req, res) => {
    try {
      const input = api.warehouseIntake.submit.input.parse(req.body);

      // Validate source against database (active sources) or allow "other"
      let sourceRecord: { name: string; billable: boolean } | undefined;
      if (input.source !== "other") {
        const activeSources = await storage.getWarehouseSources();
        const validSlugs = activeSources.map(s => s.name);
        if (!validSlugs.includes(input.source)) {
          return res.status(400).json({ message: "Invalid source value" });
        }
        sourceRecord = activeSources.find(s => s.name === input.source);
      }

      // Require BOL # for billable sources
      if (sourceRecord?.billable && !input.bolNumber?.trim()) {
        return res.status(400).json({ message: "BOL # is required for billable sources", field: "bolNumber" });
      }

      const countFields = [
        input.mattressTwin, input.mattressFull, input.mattressQueen, input.mattressKing,
        input.boxspringTwin, input.boxspringFull, input.boxspringQueen, input.boxspringKing,
        input.appliance, input.grill, input.custom, input.plasticBags,
      ];
      for (const c of countFields) {
        if (c !== undefined && c !== null && c < 0) {
          return res.status(400).json({ message: "Item counts cannot be negative" });
        }
      }
      const totalItems = countFields.reduce((s, c) => s + (c || 0), 0);
      if (totalItems === 0) {
        return res.status(400).json({ message: "At least one item is required" });
      }

      if (input.totalWeight !== undefined && input.totalWeight !== null && input.totalWeight < 0) {
        return res.status(400).json({ message: "Weight cannot be negative" });
      }

      const intakeNumber = generateConfirmationNumber("WH");

      const intake = await storage.createWarehouseIntake({
        ...input,
        intakeNumber,
        status: "completed",
      });

      const sizes = ["twin", "full", "queen", "king"] as const;
      const itemUpdates: Promise<any>[] = [];

      for (const size of sizes) {
        const mattressKey = `mattress${size.charAt(0).toUpperCase() + size.slice(1)}` as keyof typeof input;
        const boxspringKey = `boxspring${size.charAt(0).toUpperCase() + size.slice(1)}` as keyof typeof input;
        const mattressCount = (input[mattressKey] as number) || 0;
        const boxspringCount = (input[boxspringKey] as number) || 0;

        if (mattressCount > 0) {
          itemUpdates.push(
            storage.adjustInventory("mattress", size, "to_recycle", mattressCount)
          );
        }
        if (boxspringCount > 0) {
          itemUpdates.push(
            storage.adjustInventory("boxspring", size, "to_recycle", boxspringCount)
          );
        }
      }

      await Promise.all(itemUpdates);

      res.status(201).json(intake);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join(".") });
      }
      console.error("Error creating warehouse intake:", err);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.warehouseIntake.list.path, isAuthenticated, async (req, res) => {
    try {
      const intakes = await storage.getWarehouseIntakes();
      res.json(intakes);
    } catch (error) {
      console.error("Error fetching warehouse intakes:", error);
      res.status(500).json({ message: "Failed to fetch warehouse intakes" });
    }
  });

  // PATCH /api/warehouse-intake/:id — edit a warehouse intake (blocked if invoiced)
  app.patch("/api/warehouse-intake/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id, 10);
      const invoicedIds = await storage.getInvoicedIntakeIds();
      if (invoicedIds.has(id)) {
        return res.status(409).json({ message: "This batch cannot be modified because it has already been invoiced" });
      }
      const allowedFields = [
        "source", "customSource", "bolNumber",
        "mattressTwin", "mattressFull", "mattressQueen", "mattressKing",
        "boxspringTwin", "boxspringFull", "boxspringQueen", "boxspringKing",
        "appliance", "grill", "custom",
        "totalWeight", "loggedBy", "notes", "status",
      ];
      const patch: Record<string, any> = {};
      for (const key of allowedFields) {
        if (key in req.body) patch[key] = req.body[key];
      }
      const updated = await storage.updateWarehouseIntake(id, patch);
      if (!updated) return res.status(404).json({ message: "Intake not found" });
      res.json(updated);
    } catch (err) {
      console.error("Error updating warehouse intake:", err);
      res.status(500).json({ message: "Failed to update intake" });
    }
  });

  // DELETE /api/warehouse-intake/:id — delete a warehouse intake (blocked if invoiced)
  app.delete("/api/warehouse-intake/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id, 10);
      const invoicedIds = await storage.getInvoicedIntakeIds();
      if (invoicedIds.has(id)) {
        return res.status(409).json({ message: "This batch cannot be modified because it has already been invoiced" });
      }
      const intake = await storage.getWarehouseIntakeById(id);
      if (!intake) return res.status(404).json({ message: "Intake not found" });
      // Delete BOL file from disk if it exists
      if (intake.bolFilePath) {
        const bolDir = path.join(process.cwd(), "uploads", "bol");
        const filePath = path.join(bolDir, intake.bolFilePath);
        if (fs.existsSync(filePath)) {
          try { fs.unlinkSync(filePath); } catch {}
        }
      }
      await storage.deleteWarehouseIntake(id);
      res.json({ success: true });
    } catch (err) {
      console.error("Error deleting warehouse intake:", err);
      res.status(500).json({ message: "Failed to delete intake" });
    }
  });

  // GET /api/warehouse-intake/invoiced-ids — list all intake IDs referenced by a vendor invoice
  app.get("/api/warehouse-intake/invoiced-ids", isAuthenticated, async (req, res) => {
    try {
      const ids = await storage.getInvoicedIntakeIds();
      res.json(Array.from(ids));
    } catch (err) {
      console.error("Error fetching invoiced IDs:", err);
      res.status(500).json({ message: "Failed to fetch invoiced IDs" });
    }
  });

  // ── BOL file upload / download endpoints ────────────────────────────────────
  const bolUploadDir = path.join(process.cwd(), "uploads", "bol");
  if (!fs.existsSync(bolUploadDir)) fs.mkdirSync(bolUploadDir, { recursive: true });

  const bolStorage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, bolUploadDir),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname) || ".jpg";
      cb(null, `bol-intake-${req.params.id}-${Date.now()}${ext}`);
    },
  });
  const bolUpload = multer({
    storage: bolStorage,
    limits: { fileSize: 20 * 1024 * 1024 }, // 20 MB
    fileFilter: (_req, file, cb) => {
      const allowed = ["image/jpeg", "image/png", "image/webp", "image/heic", "application/pdf"];
      cb(null, allowed.includes(file.mimetype));
    },
  });

  // POST /api/warehouse-intake/:id/bol — attach a BOL scan to an intake
  app.post("/api/warehouse-intake/:id/bol", isAuthenticated, bolUpload.single("bolFile"), async (req, res) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (!req.file) return res.status(400).json({ message: "No file uploaded or unsupported format" });
      const intake = await storage.updateWarehouseIntakeBolFile(id, req.file.filename);
      if (!intake) return res.status(404).json({ message: "Intake not found" });
      res.json({ filePath: req.file.filename });
    } catch (err) {
      console.error("Error uploading BOL file:", err);
      res.status(500).json({ message: "Failed to upload BOL file" });
    }
  });

  // GET /api/warehouse-intake/:id/bol — download the BOL file for an intake
  app.get("/api/warehouse-intake/:id/bol", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id, 10);
      const intake = await storage.getWarehouseIntakeById(id);
      if (!intake || !intake.bolFilePath) return res.status(404).json({ message: "No BOL file for this intake" });
      const filePath = path.join(bolUploadDir, intake.bolFilePath);
      if (!fs.existsSync(filePath)) return res.status(404).json({ message: "BOL file not found on disk" });
      res.download(filePath, intake.bolFilePath);
    } catch (err) {
      console.error("Error downloading BOL file:", err);
      res.status(500).json({ message: "Failed to download BOL file" });
    }
  });

  // GET /api/billing/vendors/batches/bols?batchIds=1,2,3 — download a ZIP of BOL files for selected batches
  app.get("/api/billing/vendors/batches/bols", isAuthenticated, async (req, res) => {
    try {
      const raw = req.query.batchIds as string | undefined;
      if (!raw) return res.status(400).json({ message: "batchIds query param required" });
      const ids = raw.split(",").map(s => parseInt(s.trim(), 10)).filter(n => !isNaN(n));
      if (ids.length === 0) return res.status(400).json({ message: "No valid batch IDs provided" });

      const intakes = await Promise.all(ids.map(id => storage.getWarehouseIntakeById(id)));
      const withFiles = intakes.filter((i): i is NonNullable<typeof i> => !!i && !!i.bolFilePath);

      if (withFiles.length === 0) return res.status(404).json({ message: "No BOL files found for selected batches" });

      res.setHeader("Content-Type", "application/zip");
      res.setHeader("Content-Disposition", `attachment; filename="kernovate-bols-${Date.now()}.zip"`);

      const archive = archiver("zip", { zlib: { level: 6 } });
      archive.pipe(res);

      for (const intake of withFiles) {
        const filePath = path.join(bolUploadDir, intake.bolFilePath!);
        if (fs.existsSync(filePath)) {
          archive.file(filePath, { name: `BOL-${intake.intakeNumber}${path.extname(intake.bolFilePath!)}` });
        }
      }

      await archive.finalize();
    } catch (err) {
      console.error("Error zipping BOL files:", err);
      if (!res.headersSent) res.status(500).json({ message: "Failed to create BOL archive" });
    }
  });

  // ==========================================
  // FINANCIAL OVERVIEW (admin only)
  // ==========================================
  app.get("/api/admin/financial-overview", isAuthenticated, async (req, res) => {
    try {
      const stripe = await getUncachableStripeClient();
      const balance = await stripe.balance.retrieve();

      const getUsdAmount = (funds: Stripe.Balance.Available[] | Stripe.Balance.Pending[]) => {
        const usdEntry = funds.find((f) => f.currency === "usd");
        return usdEntry ? usdEntry.amount / 100 : 0;
      };

      res.json({
        availableBalance: getUsdAmount(balance.available),
        pendingBalance: getUsdAmount(balance.pending),
      });
    } catch (error) {
      console.error("Error fetching financial overview:", error);
      res.status(500).json({ message: "Failed to fetch financial overview" });
    }
  });

  // ==========================================
  // BILLING MANAGER ROUTES
  // ==========================================

  // GET /api/billing/agencies — all agency referrals grouped by agency name
  app.get("/api/billing/agencies", isAuthenticated, async (req, res) => {
    try {
      const referrals = await storage.getAgencyReferrals();
      const agencyReferrals = referrals.filter(r => r.fundingSource === "agency_invoice");

      const grouped: Record<string, typeof agencyReferrals> = {};
      for (const r of agencyReferrals) {
        const key = r.agencyName;
        if (!grouped[key]) grouped[key] = [];
        grouped[key].push(r);
      }

      const result = Object.entries(grouped).map(([agencyName, items]) => ({
        agencyName,
        referrals: items.map(r => ({
          id: r.id,
          confirmationNumber: r.confirmationNumber,
          clientName: r.clientName,
          itemCount: (r.mattressTwin || 0) + (r.mattressFull || 0) + (r.mattressQueen || 0) + (r.mattressKing || 0)
            + (r.boxspringTwin || 0) + (r.boxspringFull || 0) + (r.boxspringQueen || 0) + (r.boxspringKing || 0),
          amount: r.amount,
          invoiceStatus: r.invoiceStatus || "none",
          stripeInvoiceId: r.stripeInvoiceId,
          hostedInvoiceUrl: null as string | null,
          createdAt: r.createdAt,
          billingContactEmail: r.billingContactEmail ?? null,
          confirmationSentAt: r.confirmationSentAt ?? null,
        })),
      }));

      // Attach hosted invoice URLs from Stripe where we have invoice IDs
      try {
        const stripe = await getUncachableStripeClient();
        for (const group of result) {
          for (const ref of group.referrals) {
            if (ref.stripeInvoiceId) {
              try {
                const inv = await stripe.invoices.retrieve(ref.stripeInvoiceId);
                ref.hostedInvoiceUrl = inv.hosted_invoice_url ?? null;
              } catch (stripeErr) {
                console.warn(`[billing/agencies] Could not fetch Stripe invoice ${ref.stripeInvoiceId}:`, stripeErr);
              }
            }
          }
        }
      } catch (stripeClientErr) {
        console.warn("[billing/agencies] Could not initialize Stripe client for URL enrichment:", stripeClientErr);
      }

      res.json(result);
    } catch (error) {
      console.error("Error fetching agency billing:", error);
      res.status(500).json({ message: "Failed to fetch agency billing data" });
    }
  });

  // POST /api/billing/agencies/:id/invoice — create (or re-fetch) a Stripe invoice for an agency referral
  app.post("/api/billing/agencies/:id/invoice", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) return res.status(400).json({ message: "Invalid referral id" });

      const referral = await storage.getAgencyReferralById(id);
      if (!referral) return res.status(404).json({ message: "Referral not found" });
      if (referral.fundingSource !== "agency_invoice") {
        return res.status(400).json({ message: "Referral is not billed via agency invoice" });
      }

      const stripe = await getUncachableStripeClient();

      // If invoice already exists, return hosted URL
      if (referral.stripeInvoiceId) {
        try {
          const existing = await stripe.invoices.retrieve(referral.stripeInvoiceId);
          return res.json({
            hostedInvoiceUrl: existing.hosted_invoice_url ?? null,
            invoiceStatus: existing.status ?? referral.invoiceStatus,
            stripeInvoiceId: existing.id,
          });
        } catch {
          // Invoice ID stale — fall through to create a new one
        }
      }

      const billingEmail = referral.billingContactEmail ?? referral.agencyEmail;
      const existingCustomers = await stripe.customers.list({ email: billingEmail, limit: 1 });
      const customer = existingCustomers.data.length > 0
        ? existingCustomers.data[0]
        : await stripe.customers.create({
            email: billingEmail,
            name: referral.agencyName,
            metadata: { agencyEmail: referral.agencyEmail },
          });

      const invoice = await stripe.invoices.create({
        customer: customer.id,
        collection_method: "send_invoice",
        days_until_due: 30,
        metadata: {
          agencyEmail: referral.agencyEmail,
          caseManagerName: referral.caseManagerName ?? "",
          confirmationNumber: referral.confirmationNumber,
        },
      });

      const amountCents = (referral.amount ?? 40) * 100;
      await stripe.invoiceItems.create({
        customer: customer.id,
        invoice: invoice.id,
        description: `BEDS Referral — Delivery Fee (${referral.confirmationNumber})`,
        amount: amountCents,
        currency: "usd",
      });

      const finalized = await stripe.invoices.finalizeInvoice(invoice.id);

      await storage.updateReferralInvoice(id, finalized.id, finalized.status ?? "open");

      // Build PDF buffer for agency referral invoice
      const _agencyLogoPath = path.join(process.cwd(), "client", "public", "logo.png");
      const _agencyInvoiceNumber = `BEDS-${String(id).padStart(4, "0")}`;
      const _agencyFmt = (dateStr: string | null | undefined, fallbackNow = true): string => {
        if (dateStr) {
          const d = new Date(dateStr.includes("T") ? dateStr : dateStr + "T00:00:00");
          return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
        }
        return fallbackNow ? new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : "";
      };
      const _agencyInvoiceDateDisplay = referral.createdAt ? _agencyFmt(referral.createdAt.toISOString()) : _agencyFmt(null);
      const _agencyServiceDateDisplay = _agencyFmt(referral.scheduledDate, false);
      const _agencyDueDate = referral.createdAt ? new Date(referral.createdAt) : new Date();
      _agencyDueDate.setDate(_agencyDueDate.getDate() + 30);
      const _agencyDueDateDisplay = _agencyDueDate.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
      const _agencyTotalCents = amountCents;
      const _agencyPayUrl = finalized.hosted_invoice_url ?? null;

      const _agencyDonatedItems: Array<[string, number]> = [
        ["Twin Mattress", referral.mattressTwin ?? 0],
        ["Full Mattress", referral.mattressFull ?? 0],
        ["Queen Mattress", referral.mattressQueen ?? 0],
        ["King Mattress", referral.mattressKing ?? 0],
        ["Twin Box Spring", referral.boxspringTwin ?? 0],
        ["Full Box Spring", referral.boxspringFull ?? 0],
        ["Queen Box Spring", referral.boxspringQueen ?? 0],
        ["King Box Spring", referral.boxspringKing ?? 0],
      ].filter(([, qty]) => qty > 0) as Array<[string, number]>;

      const _agencyPdfBuffer = await new Promise<Buffer>((resolve, reject) => {
        const _doc = new PDFDocument({ margin: 50, size: "letter" });
        const _chunks: Buffer[] = [];
        _doc.on("data", (c: Buffer) => _chunks.push(c));
        _doc.on("end", () => resolve(Buffer.concat(_chunks)));
        _doc.on("error", reject);
        const ML = 50, MR = 545, CW = 495, RCX = 340, RCW = MR - RCX;
        const hTop = 50;
        if (fs.existsSync(_agencyLogoPath)) _doc.image(_agencyLogoPath, ML, hTop, { width: 130 });
        _doc.fontSize(24).font("Helvetica-Bold").fillColor("#1B2A4A").text("INVOICE", RCX, hTop, { width: RCW, align: "right" });
        _doc.fontSize(9.5).font("Helvetica").fillColor("#333333");
        const metaY = hTop + 32;
        _doc.text(`Invoice #: ${_agencyInvoiceNumber}`, RCX, metaY, { width: RCW, align: "right" });
        _doc.text(`Invoice Date: ${_agencyInvoiceDateDisplay}`, RCX, _doc.y, { width: RCW, align: "right" });
        if (_agencyServiceDateDisplay) _doc.text(`Service Date: ${_agencyServiceDateDisplay}`, RCX, _doc.y, { width: RCW, align: "right" });
        _doc.text(`Due Date: ${_agencyDueDateDisplay}`, RCX, _doc.y, { width: RCW, align: "right" });
        _doc.text(`Ref: ${referral.confirmationNumber}`, RCX, _doc.y, { width: RCW, align: "right" });
        _doc.y = hTop + 95;
        _doc.fontSize(13).font("Helvetica-Bold").fillColor("#1B2A4A").text("Kernovate Inc.", ML, _doc.y);
        _doc.fontSize(9.5).font("Helvetica").fillColor("#444444")
          .text("Mattress Recycling & BEDS Program", ML, _doc.y)
          .text("107 Caroline St, Bloomington, IL 61701", ML, _doc.y)
          .text("309-846-1070  |  daniel.kern@kernovate.com", ML, _doc.y)
          .text("EIN: 41-2681068", ML, _doc.y);
        const divY1 = _doc.y + 10;
        _doc.moveTo(ML, divY1).lineTo(MR, divY1).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
        _doc.lineWidth(1).strokeColor("black");
        const billToX = ML, refColX = 310, twoColTop = divY1 + 14;
        _doc.fontSize(8.5).font("Helvetica-Bold").fillColor("#888888").text("BILL TO", billToX, twoColTop).text("DELIVERY", refColX, twoColTop);
        const bodyY = twoColTop + 13;
        _doc.fontSize(9.5).font("Helvetica").fillColor("#1A1A1A");
        _doc.text(referral.agencyName, billToX, bodyY, { width: 240 });
        if (referral.caseManagerName) _doc.text(`Attn: ${referral.caseManagerName}`, billToX, _doc.y, { width: 240 });
        if (billingEmail) _doc.text(billingEmail, billToX, _doc.y);
        const billToBottom = _doc.y;
        let rY = bodyY;
        _doc.text(referral.clientName, refColX, rY, { width: 230 }); rY = _doc.y;
        _doc.text(referral.address1, refColX, rY, { width: 230 }); rY = _doc.y;
        if (referral.address2) { _doc.text(referral.address2, refColX, rY, { width: 230 }); rY = _doc.y; }
        _doc.text(`${referral.city}, ${referral.state} ${referral.zip}`, refColX, rY, { width: 230 });
        const refBottom = _doc.y;
        const divY2 = Math.max(billToBottom, refBottom) + 14;
        _doc.moveTo(ML, divY2).lineTo(MR, divY2).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
        _doc.lineWidth(1).strokeColor("black");
        const tblTop = divY2 + 12;
        const cDesc = ML, cQty = 320, cUnit = 400, cAmt = 470;
        const cQtyW = cUnit - cQty, cUnitW = cAmt - cUnit, cAmtW = MR - cAmt;
        _doc.fontSize(8.5).font("Helvetica-Bold").fillColor("#888888");
        _doc.text("DESCRIPTION", cDesc, tblTop, { width: cQty - cDesc - 4 });
        _doc.text("QTY", cQty, tblTop, { width: cQtyW, align: "right" });
        _doc.text("UNIT PRICE", cUnit, tblTop, { width: cUnitW, align: "right" });
        _doc.text("AMOUNT", cAmt, tblTop, { width: cAmtW, align: "right" });
        const tblHeaderBottom = tblTop + 11;
        _doc.moveTo(ML, tblHeaderBottom).lineTo(MR, tblHeaderBottom).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
        _doc.lineWidth(1).strokeColor("black");
        let currentRowY = tblHeaderBottom + 10;
        _doc.fontSize(10).font("Helvetica-Bold").fillColor("#1A1A1A");
        _doc.text("BEDS Program Delivery Fee", cDesc, currentRowY, { width: cQty - cDesc - 10 });
        _doc.fontSize(9).font("Helvetica").fillColor("#555555");
        _doc.text("Delivery of donated beds to client household", cDesc, _doc.y + 2, { width: cQty - cDesc - 10 });
        const deliveryRowBottom = _doc.y;
        _doc.fontSize(10).font("Helvetica").fillColor("#1A1A1A");
        _doc.text("1", cQty, currentRowY, { width: cQtyW, align: "right" });
        _doc.text(`$${(_agencyTotalCents / 100).toFixed(2)}`, cUnit, currentRowY, { width: cUnitW, align: "right" });
        _doc.text(`$${(_agencyTotalCents / 100).toFixed(2)}`, cAmt, currentRowY, { width: cAmtW, align: "right" });
        currentRowY = Math.max(deliveryRowBottom, _doc.y) + 8;
        if (_agencyDonatedItems.length > 0) {
          const donatedDesc = _agencyDonatedItems.map(([label, qty]) => `${qty}× ${label}`).join(", ");
          _doc.fontSize(10).font("Helvetica-Bold").fillColor("#1A1A1A");
          _doc.text("Items Delivered (Donated)", cDesc, currentRowY, { width: cQty - cDesc - 10 });
          _doc.fontSize(9).font("Helvetica").fillColor("#555555");
          _doc.text(donatedDesc, cDesc, _doc.y + 2, { width: cQty - cDesc - 10 });
          const donatedRowBottom = _doc.y;
          _doc.fontSize(10).font("Helvetica").fillColor("#888888");
          _doc.text("—", cQty, currentRowY, { width: cQtyW, align: "right" });
          _doc.text("No charge", cUnit, currentRowY, { width: cUnitW, align: "right" });
          _doc.text("$0.00", cAmt, currentRowY, { width: cAmtW, align: "right" });
          currentRowY = Math.max(donatedRowBottom, _doc.y) + 8;
        }
        const totalsY = currentRowY + 4;
        _doc.moveTo(ML, totalsY).lineTo(MR, totalsY).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
        _doc.lineWidth(1).strokeColor("black");
        const totLabelX = 380;
        let tY = totalsY + 10;
        _doc.moveTo(ML, tY + 20).lineTo(MR, tY + 20).lineWidth(1).strokeColor("#333333").stroke();
        tY += 28;
        _doc.fontSize(12).font("Helvetica-Bold").fillColor("#1B2A4A");
        _doc.text("TOTAL DUE:", totLabelX, tY, { width: cAmt - totLabelX - 6, align: "right" });
        _doc.text(`$${(_agencyTotalCents / 100).toFixed(2)}`, cAmt, tY, { width: cAmtW, align: "right" });
        const pmtDivY = _doc.y + 22;
        _doc.moveTo(ML, pmtDivY).lineTo(MR, pmtDivY).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
        _doc.lineWidth(1).strokeColor("black");
        _doc.fontSize(8.5).font("Helvetica-Bold").fillColor("#888888").text("PAYMENT INSTRUCTIONS", ML, pmtDivY + 12);
        const pmtBodyY = _doc.y + 4;
        _doc.fontSize(9.5).font("Helvetica").fillColor("#1A1A1A")
          .text("Payment may be made by ACH transfer or check payable to Kernovate Inc.", ML, pmtBodyY, { width: CW })
          .text(`ACH: PNC Bank  |  Routing: ${ACH_ROUTING}  |  Account: ${ACH_ACCOUNT}`, ML, _doc.y)
          .text("107 Caroline St, Bloomington, IL 61701", ML, _doc.y)
          .text(`Net 30 — payment due ${_agencyDueDateDisplay}`, ML, _doc.y);
        if (_agencyPayUrl) {
          _doc.moveDown(0.4);
          _doc.fontSize(9.5).font("Helvetica-Bold").fillColor("#1A1A1A").text("Pay online: ", ML, _doc.y, { continued: true });
          _doc.font("Helvetica").fillColor("#1a5ca8").text(_agencyPayUrl, { link: _agencyPayUrl, underline: true, width: CW });
          _doc.fillColor("#1A1A1A");
        }
        const footerDivY = _doc.y + 18;
        _doc.moveTo(ML, footerDivY).lineTo(MR, footerDivY).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
        _doc.lineWidth(1).strokeColor("black");
        const footY = footerDivY + 12, footColW = 220;
        _doc.fontSize(8.5).font("Helvetica-Bold").fillColor("#888888");
        _doc.text("REMIT PAYMENT TO", ML, footY);
        _doc.text("QUESTIONS?", ML + footColW + 20, footY);
        const footBodyY = footY + 13;
        _doc.fontSize(9.5).font("Helvetica").fillColor("#1A1A1A");
        _doc.text("Kernovate Inc.", ML, footBodyY);
        _doc.text("107 Caroline St, Bloomington, IL 61701", ML, _doc.y, { width: footColW });
        _doc.text(`ACH: PNC Bank  |  Routing: ${ACH_ROUTING}`, ML, _doc.y, { width: footColW });
        _doc.text(`Account: ${ACH_ACCOUNT}`, ML, _doc.y, { width: footColW });
        _doc.text("daniel.kern@kernovate.com", ML + footColW + 20, footBodyY);
        _doc.text("309-846-1070", ML + footColW + 20, _doc.y);
        const legalY = _doc.y + 18;
        _doc.moveTo(ML, legalY).lineTo(MR, legalY).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
        _doc.fontSize(8).font("Helvetica").fillColor("#777777").text("Kernovate Inc. is a 501(c)(3) nonprofit organization. EIN: 41-2681068  |  Mattress Recycling & BEDS Program  |  Bloomington, IL", ML, legalY + 8, { width: CW, align: "center" });
        _doc.end();
      });

      const _agencyLineRows = `<tr><td style="padding: 10px 16px; font-size: 14px; color: #333333; border-bottom: 1px solid #eeeeee;">BEDS Program Delivery Fee</td><td style="padding: 10px 16px; font-size: 14px; color: #333333; text-align: right; border-bottom: 1px solid #eeeeee;">1</td><td style="padding: 10px 16px; font-size: 14px; color: #333333; text-align: right; border-bottom: 1px solid #eeeeee;">$${(_agencyTotalCents / 100).toFixed(2)}</td></tr>`;
      sendBrandedInvoiceEmail({
        to: billingEmail,
        recipientName: referral.caseManagerName || referral.agencyName,
        invoiceNumber: _agencyInvoiceNumber,
        totalDisplay: `$${(_agencyTotalCents / 100).toFixed(2)}`,
        dueDateDisplay: _agencyDueDateDisplay,
        payLink: _agencyPayUrl,
        lineRows: _agencyLineRows,
        pdfBuffer: _agencyPdfBuffer,
        pdfFilename: `kernovate-beds-invoice-${_agencyInvoiceNumber}.pdf`,
        subject: `Invoice ${_agencyInvoiceNumber} from Kernovate — BEDS Delivery Fee`,
      }).catch(err => console.error("[Invoice] Failed to send agency branded invoice email:", err));

      res.json({
        hostedInvoiceUrl: finalized.hosted_invoice_url ?? null,
        invoiceStatus: finalized.status ?? "open",
        stripeInvoiceId: finalized.id,
      });
    } catch (error) {
      console.error("Error creating agency invoice:", error);
      res.status(500).json({ message: "Failed to create Stripe invoice" });
    }
  });

  // GET /api/billing/agencies/:id/pdf — generate a custom PDF invoice for an agency referral
  app.get("/api/billing/agencies/:id/pdf", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) return res.status(400).json({ message: "Invalid referral id" });

      const referral = await storage.getAgencyReferralById(id);
      if (!referral) return res.status(404).json({ message: "Referral not found" });

      const logoPath = path.join(process.cwd(), "client", "public", "logo.png");
      if (!fs.existsSync(logoPath)) return res.status(500).json({ message: "Logo file not found" });

      // ── Stripe payment URL (if invoice exists) ────────────────────────────
      let stripePaymentUrl: string | null = null;
      if (referral.stripeInvoiceId) {
        try {
          const stripe = await getUncachableStripeClient();
          const inv = await stripe.invoices.retrieve(referral.stripeInvoiceId);
          stripePaymentUrl = inv.hosted_invoice_url ?? null;
        } catch {
          // Non-fatal — PDF still generated without the link
        }
      }

      // ── Invoice meta ──────────────────────────────────────────────────────
      const invoiceNumber = `BEDS-${String(referral.id).padStart(4, "0")}`;
      const fmt = (dateStr: string | null | undefined, fallbackNow = true): string => {
        if (dateStr) {
          const d = new Date(dateStr.includes("T") ? dateStr : dateStr + "T00:00:00");
          return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
        }
        return fallbackNow ? new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : "";
      };
      const invoiceDateDisplay = referral.createdAt ? fmt(referral.createdAt.toISOString()) : fmt(null);
      const serviceDateDisplay = fmt(referral.scheduledDate, false);
      const dueDate = referral.createdAt ? new Date(referral.createdAt) : new Date();
      dueDate.setDate(dueDate.getDate() + 30);
      const dueDateDisplay = dueDate.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

      // ── Piece counts (informational only — items are donated) ────────────
      const donatedItems: Array<[string, number]> = [
        ["Twin Mattress",    referral.mattressTwin    ?? 0],
        ["Full Mattress",    referral.mattressFull    ?? 0],
        ["Queen Mattress",   referral.mattressQueen   ?? 0],
        ["King Mattress",    referral.mattressKing    ?? 0],
        ["Twin Box Spring",  referral.boxspringTwin   ?? 0],
        ["Full Box Spring",  referral.boxspringFull   ?? 0],
        ["Queen Box Spring", referral.boxspringQueen  ?? 0],
        ["King Box Spring",  referral.boxspringKing   ?? 0],
      ].filter(([, qty]) => qty > 0) as Array<[string, number]>;

      const totalCents = (referral.amount ?? 40) * 100;

      // ── PDF setup ─────────────────────────────────────────────────────────
      const doc = new PDFDocument({ margin: 50, size: "letter" });
      const chunks: Buffer[] = [];
      doc.on("data", (chunk: Buffer) => chunks.push(chunk));
      doc.on("end", () => {
        const pdfBuffer = Buffer.concat(chunks);
        res.setHeader("Content-Type", "application/pdf");
        res.setHeader("Content-Disposition", `attachment; filename="kernovate-beds-invoice-${invoiceNumber}.pdf"`);
        res.setHeader("Content-Length", pdfBuffer.length);
        res.status(200).send(pdfBuffer);
      });

      const ML = 50, MR = 545, CW = 495, RCX = 340, RCW = MR - RCX;
      const hTop = 50;

      // ── Header ────────────────────────────────────────────────────────────
      doc.image(logoPath, ML, hTop, { width: 130 });
      doc.fontSize(24).font("Helvetica-Bold").fillColor("#1B2A4A")
        .text("INVOICE", RCX, hTop, { width: RCW, align: "right" });
      doc.fontSize(9.5).font("Helvetica").fillColor("#333333");
      const metaY = hTop + 32;
      doc.text(`Invoice #: ${invoiceNumber}`, RCX, metaY, { width: RCW, align: "right" });
      doc.text(`Invoice Date: ${invoiceDateDisplay}`, RCX, doc.y, { width: RCW, align: "right" });
      if (serviceDateDisplay) doc.text(`Service Date: ${serviceDateDisplay}`, RCX, doc.y, { width: RCW, align: "right" });
      doc.text(`Due Date: ${dueDateDisplay}`, RCX, doc.y, { width: RCW, align: "right" });
      doc.text(`Ref: ${referral.confirmationNumber}`, RCX, doc.y, { width: RCW, align: "right" });

      doc.y = hTop + 95;
      doc.fontSize(13).font("Helvetica-Bold").fillColor("#1B2A4A").text("Kernovate Inc.", ML, doc.y);
      doc.fontSize(9.5).font("Helvetica").fillColor("#444444")
        .text("Mattress Recycling & BEDS Program", ML, doc.y)
        .text("107 Caroline St, Bloomington, IL 61701", ML, doc.y)
        .text("309-846-1070  |  daniel.kern@kernovate.com", ML, doc.y)
        .text("EIN: 41-2681068", ML, doc.y);

      const divY1 = doc.y + 10;
      doc.moveTo(ML, divY1).lineTo(MR, divY1).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
      doc.lineWidth(1).strokeColor("black");

      // ── Bill To / Delivery Reference two-column block ─────────────────────
      const billToX = ML, refColX = 310, twoColTop = divY1 + 14;
      doc.fontSize(8.5).font("Helvetica-Bold").fillColor("#888888")
        .text("BILL TO", billToX, twoColTop)
        .text("DELIVERY", refColX, twoColTop);

      const bodyY = twoColTop + 13;
      doc.fontSize(9.5).font("Helvetica").fillColor("#1A1A1A");

      // Bill To — left
      doc.text(referral.agencyName, billToX, bodyY, { width: 240 });
      if (referral.caseManagerName) doc.text(`Attn: ${referral.caseManagerName}`, billToX, doc.y, { width: 240 });
      if (referral.billingContactEmail) doc.text(referral.billingContactEmail, billToX, doc.y);
      if (referral.agencyPhone) doc.text(referral.agencyPhone, billToX, doc.y);
      if (referral.agencyAddress) doc.text(referral.agencyAddress, billToX, doc.y, { width: 240 });
      const billToBottom = doc.y;

      // Delivery Reference — right
      doc.fontSize(9.5).font("Helvetica").fillColor("#1A1A1A");
      let rY = bodyY;
      doc.text(referral.clientName, refColX, rY, { width: 230 }); rY = doc.y;
      doc.text(referral.address1, refColX, rY, { width: 230 }); rY = doc.y;
      if (referral.address2) { doc.text(referral.address2, refColX, rY, { width: 230 }); rY = doc.y; }
      doc.text(`${referral.city}, ${referral.state} ${referral.zip}`, refColX, rY, { width: 230 }); rY = doc.y;
      const refBottom = doc.y;

      const divY2 = Math.max(billToBottom, refBottom) + 14;
      doc.moveTo(ML, divY2).lineTo(MR, divY2).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
      doc.lineWidth(1).strokeColor("black");

      // ── Line Items Table ──────────────────────────────────────────────────
      const tblTop = divY2 + 12;
      const cDesc = ML, cQty = 320, cUnit = 400, cAmt = 470;
      const cQtyW = cUnit - cQty, cUnitW = cAmt - cUnit, cAmtW = MR - cAmt;

      doc.fontSize(8.5).font("Helvetica-Bold").fillColor("#888888");
      doc.text("DESCRIPTION", cDesc, tblTop, { width: cQty - cDesc - 4 });
      doc.text("QTY", cQty, tblTop, { width: cQtyW, align: "right" });
      doc.text("UNIT PRICE", cUnit, tblTop, { width: cUnitW, align: "right" });
      doc.text("AMOUNT", cAmt, tblTop, { width: cAmtW, align: "right" });
      const tblHeaderBottom = tblTop + 11;
      doc.moveTo(ML, tblHeaderBottom).lineTo(MR, tblHeaderBottom).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
      doc.lineWidth(1).strokeColor("black");

      let currentRowY = tblHeaderBottom + 10;

      // Single billable line — delivery fee only; items are donated
      doc.fontSize(10).font("Helvetica-Bold").fillColor("#1A1A1A");
      doc.text("BEDS Program Delivery Fee", cDesc, currentRowY, { width: cQty - cDesc - 10 });
      doc.fontSize(9).font("Helvetica").fillColor("#555555");
      doc.text("Delivery of donated beds to client household", cDesc, doc.y + 2, { width: cQty - cDesc - 10 });
      const deliveryRowBottom = doc.y;
      doc.fontSize(10).font("Helvetica").fillColor("#1A1A1A");
      doc.text("1", cQty, currentRowY, { width: cQtyW, align: "right" });
      doc.text(`$${(totalCents / 100).toFixed(2)}`, cUnit, currentRowY, { width: cUnitW, align: "right" });
      doc.text(`$${(totalCents / 100).toFixed(2)}`, cAmt, currentRowY, { width: cAmtW, align: "right" });
      currentRowY = Math.max(deliveryRowBottom, doc.y) + 8;
      doc.moveTo(ML, currentRowY).lineTo(MR, currentRowY).lineWidth(0.25).strokeColor("#EEEEEE").stroke();
      currentRowY += 8;
      doc.lineWidth(1).strokeColor("black");

      // Donated items — informational, no charge
      if (donatedItems.length > 0) {
        const donatedDesc = donatedItems.map(([label, qty]) => `${qty}× ${label}`).join(", ");
        doc.fontSize(10).font("Helvetica-Bold").fillColor("#1A1A1A");
        doc.text("Items Delivered (Donated)", cDesc, currentRowY, { width: cQty - cDesc - 10 });
        doc.fontSize(9).font("Helvetica").fillColor("#555555");
        doc.text(donatedDesc, cDesc, doc.y + 2, { width: cQty - cDesc - 10 });
        const donatedRowBottom = doc.y;
        doc.fontSize(10).font("Helvetica").fillColor("#888888");
        doc.text("—", cQty, currentRowY, { width: cQtyW, align: "right" });
        doc.text("No charge", cUnit, currentRowY, { width: cUnitW, align: "right" });
        doc.text("$0.00", cAmt, currentRowY, { width: cAmtW, align: "right" });
        currentRowY = Math.max(donatedRowBottom, doc.y) + 8;
        doc.moveTo(ML, currentRowY).lineTo(MR, currentRowY).lineWidth(0.25).strokeColor("#EEEEEE").stroke();
        currentRowY += 8;
        doc.lineWidth(1).strokeColor("black");
      }

      // ── Totals ────────────────────────────────────────────────────────────
      const totalsY = currentRowY + 4;
      doc.moveTo(ML, totalsY).lineTo(MR, totalsY).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
      doc.lineWidth(1).strokeColor("black");
      const totLabelX = 380;
      let tY = totalsY + 10;
      doc.moveTo(ML, tY + 20).lineTo(MR, tY + 20).lineWidth(1).strokeColor("#333333").stroke();
      tY += 28;
      doc.fontSize(12).font("Helvetica-Bold").fillColor("#1B2A4A");
      doc.text("TOTAL DUE:", totLabelX, tY, { width: cAmt - totLabelX - 6, align: "right" });
      doc.text(`$${(totalCents / 100).toFixed(2)}`, cAmt, tY, { width: cAmtW, align: "right" });

      // ── Payment Instructions ──────────────────────────────────────────────
      const pmtDivY = doc.y + 22;
      doc.moveTo(ML, pmtDivY).lineTo(MR, pmtDivY).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
      doc.lineWidth(1).strokeColor("black");
      doc.fontSize(8.5).font("Helvetica-Bold").fillColor("#888888").text("PAYMENT INSTRUCTIONS", ML, pmtDivY + 12);
      const pmtBodyY = doc.y + 4;
      doc.fontSize(9.5).font("Helvetica").fillColor("#1A1A1A")
        .text("Payment may be made by ACH transfer or check payable to Kernovate Inc.", ML, pmtBodyY, { width: CW })
        .text(`ACH: PNC Bank  |  Routing: ${ACH_ROUTING}  |  Account: ${ACH_ACCOUNT}`, ML, doc.y)
        .text("107 Caroline St, Bloomington, IL 61701", ML, doc.y)
        .text(`Net 30 — payment due ${dueDateDisplay}`, ML, doc.y);
      if (stripePaymentUrl) {
        doc.moveDown(0.4);
        doc.fontSize(9.5).font("Helvetica-Bold").fillColor("#1A1A1A").text("Pay online: ", ML, doc.y, { continued: true });
        doc.font("Helvetica").fillColor("#1a5ca8")
          .text(stripePaymentUrl, { link: stripePaymentUrl, underline: true, width: CW });
        doc.fillColor("#1A1A1A");
      }

      // ── Footer ────────────────────────────────────────────────────────────
      const footerDivY = doc.y + 18;
      doc.moveTo(ML, footerDivY).lineTo(MR, footerDivY).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
      doc.lineWidth(1).strokeColor("black");
      const footY = footerDivY + 12, footColW = 220;
      doc.fontSize(8.5).font("Helvetica-Bold").fillColor("#888888");
      doc.text("REMIT PAYMENT TO", ML, footY);
      doc.text("QUESTIONS?", ML + footColW + 20, footY);
      const footBodyY = footY + 13;
      doc.fontSize(9.5).font("Helvetica").fillColor("#1A1A1A");
      doc.text("Kernovate Inc.", ML, footBodyY);
      doc.text("107 Caroline St, Bloomington, IL 61701", ML, doc.y, { width: footColW });
      doc.text(`ACH: PNC Bank  |  Routing: ${ACH_ROUTING}`, ML, doc.y, { width: footColW });
      doc.text(`Account: ${ACH_ACCOUNT}`, ML, doc.y, { width: footColW });
      doc.text("daniel.kern@kernovate.com", ML + footColW + 20, footBodyY);
      doc.text("309-846-1070", ML + footColW + 20, doc.y);
      const legalY = doc.y + 18;
      doc.moveTo(ML, legalY).lineTo(MR, legalY).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
      doc.fontSize(8).font("Helvetica").fillColor("#777777")
        .text(
          "Kernovate Inc. is a 501(c)(3) nonprofit organization. EIN: 41-2681068  |  Mattress Recycling & BEDS Program  |  Bloomington, IL",
          ML, legalY + 8, { width: CW, align: "center" }
        );
      doc.end();
    } catch (error) {
      console.error("Error generating agency invoice PDF:", error);
      res.status(500).json({ message: "Failed to generate invoice PDF" });
    }
  });

  // GET /api/billing/vendors/batches?source=X — list uninvoiced batches for a billable source
  app.get("/api/billing/vendors/batches", isAuthenticated, async (req, res) => {
    try {
      const sourceSlug = (req.query.source as string) || "";
      if (!sourceSlug) return res.status(400).json({ message: "source is required" });

      const [allIntakes, allInvoices, sources] = await Promise.all([
        storage.getWarehouseIntakes(),
        storage.getVendorInvoices(),
        storage.getAllWarehouseSources(),
      ]);

      const sourceRecord = sources.find(s => s.name === sourceSlug);
      const ratePerPieceCents = (sourceRecord?.billingRate ?? 0) * 100;

      // Collect all batch IDs already linked to an invoice
      const invoicedIds = new Set<number>();
      for (const inv of allInvoices) {
        if (inv.batchIds) {
          for (const id of inv.batchIds) invoicedIds.add(id);
        }
      }

      const sourceIntakes = allIntakes.filter(i => i.source === sourceSlug && !invoicedIds.has(i.id));

      const batches = sourceIntakes.map(i => {
        const itemCount =
          (i.mattressTwin || 0) + (i.mattressFull || 0) + (i.mattressQueen || 0) + (i.mattressKing || 0) +
          (i.boxspringTwin || 0) + (i.boxspringFull || 0) + (i.boxspringQueen || 0) + (i.boxspringKing || 0) +
          (i.appliance || 0) + (i.grill || 0) + (i.custom || 0);
        return {
          id: i.id,
          intakeNumber: i.intakeNumber,
          date: i.createdAt ? i.createdAt.toISOString() : null,
          itemCount,
          totalWeight: i.totalWeight ?? 0,
          bolNumber: i.bolNumber ?? null,
          hasBolFile: !!i.bolFilePath,
          ratePerPieceCents,
        };
      });

      res.json(batches);
    } catch (error) {
      console.error("Error fetching vendor batches:", error);
      res.status(500).json({ message: "Failed to fetch vendor batches" });
    }
  });

  // GET /api/billing/vendors/wm — aggregate warehouse intakes for a source (supports ?source= query param)
  app.get("/api/billing/vendors/wm", isAuthenticated, async (req, res) => {
    try {
      const sourceSlug = (req.query.source as string) || "wm";
      const intakes = await storage.getWarehouseIntakes();
      const sourceIntakes = intakes.filter(i => i.source === sourceSlug);

      // Look up billing rate from warehouse sources
      const sources = await storage.getAllWarehouseSources();
      const sourceRecord = sources.find(s => s.name === sourceSlug);
      const ratePerPieceDollars = sourceRecord?.billingRate ?? 15; // dollars per piece
      const ratePerPieceCents = ratePerPieceDollars * 100; // cents (for display/Stripe compat)

      const breakdown = { twin: 0, full: 0, queen: 0, king: 0 };
      for (const intake of sourceIntakes) {
        breakdown.twin += (intake.mattressTwin || 0) + (intake.boxspringTwin || 0);
        breakdown.full += (intake.mattressFull || 0) + (intake.boxspringFull || 0);
        breakdown.queen += (intake.mattressQueen || 0) + (intake.boxspringQueen || 0);
        breakdown.king += (intake.mattressKing || 0) + (intake.boxspringKing || 0);
      }
      const totalPieces = breakdown.twin + breakdown.full + breakdown.queen + breakdown.king;
      const totalAmount = totalPieces * ratePerPieceCents; // cents

      res.json({ breakdown, totalPieces, totalAmount, intakeCount: sourceIntakes.length, ratePerPiece: ratePerPieceCents });
    } catch (error) {
      console.error("Error fetching vendor data:", error);
      res.status(500).json({ message: "Failed to fetch vendor data" });
    }
  });

  // POST /api/billing/vendors/wm/invoice — create a Stripe invoice for WM and return a PDF
  app.post("/api/billing/vendors/wm/invoice", isAuthenticated, async (req, res) => {
    try {
      const { billingEmail, invoiceDate, batchIds, serviceDate, contactName, contactTitle, contactPhone, loadId, carrier, origin } = req.body;
      if (!billingEmail) {
        return res.status(400).json({ message: "billingEmail is required" });
      }
      if (!batchIds || !Array.isArray(batchIds) || batchIds.length === 0) {
        return res.status(400).json({ message: "At least one batch must be selected" });
      }

      const sources = await storage.getAllWarehouseSources();
      const sourceRecord = sources.find(s => s.name === "wm");
      const ratePerPieceDollars = sourceRecord?.billingRate ?? 15;
      const ratePerPiece = ratePerPieceDollars * 100;
      const sourceName = sourceRecord?.label ?? "Waste Management";

      const intakes = await storage.getWarehouseIntakes();
      const selectedIds = new Set<number>(batchIds.map(Number));
      const sourceIntakes = intakes.filter(i => i.source === "wm" && selectedIds.has(i.id));

      if (sourceIntakes.length === 0) {
        return res.status(400).json({ message: "None of the selected batches were found" });
      }

      // Collect distinct non-null BOL numbers from intakes (trim each for robustness)
      const bolNumbers = [...new Set(sourceIntakes.map(i => i.bolNumber?.trim()).filter((b): b is string => Boolean(b)))];
      const bol = bolNumbers.length > 0 ? bolNumbers.join(", ") : null;

      const breakdown = { twin: 0, full: 0, queen: 0, king: 0 };
      let totalMattresses = 0, totalBoxSprings = 0, totalAppliances = 0, totalGrills = 0, totalCustom = 0;
      let totalPieces = 0;
      for (const intake of sourceIntakes) {
        breakdown.twin += (intake.mattressTwin || 0) + (intake.boxspringTwin || 0);
        breakdown.full += (intake.mattressFull || 0) + (intake.boxspringFull || 0);
        breakdown.queen += (intake.mattressQueen || 0) + (intake.boxspringQueen || 0);
        breakdown.king += (intake.mattressKing || 0) + (intake.boxspringKing || 0);
        totalMattresses += (intake.mattressTwin || 0) + (intake.mattressFull || 0) + (intake.mattressQueen || 0) + (intake.mattressKing || 0);
        totalBoxSprings += (intake.boxspringTwin || 0) + (intake.boxspringFull || 0) + (intake.boxspringQueen || 0) + (intake.boxspringKing || 0);
        totalAppliances += (intake.appliance || 0);
        totalGrills += (intake.grill || 0);
        totalCustom += (intake.custom || 0);
        totalPieces +=
          (intake.mattressTwin || 0) + (intake.mattressFull || 0) + (intake.mattressQueen || 0) + (intake.mattressKing || 0) +
          (intake.boxspringTwin || 0) + (intake.boxspringFull || 0) + (intake.boxspringQueen || 0) + (intake.boxspringKing || 0) +
          (intake.appliance || 0) + (intake.grill || 0) + (intake.custom || 0);
      }
      const totalAmount = totalPieces * ratePerPiece;

      if (totalPieces === 0) {
        return res.status(400).json({ message: "Selected batches contain no items" });
      }

      // Build human-readable item breakdown for the line item description
      const breakdownParts: string[] = [];
      if (totalMattresses > 0) breakdownParts.push(`${totalMattresses} mattress${totalMattresses !== 1 ? "es" : ""}`);
      if (totalBoxSprings > 0) breakdownParts.push(`${totalBoxSprings} box spring${totalBoxSprings !== 1 ? "s" : ""}`);
      if (totalAppliances > 0) breakdownParts.push(`${totalAppliances} appliance${totalAppliances !== 1 ? "s" : ""}`);
      if (totalGrills > 0) breakdownParts.push(`${totalGrills} grill${totalGrills !== 1 ? "s" : ""}`);
      if (totalCustom > 0) breakdownParts.push(`${totalCustom} other item${totalCustom !== 1 ? "s" : ""}`);
      const breakdownDesc = breakdownParts.join(" + ");

      const stripe = await getUncachableStripeClient();
      const existingCustomers = await stripe.customers.list({ email: billingEmail, limit: 1 });
      let customer;
      if (existingCustomers.data.length > 0) {
        customer = existingCustomers.data[0];
      } else {
        customer = await stripe.customers.create({
          email: billingEmail,
          name: sourceName,
          metadata: { vendor: "wm" },
        });
      }

      const rateDisplay = `$${(ratePerPiece / 100).toFixed(2)}`;
      const invoice = await stripe.invoices.create({
        customer: customer.id,
        collection_method: "send_invoice",
        days_until_due: 30,
        metadata: { vendor: "wm", invoiceDate: invoiceDate || "", bol: bol || "" },
      });

      const lineDesc = carrier
        ? `Mattress & Appliance Recycling — ${carrier} Load Intake`
        : "Mattress & Appliance Recycling — Load Intake";
      await stripe.invoiceItems.create({
        customer: customer.id,
        invoice: invoice.id,
        description: `${lineDesc} (${breakdownDesc})`,
        amount: totalAmount,
        currency: "usd",
      });

      const finalizedInvoice = await stripe.invoices.finalizeInvoice(invoice.id);

      const vendorInvoice = await storage.createVendorInvoice({
        vendorName: "wm",
        stripeInvoiceId: finalizedInvoice.id,
        invoiceStatus: "pending",
        totalAmount,
        pieceCountBreakdown: breakdown,
        billingPeriodStart: invoiceDate || null,
        billingPeriodEnd: invoiceDate || null,
        hostedInvoiceUrl: finalizedInvoice.hosted_invoice_url ?? null,
        bol: bol || null,
        batchIds: sourceIntakes.map(i => i.id),
        billingEmail: billingEmail || null,
        serviceDate: serviceDate || null,
        contactName: contactName || null,
        contactTitle: contactTitle || null,
        contactPhone: contactPhone || null,
        loadId: loadId || null,
        carrier: carrier || null,
        origin: origin || null,
      });

      const invoiceNumber = `INV-${new Date().getFullYear()}-${String(vendorInvoice.id).padStart(4, "0")}`;
      const fmt = (dateStr: string | undefined | null, fallbackNow = true) => {
        if (dateStr) {
          const d = new Date(dateStr + "T00:00:00");
          return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
        }
        return fallbackNow ? new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : null;
      };
      const invoiceDateDisplay = fmt(invoiceDate);
      const serviceDateDisplay = fmt(serviceDate, false);
      const dueDate = invoiceDate
        ? new Date(invoiceDate + "T00:00:00")
        : new Date();
      dueDate.setDate(dueDate.getDate() + 30);
      const dueDateDisplay = dueDate.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

      const totalDollars = totalAmount / 100;
      const paymentUrl = finalizedInvoice.hosted_invoice_url ?? "";

      // Load logo
      const logoPath = path.join(process.cwd(), "client", "public", "logo.png");
      if (!fs.existsSync(logoPath)) {
        throw new Error("Logo file not found at client/public/logo.png");
      }

      // Generate QR code as PNG buffer
      let qrBuffer: Buffer | null = null;
      if (paymentUrl) {
        qrBuffer = await QRCode.toBuffer(paymentUrl, { type: "png", width: 100, margin: 1 });
      }

      const doc = new PDFDocument({ margin: 50, size: "letter" });
      const chunks: Buffer[] = [];
      doc.on("data", (chunk: Buffer) => chunks.push(chunk));
      doc.on("end", () => {
        const pdfBuffer = Buffer.concat(chunks);
        res.setHeader("Content-Type", "application/pdf");
        res.setHeader("Content-Disposition", `attachment; filename="kernovate-invoice-${invoiceNumber}.pdf"`);
        res.setHeader("Content-Length", pdfBuffer.length);
        res.status(200).send(pdfBuffer);
      });

      // ── Layout constants ─────────────────────────────────────────────────
      const ML = 50;          // margin left
      const MR = 545;         // margin right (595 - 50)
      const CW = 495;         // content width
      const RCX = 340;        // right column X for header meta block
      const RCW = MR - RCX;   // right column width

      // ── HEADER: logo + branding left, INVOICE block right ────────────────
      const hTop = 50;
      doc.image(logoPath, ML, hTop, { width: 130 });

      // "INVOICE" large
      doc.fontSize(24).font("Helvetica-Bold").fillColor("#1B2A4A")
        .text("INVOICE", RCX, hTop, { width: RCW, align: "right" });

      // Invoice meta (right-aligned)
      doc.fontSize(9.5).font("Helvetica").fillColor("#333333");
      const metaY = hTop + 32;
      doc.text(`Invoice #: ${invoiceNumber}`, RCX, metaY, { width: RCW, align: "right" });
      doc.text(`Invoice Date: ${invoiceDateDisplay}`, RCX, doc.y, { width: RCW, align: "right" });
      if (serviceDateDisplay) {
        doc.text(`Service Date: ${serviceDateDisplay}`, RCX, doc.y, { width: RCW, align: "right" });
      }
      doc.text(`Due Date: ${dueDateDisplay}`, RCX, doc.y, { width: RCW, align: "right" });

      // Company branding below logo (left side)
      doc.y = hTop + 95;
      doc.fontSize(13).font("Helvetica-Bold").fillColor("#1B2A4A").text("Kernovate Inc.", ML, doc.y);
      doc.fontSize(9.5).font("Helvetica").fillColor("#444444")
        .text("Mattress Recycling & BEDS Program", ML, doc.y);
      doc.text("107 Caroline St, Bloomington, IL 61701", ML, doc.y);
      doc.text("info@kernovate.com  |  kernovate.com", ML, doc.y);
      doc.text("EIN: 41-2681068", ML, doc.y);

      // ── DIVIDER ──────────────────────────────────────────────────────────
      const divY1 = doc.y + 10;
      doc.moveTo(ML, divY1).lineTo(MR, divY1).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
      doc.lineWidth(1).strokeColor("black");

      // ── BILL TO / LOAD REFERENCE two-column block ─────────────────────────
      const billToX = ML;
      const loadRefX = 310;
      const twoColTop = divY1 + 14;

      doc.fontSize(8.5).font("Helvetica-Bold").fillColor("#888888")
        .text("BILL TO", billToX, twoColTop)
        .text("LOAD REFERENCE", loadRefX, twoColTop);

      const billToBodyY = twoColTop + 13;
      doc.fontSize(9.5).font("Helvetica").fillColor("#1A1A1A");

      // Bill To — left
      if (contactName) doc.text(contactName, billToX, billToBodyY);
      if (contactTitle) doc.text(contactTitle, billToX, doc.y, { width: 240 });
      doc.text("Waste Management Recycle America", billToX, contactName || contactTitle ? doc.y : billToBodyY, { width: 240 });
      doc.text(billingEmail, billToX, doc.y);
      if (contactPhone) doc.text(contactPhone, billToX, doc.y);

      // Capture left-column bottom BEFORE rendering the right column (which
      // uses absolute Y and will reset doc.y to a lower position).
      const billToBottom = doc.y;

      // Load Reference — right (absolute Y so it aligns with bill-to top)
      doc.fontSize(9.5).font("Helvetica").fillColor("#1A1A1A");
      let lrY = billToBodyY;
      if (bol) { doc.text(`BOL #: ${bol}`, loadRefX, lrY, { width: 230 }); lrY = doc.y; }
      if (loadId) { doc.text(`Load ID: ${loadId}`, loadRefX, lrY, { width: 230 }); lrY = doc.y; }
      if (carrier) { doc.text(`Carrier: ${carrier}`, loadRefX, lrY, { width: 230 }); lrY = doc.y; }
      if (origin) {
        const originLines = origin.trim().split("\n");
        doc.text(`Origin: ${originLines[0]}`, loadRefX, lrY, { width: 230 });
        for (let i = 1; i < originLines.length; i++) {
          doc.text(originLines[i], loadRefX, doc.y, { width: 230 });
        }
      }
      const loadRefBottom = doc.y;

      // ── DIVIDER — placed below whichever column is taller ────────────────
      const divY2 = Math.max(billToBottom, loadRefBottom) + 14;
      doc.moveTo(ML, divY2).lineTo(MR, divY2).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
      doc.lineWidth(1).strokeColor("black");

      // ── LINE ITEMS TABLE ──────────────────────────────────────────────────
      const tblTop = divY2 + 12;
      const cDesc = ML;
      const cQty = 320;
      const cUnit = 400;
      const cAmt = 470;
      const cQtyW = cUnit - cQty;
      const cUnitW = cAmt - cUnit;
      const cAmtW = MR - cAmt;

      // Table header
      doc.fontSize(8.5).font("Helvetica-Bold").fillColor("#888888");
      doc.text("DESCRIPTION", cDesc, tblTop, { width: cQty - cDesc - 4 });
      doc.text("QTY", cQty, tblTop, { width: cQtyW, align: "right" });
      doc.text("UNIT PRICE", cUnit, tblTop, { width: cUnitW, align: "right" });
      doc.text("AMOUNT", cAmt, tblTop, { width: cAmtW, align: "right" });

      const tblHeaderBottom = tblTop + 11;
      doc.moveTo(ML, tblHeaderBottom).lineTo(MR, tblHeaderBottom).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
      doc.lineWidth(1).strokeColor("black");

      // Line item row
      const rowTop = tblHeaderBottom + 10;
      doc.fontSize(10).font("Helvetica-Bold").fillColor("#1A1A1A");
      doc.text(lineDesc, cDesc, rowTop, { width: cQty - cDesc - 10 });

      const rowSubY = doc.y + 2;
      doc.fontSize(9).font("Helvetica").fillColor("#555555");
      doc.text(`${breakdownDesc} received at Kernovate facility`, cDesc, rowSubY, { width: cQty - cDesc - 10 });

      // Capture description column bottom BEFORE rendering right-side columns
      // (which use absolute rowTop Y and reset doc.y back up).
      const descBottom = doc.y;

      // Qty / unit price / amount aligned to the bold title row
      doc.fontSize(10).font("Helvetica").fillColor("#1A1A1A");
      doc.text(`${totalPieces}`, cQty, rowTop, { width: cQtyW, align: "right" });
      doc.text(rateDisplay, cUnit, rowTop, { width: cUnitW, align: "right" });
      doc.text(`$${totalDollars.toFixed(2)}`, cAmt, rowTop, { width: cAmtW, align: "right" });

      // ── TOTALS — placed below whichever column is taller ──────────────────
      const totalsY = Math.max(descBottom, doc.y) + 18;
      doc.moveTo(ML, totalsY).lineTo(MR, totalsY).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
      doc.lineWidth(1).strokeColor("black");

      const totLabelX = 380;
      const totValX = cAmt;
      let tY = totalsY + 10;
      doc.fontSize(9.5).font("Helvetica").fillColor("#333333");
      doc.text("Subtotal:", totLabelX, tY, { width: totValX - totLabelX - 6, align: "right" });
      doc.text(`$${totalDollars.toFixed(2)}`, totValX, tY, { width: cAmtW, align: "right" });

      tY = doc.y + 4;
      doc.text("Tax:", totLabelX, tY, { width: totValX - totLabelX - 6, align: "right" });
      doc.text("$0.00", totValX, tY, { width: cAmtW, align: "right" });

      tY = doc.y + 8;
      doc.moveTo(ML, tY).lineTo(MR, tY).lineWidth(1).strokeColor("#333333").stroke();
      tY += 8;
      doc.fontSize(12).font("Helvetica-Bold").fillColor("#1B2A4A");
      doc.text("TOTAL DUE:", totLabelX, tY, { width: totValX - totLabelX - 6, align: "right" });
      doc.text(`$${totalDollars.toFixed(2)}`, totValX, tY, { width: cAmtW, align: "right" });

      // ── PAY ONLINE BUTTON + QR ────────────────────────────────────────────
      if (paymentUrl) {
        const btnY = doc.y + 22;
        const btnX = ML;
        const btnW = 180;
        const btnH = 28;
        doc.save().roundedRect(btnX, btnY, btnW, btnH, 5).fillColor("#16a34a").fill().restore();
        doc.font("Helvetica-Bold").fontSize(10.5).fillColor("white")
          .text("Pay Invoice Online", btnX, btnY + 8, { width: btnW, align: "center", link: paymentUrl });
        doc.fillColor("black");
        if (qrBuffer) {
          doc.image(qrBuffer, btnX + btnW + 16, btnY - 4, { width: 90, height: 90 });
        }
        doc.y = btnY + (qrBuffer ? 96 : btnH + 10);
      }

      // ── FOOTER: two-column REMIT PAYMENT | QUESTIONS ─────────────────────
      const footerDivY = doc.y + 18;
      doc.moveTo(ML, footerDivY).lineTo(MR, footerDivY).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
      doc.lineWidth(1).strokeColor("black");

      const footY = footerDivY + 12;
      const footColW = 220;
      doc.fontSize(8.5).font("Helvetica-Bold").fillColor("#888888");
      doc.text("REMIT PAYMENT TO", ML, footY);
      doc.text("QUESTIONS?", ML + footColW + 20, footY);

      const footBodyY = footY + 13;
      doc.fontSize(9.5).font("Helvetica").fillColor("#1A1A1A");
      doc.text("Kernovate Inc.", ML, footBodyY);
      doc.text("Make checks payable to Kernovate Inc.", ML, doc.y, { width: footColW });

      doc.text("info@kernovate.com", ML + footColW + 20, footBodyY);
      doc.text("kernovate.com", ML + footColW + 20, doc.y);

      // ── BOTTOM LEGAL LINE ─────────────────────────────────────────────────
      const legalY = doc.y + 18;
      doc.moveTo(ML, legalY).lineTo(MR, legalY).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
      doc.fontSize(8).font("Helvetica").fillColor("#777777")
        .text(
          "Kernovate Inc. is a 501(c)(3) nonprofit organization. EIN: 41-2681068  |  Mattress Recycling & BEDS Program  |  Bloomington, IL",
          ML,
          legalY + 8,
          { width: CW, align: "center" }
        );

      doc.end();
    } catch (error) {
      console.error("Error creating vendor invoice:", error);
      res.status(500).json({ message: "Failed to create vendor invoice" });
    }
  });

  // POST /api/billing/vendors/:source/invoice — create a Stripe invoice for any billable source
  app.post("/api/billing/vendors/:source/invoice", isAuthenticated, async (req, res) => {
    try {
      const sourceSlug = req.params.source;
      const { billingEmail, invoiceDate, batchIds, plasticBagFee, depositPaid } = req.body;

      if (!billingEmail) {
        return res.status(400).json({ message: "billingEmail is required" });
      }
      if (!batchIds || !Array.isArray(batchIds) || batchIds.length === 0) {
        return res.status(400).json({ message: "At least one batch must be selected" });
      }

      const sources = await storage.getAllWarehouseSources();
      const sourceRecord = sources.find(s => s.name === sourceSlug);
      if (!sourceRecord) {
        return res.status(404).json({ message: "Source not found" });
      }
      if (!sourceRecord.billable) {
        return res.status(400).json({ message: "Source is not billable" });
      }

      const ratePerPiece = sourceRecord.billingRate * 100; // dollars → cents for Stripe
      const sourceName = sourceRecord.label;

      // Parse optional flat-fee fields (frontend sends dollars as string or number)
      const plasticBagFeeCents = plasticBagFee ? Math.round(parseFloat(plasticBagFee) * 100) : 0;
      const depositPaidCents = depositPaid ? Math.round(parseFloat(depositPaid) * 100) : 0;

      const intakes = await storage.getWarehouseIntakes();
      const selectedIds = new Set<number>(batchIds.map(Number));
      const sourceIntakes = intakes.filter(i => i.source === sourceSlug && selectedIds.has(i.id));

      if (sourceIntakes.length === 0) {
        return res.status(400).json({ message: "None of the selected batches were found" });
      }

      // Collect distinct non-null BOL numbers from intakes (trim each for robustness)
      const bolNumbers = [...new Set(sourceIntakes.map(i => i.bolNumber?.trim()).filter((b): b is string => Boolean(b)))];
      const bol = bolNumbers.length > 0 ? bolNumbers.join(", ") : null;

      const breakdown = { twin: 0, full: 0, queen: 0, king: 0 };
      let totalPieces = 0;
      for (const intake of sourceIntakes) {
        breakdown.twin += (intake.mattressTwin || 0) + (intake.boxspringTwin || 0);
        breakdown.full += (intake.mattressFull || 0) + (intake.boxspringFull || 0);
        breakdown.queen += (intake.mattressQueen || 0) + (intake.boxspringQueen || 0);
        breakdown.king += (intake.mattressKing || 0) + (intake.boxspringKing || 0);
        totalPieces +=
          (intake.mattressTwin || 0) + (intake.mattressFull || 0) + (intake.mattressQueen || 0) + (intake.mattressKing || 0) +
          (intake.boxspringTwin || 0) + (intake.boxspringFull || 0) + (intake.boxspringQueen || 0) + (intake.boxspringKing || 0) +
          (intake.appliance || 0) + (intake.grill || 0) + (intake.custom || 0);
        // Note: plasticBags intentionally excluded from per-piece billing
      }
      const piecesAmount = totalPieces * ratePerPiece;
      const totalAmount = piecesAmount + plasticBagFeeCents - depositPaidCents;

      if (totalPieces === 0 && plasticBagFeeCents === 0) {
        return res.status(400).json({ message: "Selected batches contain no items" });
      }

      const stripe = await getUncachableStripeClient();
      const existingCustomers = await stripe.customers.list({ email: billingEmail, limit: 1 });
      let customer;
      if (existingCustomers.data.length > 0) {
        customer = existingCustomers.data[0];
      } else {
        customer = await stripe.customers.create({
          email: billingEmail,
          name: sourceName,
          metadata: { vendor: sourceSlug },
        });
      }

      const rateDisplay = `$${(ratePerPiece / 100).toFixed(2)}`;
      const invoice = await stripe.invoices.create({
        customer: customer.id,
        collection_method: "send_invoice",
        days_until_due: 30,
        metadata: { vendor: sourceSlug, invoiceDate: invoiceDate || "", bol: bol || "" },
      });

      const lineItems: { description: string; amount: number }[] = [];
      if (breakdown.twin > 0) lineItems.push({ description: `Twin pieces (${breakdown.twin} × ${rateDisplay})`, amount: breakdown.twin * ratePerPiece });
      if (breakdown.full > 0) lineItems.push({ description: `Full pieces (${breakdown.full} × ${rateDisplay})`, amount: breakdown.full * ratePerPiece });
      if (breakdown.queen > 0) lineItems.push({ description: `Queen pieces (${breakdown.queen} × ${rateDisplay})`, amount: breakdown.queen * ratePerPiece });
      if (breakdown.king > 0) lineItems.push({ description: `King pieces (${breakdown.king} × ${rateDisplay})`, amount: breakdown.king * ratePerPiece });
      if (plasticBagFeeCents > 0) lineItems.push({ description: "Plastic Bag Disposal (flat rate)", amount: plasticBagFeeCents });
      if (depositPaidCents > 0) lineItems.push({ description: "Deposit Credit", amount: -depositPaidCents });

      for (const item of lineItems) {
        await stripe.invoiceItems.create({
          customer: customer.id,
          invoice: invoice.id,
          description: item.description,
          amount: item.amount,
          currency: "usd",
        });
      }

      const finalizedInvoice = await stripe.invoices.finalizeInvoice(invoice.id);

      const { serviceDate: svcDate, contactName: cName, contactTitle: cTitle, contactPhone: cPhone, loadId: lId, carrier: cCarrier, origin: cOrigin } = req.body;

      const vendorInvoice = await storage.createVendorInvoice({
        vendorName: sourceSlug,
        stripeInvoiceId: finalizedInvoice.id,
        invoiceStatus: "pending",
        totalAmount,
        pieceCountBreakdown: breakdown,
        billingPeriodStart: invoiceDate || null,
        billingPeriodEnd: invoiceDate || null,
        hostedInvoiceUrl: finalizedInvoice.hosted_invoice_url ?? null,
        bol: bol || null,
        batchIds: sourceIntakes.map(i => i.id),
        billingEmail: billingEmail || null,
        serviceDate: svcDate || null,
        contactName: cName || null,
        contactTitle: cTitle || null,
        contactPhone: cPhone || null,
        loadId: lId || null,
        carrier: cCarrier || null,
        origin: cOrigin || null,
        plasticBagFeeCents,
        depositPaidCents,
      });

      // Generate PDF — capture buffer to send as download AND email
      const invoiceNumber = `INV-${new Date().getFullYear()}-${String(vendorInvoice.id).padStart(4, "0")}`;
      const fmt = (dateStr: string | undefined | null, fallbackNow = true) => {
        if (dateStr) {
          const d = new Date(dateStr + "T00:00:00");
          return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
        }
        return fallbackNow ? new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : null;
      };
      const invoiceDateDisplay = fmt(invoiceDate);
      const serviceDateDisplay = fmt(svcDate, false);
      const dueDate = invoiceDate ? new Date(invoiceDate + "T00:00:00") : new Date();
      dueDate.setDate(dueDate.getDate() + 30);
      const dueDateDisplay = dueDate.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

      const logoPath = path.join(process.cwd(), "client", "public", "logo.png");
      if (!fs.existsSync(logoPath)) throw new Error("Logo file not found at client/public/logo.png");

      const doc = new PDFDocument({ margin: 50, size: "letter" });
      const chunks: Buffer[] = [];
      doc.on("data", (chunk: Buffer) => chunks.push(chunk));
      doc.on("end", () => {
        const pdfBuffer = Buffer.concat(chunks);
        // Send email with PDF attached
        if (billingEmail) {
          const _vendorLineRows = pdfLineItems.map(item =>
            `<tr><td style="padding: 10px 16px; font-size: 14px; color: #333333; border-bottom: 1px solid #eeeeee;">${item.desc}${item.sub ? `<br><span style="color:#888;font-size:12px;">${item.sub}</span>` : ""}</td><td style="padding: 10px 16px; font-size: 14px; color: #333333; text-align: right; border-bottom: 1px solid #eeeeee;">${item.qty ?? "—"}</td><td style="padding: 10px 16px; font-size: 14px; color: #333333; text-align: right; border-bottom: 1px solid #eeeeee;">$${(Math.abs(item.amount) / 100).toFixed(2)}</td></tr>`
          ).join("");
          sendBrandedInvoiceEmail({
            to: billingEmail,
            recipientName: cName || sourceName,
            invoiceNumber,
            totalDisplay: `$${(Math.round(totalAmount) / 100).toFixed(2)}`,
            dueDateDisplay,
            payLink: null,
            lineRows: _vendorLineRows,
            pdfBuffer,
            pdfFilename: `kernovate-invoice-${invoiceNumber}.pdf`,
            subject: `Invoice ${invoiceNumber} from Kernovate`,
          }).catch(err => console.error("[Invoice] Failed to send vendor branded invoice email:", err));
        }
        res.setHeader("Content-Type", "application/pdf");
        res.setHeader("Content-Disposition", `attachment; filename="kernovate-invoice-${invoiceNumber}.pdf"`);
        res.setHeader("Content-Length", pdfBuffer.length);
        res.status(200).send(pdfBuffer);
      });

      const ML = 50, MR = 545, CW = 495, RCX = 340, RCW = MR - RCX;
      const hTop = 50;

      doc.image(logoPath, ML, hTop, { width: 130 });
      doc.fontSize(24).font("Helvetica-Bold").fillColor("#1B2A4A")
        .text("INVOICE", RCX, hTop, { width: RCW, align: "right" });
      doc.fontSize(9.5).font("Helvetica").fillColor("#333333");
      const metaY = hTop + 32;
      doc.text(`Invoice #: ${invoiceNumber}`, RCX, metaY, { width: RCW, align: "right" });
      doc.text(`Invoice Date: ${invoiceDateDisplay}`, RCX, doc.y, { width: RCW, align: "right" });
      if (serviceDateDisplay) doc.text(`Service Date: ${serviceDateDisplay}`, RCX, doc.y, { width: RCW, align: "right" });
      doc.text(`Due Date: ${dueDateDisplay}`, RCX, doc.y, { width: RCW, align: "right" });

      doc.y = hTop + 95;
      doc.fontSize(13).font("Helvetica-Bold").fillColor("#1B2A4A").text("Kernovate Inc.", ML, doc.y);
      doc.fontSize(9.5).font("Helvetica").fillColor("#444444")
        .text("Mattress Recycling & BEDS Program", ML, doc.y)
        .text("107 Caroline St, Bloomington, IL 61701", ML, doc.y)
        .text("309-846-1070  |  daniel.kern@kernovate.com", ML, doc.y)
        .text("EIN: 41-2681068", ML, doc.y);

      const divY1 = doc.y + 10;
      doc.moveTo(ML, divY1).lineTo(MR, divY1).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
      doc.lineWidth(1).strokeColor("black");

      const billToX = ML, loadRefX = 310, twoColTop = divY1 + 14;
      doc.fontSize(8.5).font("Helvetica-Bold").fillColor("#888888")
        .text("BILL TO", billToX, twoColTop)
        .text("REFERENCE", loadRefX, twoColTop);

      const billToBodyY = twoColTop + 13;
      doc.fontSize(9.5).font("Helvetica").fillColor("#1A1A1A");
      const hasContact = cName || cTitle;
      if (cName) doc.text(cName, billToX, billToBodyY);
      if (cTitle) doc.text(cTitle, billToX, doc.y, { width: 240 });
      doc.text(sourceName, billToX, hasContact ? doc.y : billToBodyY, { width: 240 });
      if (billingEmail) doc.text(billingEmail, billToX, doc.y);
      if (cPhone) doc.text(cPhone, billToX, doc.y);
      const billToBottom = doc.y;

      doc.fontSize(9.5).font("Helvetica").fillColor("#1A1A1A");
      let lrY = billToBodyY;
      if (bol) { doc.text(`BOL #: ${bol}`, loadRefX, lrY, { width: 230 }); lrY = doc.y; }
      if (lId) { doc.text(`Load ID: ${lId}`, loadRefX, lrY, { width: 230 }); lrY = doc.y; }
      if (cCarrier) { doc.text(`Carrier: ${cCarrier}`, loadRefX, lrY, { width: 230 }); lrY = doc.y; }
      if (cOrigin) {
        const originLines = cOrigin.trim().split("\n");
        doc.text(`Origin: ${originLines[0]}`, loadRefX, lrY, { width: 230 });
        for (let i = 1; i < originLines.length; i++) doc.text(originLines[i], loadRefX, doc.y, { width: 230 });
      }
      const loadRefBottom = doc.y;

      const divY2 = Math.max(billToBottom, loadRefBottom) + 14;
      doc.moveTo(ML, divY2).lineTo(MR, divY2).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
      doc.lineWidth(1).strokeColor("black");

      const tblTop = divY2 + 12;
      const cDesc = ML, cQty = 320, cUnit = 400, cAmt = 470;
      const cQtyW = cUnit - cQty, cUnitW = cAmt - cUnit, cAmtW = MR - cAmt;

      doc.fontSize(8.5).font("Helvetica-Bold").fillColor("#888888");
      doc.text("DESCRIPTION", cDesc, tblTop, { width: cQty - cDesc - 4 });
      doc.text("QTY", cQty, tblTop, { width: cQtyW, align: "right" });
      doc.text("UNIT PRICE", cUnit, tblTop, { width: cUnitW, align: "right" });
      doc.text("AMOUNT", cAmt, tblTop, { width: cAmtW, align: "right" });
      const tblHeaderBottom = tblTop + 11;
      doc.moveTo(ML, tblHeaderBottom).lineTo(MR, tblHeaderBottom).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
      doc.lineWidth(1).strokeColor("black");

      const pdfRateDisplay = `$${(ratePerPiece / 100).toFixed(2)}`;
      const pdfLineItems: Array<{ desc: string; sub?: string; qty?: number; unit?: string; amount: number }> = [];
      if (totalPieces > 0) {
        pdfLineItems.push({
          desc: "Mattresses Recycled",
          sub: `${totalPieces} piece${totalPieces !== 1 ? "s" : ""} received at Kernovate facility`,
          qty: totalPieces,
          unit: pdfRateDisplay,
          amount: piecesAmount,
        });
      }
      if (plasticBagFeeCents > 0) {
        pdfLineItems.push({ desc: "Plastic Bag Disposal", sub: "Flat rate", amount: plasticBagFeeCents });
      }

      let currentRowY = tblHeaderBottom + 10;
      for (const item of pdfLineItems) {
        doc.fontSize(10).font("Helvetica-Bold").fillColor(item.amount < 0 ? "#1a5ca8" : "#1A1A1A");
        doc.text(item.desc, cDesc, currentRowY, { width: cQty - cDesc - 10 });
        if (item.sub) {
          doc.fontSize(9).font("Helvetica").fillColor("#555555");
          doc.text(item.sub, cDesc, doc.y + 2, { width: cQty - cDesc - 10 });
        }
        const rowBottom = doc.y;
        if (item.qty !== undefined) {
          doc.fontSize(10).font("Helvetica").fillColor("#1A1A1A");
          doc.text(`${item.qty}`, cQty, currentRowY, { width: cQtyW, align: "right" });
        }
        if (item.unit) {
          doc.fontSize(10).font("Helvetica").fillColor("#1A1A1A");
          doc.text(item.unit, cUnit, currentRowY, { width: cUnitW, align: "right" });
        }
        doc.fontSize(10).font("Helvetica").fillColor(item.amount < 0 ? "#1a5ca8" : "#1A1A1A");
        doc.text(
          item.amount < 0
            ? `($${Math.abs(item.amount / 100).toFixed(2)})`
            : `$${(item.amount / 100).toFixed(2)}`,
          cAmt, currentRowY, { width: cAmtW, align: "right" }
        );
        currentRowY = Math.max(rowBottom, doc.y) + 8;
        doc.moveTo(ML, currentRowY).lineTo(MR, currentRowY).lineWidth(0.25).strokeColor("#EEEEEE").stroke();
        currentRowY += 8;
        doc.lineWidth(1).strokeColor("black");
      }

      // Totals
      const totalsY = currentRowY + 4;
      doc.moveTo(ML, totalsY).lineTo(MR, totalsY).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
      doc.lineWidth(1).strokeColor("black");
      const totLabelX = 380, totValX = cAmt;
      let tY = totalsY + 10;
      doc.fontSize(9.5).font("Helvetica").fillColor("#333333");
      const subtotalCents = piecesAmount + plasticBagFeeCents;
      doc.text("Subtotal:", totLabelX, tY, { width: totValX - totLabelX - 6, align: "right" });
      doc.text(`$${(subtotalCents / 100).toFixed(2)}`, totValX, tY, { width: cAmtW, align: "right" });
      if (depositPaidCents > 0) {
        tY = doc.y + 4;
        doc.text("Deposit Credit:", totLabelX, tY, { width: totValX - totLabelX - 6, align: "right" });
        doc.fillColor("#1a5ca8").text(`($${(Math.round(depositPaidCents) / 100).toFixed(2)})`, totValX, tY, { width: cAmtW, align: "right" });
        doc.fillColor("#333333");
      }
      tY = doc.y + 8;
      doc.moveTo(ML, tY).lineTo(MR, tY).lineWidth(1).strokeColor("#333333").stroke();
      tY += 8;
      doc.fontSize(12).font("Helvetica-Bold").fillColor("#1B2A4A");
      doc.text("TOTAL DUE:", totLabelX, tY, { width: totValX - totLabelX - 6, align: "right" });
      doc.text(`$${(Math.round(totalAmount) / 100).toFixed(2)}`, totValX, tY, { width: cAmtW, align: "right" });

      // Payment instructions — ACH/check (no Stripe button for non-WM)
      const pmtDivY = doc.y + 22;
      doc.moveTo(ML, pmtDivY).lineTo(MR, pmtDivY).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
      doc.lineWidth(1).strokeColor("black");
      doc.fontSize(8.5).font("Helvetica-Bold").fillColor("#888888").text("PAYMENT INSTRUCTIONS", ML, pmtDivY + 12);
      const pmtBodyY = doc.y + 4;
      doc.fontSize(9.5).font("Helvetica").fillColor("#1A1A1A")
        .text("Payment may be made by ACH transfer or check payable to Kernovate Inc.", ML, pmtBodyY, { width: CW })
        .text(`ACH: PNC Bank  |  Routing: ${ACH_ROUTING}  |  Account: ${ACH_ACCOUNT}`, ML, doc.y)
        .text("107 Caroline St, Bloomington, IL 61701", ML, doc.y)
        .text(`Net 30 — payment due ${dueDateDisplay}`, ML, doc.y);

      // Footer
      const footerDivY = doc.y + 18;
      doc.moveTo(ML, footerDivY).lineTo(MR, footerDivY).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
      doc.lineWidth(1).strokeColor("black");
      const footY = footerDivY + 12, footColW = 220;
      doc.fontSize(8.5).font("Helvetica-Bold").fillColor("#888888");
      doc.text("REMIT PAYMENT TO", ML, footY);
      doc.text("QUESTIONS?", ML + footColW + 20, footY);
      const footBodyY2 = footY + 13;
      doc.fontSize(9.5).font("Helvetica").fillColor("#1A1A1A");
      doc.text("Kernovate Inc.", ML, footBodyY2);
      doc.text("107 Caroline St, Bloomington, IL 61701", ML, doc.y, { width: footColW });
      doc.text(`ACH: PNC Bank  |  Routing: ${ACH_ROUTING}`, ML, doc.y, { width: footColW });
      doc.text(`Account: ${ACH_ACCOUNT}`, ML, doc.y, { width: footColW });
      doc.text("daniel.kern@kernovate.com", ML + footColW + 20, footBodyY2);
      doc.text("309-846-1070", ML + footColW + 20, doc.y);
      const legalY = doc.y + 18;
      doc.moveTo(ML, legalY).lineTo(MR, legalY).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
      doc.fontSize(8).font("Helvetica").fillColor("#777777")
        .text(
          "Kernovate Inc. is a 501(c)(3) nonprofit organization. EIN: 41-2681068  |  Mattress Recycling & BEDS Program  |  Bloomington, IL",
          ML, legalY + 8, { width: CW, align: "center" }
        );
      doc.end();
    } catch (error) {
      console.error("Error creating vendor invoice:", error);
      res.status(500).json({ message: "Failed to create vendor invoice" });
    }
  });

  // ── CLIENTS CRUD ──────────────────────────────────────────────────────────
  app.get("/api/clients", isAuthenticated, async (req, res) => {
    try {
      res.json(await storage.getClients());
    } catch (e) {
      res.status(500).json({ message: "Failed to fetch clients" });
    }
  });

  app.post("/api/clients", isAuthenticated, async (req, res) => {
    try {
      const { businessName, contactName, contactPhone, billingEmail, billingAddress, notes } = req.body;
      if (!businessName || !billingEmail) return res.status(400).json({ message: "businessName and billingEmail are required" });
      const client = await storage.createClient({
        businessName, contactName: contactName || null, contactPhone: contactPhone || null,
        billingEmail, billingAddress: billingAddress || null, notes: notes || null,
        createdBy: (req.user as any)?.email || null,
      });
      res.status(201).json(client);
    } catch (e) {
      res.status(500).json({ message: "Failed to create client" });
    }
  });

  app.patch("/api/clients/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) return res.status(400).json({ message: "Invalid id" });
      const { businessName, contactName, contactPhone, billingEmail, billingAddress, notes } = req.body;
      const updated = await storage.updateClient(id, {
        ...(businessName !== undefined && { businessName }),
        ...(contactName !== undefined && { contactName: contactName || null }),
        ...(contactPhone !== undefined && { contactPhone: contactPhone || null }),
        ...(billingEmail !== undefined && { billingEmail }),
        ...(billingAddress !== undefined && { billingAddress: billingAddress || null }),
        ...(notes !== undefined && { notes: notes || null }),
      });
      if (!updated) return res.status(404).json({ message: "Client not found" });
      res.json(updated);
    } catch (e) {
      res.status(500).json({ message: "Failed to update client" });
    }
  });

  app.delete("/api/clients/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) return res.status(400).json({ message: "Invalid id" });
      const ok = await storage.deleteClient(id);
      if (!ok) return res.status(404).json({ message: "Client not found" });
      res.json({ success: true });
    } catch (e) {
      res.status(500).json({ message: "Failed to delete client" });
    }
  });

  // ── CUSTOM INVOICE ─────────────────────────────────────────────────────────
  // POST /api/billing/custom-invoice — create a Stripe invoice for any client with arbitrary line items
  app.post("/api/billing/custom-invoice", isAuthenticated, async (req, res) => {
    try {
      const { clientId, billingEmail, invoiceDate, lineItems, depositPaid } = req.body;

      if (!billingEmail) return res.status(400).json({ message: "billingEmail is required" });
      if (!lineItems || !Array.isArray(lineItems) || lineItems.length === 0) {
        return res.status(400).json({ message: "At least one line item is required" });
      }

      // Resolve client name
      let clientName = "Custom Client";
      if (clientId) {
        const client = await storage.getClientById(Number(clientId));
        if (client) clientName = client.businessName;
      }

      const depositPaidCents = depositPaid ? Math.round(parseFloat(depositPaid) * 100) : 0;

      // Build validated line items
      const parsedItems: { description: string; quantity: number; unitPriceCents: number; totalCents: number }[] = [];
      for (const item of lineItems) {
        const qty = Math.max(1, Number(item.quantity) || 1);
        const unitCents = Math.round((parseFloat(item.unitPriceDollars) || 0) * 100);
        parsedItems.push({ description: item.description || "Service", quantity: qty, unitPriceCents: unitCents, totalCents: qty * unitCents });
      }
      const lineItemsTotal = parsedItems.reduce((s, i) => s + i.totalCents, 0);
      const totalAmount = lineItemsTotal - depositPaidCents;

      if (lineItemsTotal === 0) return res.status(400).json({ message: "Line items total must be greater than zero" });

      const stripe = await getUncachableStripeClient();
      const existingCustomers = await stripe.customers.list({ email: billingEmail, limit: 1 });
      const customer = existingCustomers.data.length > 0
        ? existingCustomers.data[0]
        : await stripe.customers.create({ email: billingEmail, name: clientName, metadata: { type: "custom_invoice" } });

      const invoice = await stripe.invoices.create({
        customer: customer.id,
        collection_method: "send_invoice",
        days_until_due: 30,
        metadata: { clientName, invoiceDate: invoiceDate || "", type: "custom" },
      });

      for (const item of parsedItems) {
        await stripe.invoiceItems.create({
          customer: customer.id,
          invoice: invoice.id,
          description: `${item.description}${item.quantity > 1 ? ` (${item.quantity} × $${(item.unitPriceCents / 100).toFixed(2)})` : ""}`,
          amount: item.totalCents,
          currency: "usd",
        });
      }
      if (depositPaidCents > 0) {
        await stripe.invoiceItems.create({
          customer: customer.id,
          invoice: invoice.id,
          description: "Deposit Paid / Credit",
          amount: -depositPaidCents,
          currency: "usd",
        });
      }

      const finalizedInvoice = await stripe.invoices.finalizeInvoice(invoice.id);

      const vendorInvoice = await storage.createVendorInvoice({
        vendorName: clientName,
        stripeInvoiceId: finalizedInvoice.id,
        invoiceStatus: "pending",
        totalAmount,
        pieceCountBreakdown: { type: "custom", lineItems: parsedItems } as any,
        billingPeriodStart: invoiceDate || null,
        billingPeriodEnd: invoiceDate || null,
        hostedInvoiceUrl: finalizedInvoice.hosted_invoice_url ?? null,
        bol: null,
        batchIds: null,
        billingEmail: billingEmail || null,
        serviceDate: null,
        contactName: null,
        contactTitle: null,
        contactPhone: null,
        loadId: null,
        carrier: null,
        origin: null,
        plasticBagFeeCents: 0,
        depositPaidCents,
      });

      const _customInvoiceNumber = `INV-${new Date().getFullYear()}-${String(vendorInvoice.id).padStart(4, "0")}`;
      const _customPayUrl = finalizedInvoice.hosted_invoice_url ?? null;
      const _customLogoPath = path.join(process.cwd(), "client", "public", "logo.png");
      const _customInvoiceDate = invoiceDate ? new Date(invoiceDate + "T00:00:00") : new Date();
      const _customDueDate = new Date(_customInvoiceDate);
      _customDueDate.setDate(_customDueDate.getDate() + 30);
      const _customInvoiceDateDisplay = _customInvoiceDate.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
      const _customDueDateDisplay = _customDueDate.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
      const lineTotal = parsedItems.reduce((s, i) => s + i.totalCents, 0);
      const grandTotalCents = lineTotal - depositPaidCents;

      // Build PDF buffer for branded email
      const _customPdfBuffer = await new Promise<Buffer>((resolve, reject) => {
        const _doc = new PDFDocument({ margin: 50, size: "letter" });
        const _chunks: Buffer[] = [];
        _doc.on("data", (c: Buffer) => _chunks.push(c));
        _doc.on("end", () => resolve(Buffer.concat(_chunks)));
        _doc.on("error", reject);
        const ML = 50, MR = 545, CW = 495, RCX = 340, RCW = MR - RCX;
        const hTop = 50;
        if (fs.existsSync(_customLogoPath)) _doc.image(_customLogoPath, ML, hTop, { width: 130 });
        _doc.fontSize(24).font("Helvetica-Bold").fillColor("#1B2A4A").text("INVOICE", RCX, hTop, { width: RCW, align: "right" });
        _doc.fontSize(9.5).font("Helvetica").fillColor("#333333");
        const metaY = hTop + 32;
        _doc.text(`Invoice #: ${_customInvoiceNumber}`, RCX, metaY, { width: RCW, align: "right" });
        _doc.text(`Invoice Date: ${_customInvoiceDateDisplay}`, RCX, _doc.y, { width: RCW, align: "right" });
        _doc.text(`Due Date: ${_customDueDateDisplay}`, RCX, _doc.y, { width: RCW, align: "right" });
        _doc.y = hTop + 95;
        _doc.fontSize(13).font("Helvetica-Bold").fillColor("#1B2A4A").text("Kernovate Inc.", ML, _doc.y);
        _doc.fontSize(9.5).font("Helvetica").fillColor("#444444")
          .text("Mattress Recycling & BEDS Program", ML, _doc.y)
          .text("107 Caroline St, Bloomington, IL 61701", ML, _doc.y)
          .text("309-846-1070  |  daniel.kern@kernovate.com", ML, _doc.y)
          .text("EIN: 41-2681068", ML, _doc.y);
        const divY1 = _doc.y + 10;
        _doc.moveTo(ML, divY1).lineTo(MR, divY1).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
        _doc.lineWidth(1).strokeColor("black");
        const twoColTop = divY1 + 14;
        _doc.fontSize(8.5).font("Helvetica-Bold").fillColor("#888888").text("BILL TO", ML, twoColTop);
        const billToBodyY = twoColTop + 13;
        _doc.fontSize(9.5).font("Helvetica").fillColor("#1A1A1A");
        _doc.text(clientName, ML, billToBodyY, { width: 240 });
        if (billingEmail) _doc.text(billingEmail, ML, _doc.y);
        const divY2 = _doc.y + 14;
        _doc.moveTo(ML, divY2).lineTo(MR, divY2).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
        _doc.lineWidth(1).strokeColor("black");
        const tblTop = divY2 + 12;
        const cDesc = ML, cQty = 310, cUnit = 390, cAmt = 470;
        const cQtyW = cUnit - cQty, cUnitW = cAmt - cUnit, cAmtW = MR - cAmt;
        _doc.fontSize(8.5).font("Helvetica-Bold").fillColor("#888888");
        _doc.text("DESCRIPTION", cDesc, tblTop, { width: cQty - cDesc - 4 });
        _doc.text("QTY", cQty, tblTop, { width: cQtyW, align: "right" });
        _doc.text("UNIT PRICE", cUnit, tblTop, { width: cUnitW, align: "right" });
        _doc.text("AMOUNT", cAmt, tblTop, { width: cAmtW, align: "right" });
        const tblHeaderBottom = tblTop + 11;
        _doc.moveTo(ML, tblHeaderBottom).lineTo(MR, tblHeaderBottom).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
        _doc.lineWidth(1).strokeColor("black");
        let rowY = tblHeaderBottom + 10;
        for (const item of parsedItems) {
          _doc.fontSize(9.5).font("Helvetica").fillColor("#1A1A1A");
          _doc.text(item.description, cDesc, rowY, { width: cQty - cDesc - 10 });
          const afterDesc = _doc.y;
          _doc.text(`${item.quantity}`, cQty, rowY, { width: cQtyW, align: "right" });
          _doc.text(`$${(item.unitPriceCents / 100).toFixed(2)}`, cUnit, rowY, { width: cUnitW, align: "right" });
          _doc.text(`$${(item.totalCents / 100).toFixed(2)}`, cAmt, rowY, { width: cAmtW, align: "right" });
          rowY = Math.max(afterDesc, _doc.y) + 6;
        }
        if (depositPaidCents > 0) {
          _doc.fontSize(9.5).font("Helvetica").fillColor("#1A1A1A");
          _doc.text("Deposit Paid / Credit", cDesc, rowY, { width: cQty - cDesc - 10 });
          _doc.text(`-$${(depositPaidCents / 100).toFixed(2)}`, cAmt, rowY, { width: cAmtW, align: "right" });
          rowY = _doc.y + 6;
        }
        const totalsY = rowY + 8;
        _doc.moveTo(ML, totalsY).lineTo(MR, totalsY).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
        _doc.lineWidth(1).strokeColor("black");
        const totLabelX = 380, totValX = cAmt;
        let tY = totalsY + 10;
        _doc.fontSize(9.5).font("Helvetica").fillColor("#333333");
        _doc.text("Subtotal:", totLabelX, tY, { width: totValX - totLabelX - 6, align: "right" });
        _doc.text(`$${(lineTotal / 100).toFixed(2)}`, totValX, tY, { width: cAmtW, align: "right" });
        tY = _doc.y + 4;
        _doc.text("Tax:", totLabelX, tY, { width: totValX - totLabelX - 6, align: "right" });
        _doc.text("$0.00", totValX, tY, { width: cAmtW, align: "right" });
        tY = _doc.y + 8;
        _doc.moveTo(ML, tY).lineTo(MR, tY).lineWidth(1).strokeColor("#333333").stroke();
        tY += 8;
        _doc.fontSize(12).font("Helvetica-Bold").fillColor("#1B2A4A");
        _doc.text("TOTAL DUE:", totLabelX, tY, { width: totValX - totLabelX - 6, align: "right" });
        _doc.text(`$${(grandTotalCents / 100).toFixed(2)}`, totValX, tY, { width: cAmtW, align: "right" });
        const pmtDivY = _doc.y + 22;
        _doc.moveTo(ML, pmtDivY).lineTo(MR, pmtDivY).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
        _doc.lineWidth(1).strokeColor("black");
        _doc.fontSize(8.5).font("Helvetica-Bold").fillColor("#888888").text("PAYMENT INSTRUCTIONS", ML, pmtDivY + 12);
        const pmtBodyY = _doc.y + 4;
        _doc.fontSize(9.5).font("Helvetica").fillColor("#1A1A1A")
          .text("Payment may be made by ACH transfer or check payable to Kernovate Inc.", ML, pmtBodyY, { width: CW })
          .text(`ACH: PNC Bank  |  Routing: ${ACH_ROUTING}  |  Account: ${ACH_ACCOUNT}`, ML, _doc.y)
          .text("107 Caroline St, Bloomington, IL 61701", ML, _doc.y)
          .text(`Net 30 — payment due ${_customDueDateDisplay}`, ML, _doc.y);
        if (_customPayUrl) {
          _doc.moveDown(0.4);
          _doc.fontSize(9.5).font("Helvetica-Bold").fillColor("#1A1A1A").text("Pay online: ", ML, _doc.y, { continued: true });
          _doc.font("Helvetica").fillColor("#1a5ca8").text(_customPayUrl, { link: _customPayUrl, underline: true, width: CW });
          _doc.fillColor("#1A1A1A");
        }
        const footerDivY = _doc.y + 18;
        _doc.moveTo(ML, footerDivY).lineTo(MR, footerDivY).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
        _doc.lineWidth(1).strokeColor("black");
        const footY = footerDivY + 12, footColW = 220;
        _doc.fontSize(8.5).font("Helvetica-Bold").fillColor("#888888");
        _doc.text("REMIT PAYMENT TO", ML, footY);
        _doc.text("QUESTIONS?", ML + footColW + 20, footY);
        const footBodyY = footY + 13;
        _doc.fontSize(9.5).font("Helvetica").fillColor("#1A1A1A");
        _doc.text("Kernovate Inc.", ML, footBodyY);
        _doc.text("107 Caroline St, Bloomington, IL 61701", ML, _doc.y, { width: footColW });
        _doc.text(`ACH: PNC Bank  |  Routing: ${ACH_ROUTING}`, ML, _doc.y, { width: footColW });
        _doc.text(`Account: ${ACH_ACCOUNT}`, ML, _doc.y, { width: footColW });
        _doc.text("daniel.kern@kernovate.com", ML + footColW + 20, footBodyY);
        _doc.text("kernovate.com", ML + footColW + 20, _doc.y);
        const legalY = _doc.y + 18;
        _doc.moveTo(ML, legalY).lineTo(MR, legalY).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
        _doc.fontSize(8).font("Helvetica").fillColor("#777777").text("Kernovate Inc. is a 501(c)(3) nonprofit organization. EIN: 41-2681068  |  Bloomington, IL", ML, legalY + 8, { width: CW, align: "center" });
        _doc.end();
      });

      // Send branded invoice email with PDF attached
      const _customLineRows = parsedItems.map(item =>
        `<tr><td style="padding: 10px 16px; font-size: 14px; color: #333333; border-bottom: 1px solid #eeeeee;">${item.description}</td><td style="padding: 10px 16px; font-size: 14px; color: #333333; text-align: right; border-bottom: 1px solid #eeeeee;">${item.quantity}</td><td style="padding: 10px 16px; font-size: 14px; color: #333333; text-align: right; border-bottom: 1px solid #eeeeee;">$${(item.totalCents / 100).toFixed(2)}</td></tr>`
      ).join("");
      sendBrandedInvoiceEmail({
        to: billingEmail,
        recipientName: clientName,
        invoiceNumber: _customInvoiceNumber,
        totalDisplay: `$${(grandTotalCents / 100).toFixed(2)}`,
        dueDateDisplay: _customDueDateDisplay,
        payLink: _customPayUrl,
        lineRows: _customLineRows,
        pdfBuffer: _customPdfBuffer,
        pdfFilename: `kernovate-invoice-${_customInvoiceNumber}.pdf`,
        subject: `Invoice ${_customInvoiceNumber} from Kernovate`,
      }).catch(err => console.error("[Invoice] Failed to send custom branded invoice email:", err));

      res.json({
        hostedInvoiceUrl: finalizedInvoice.hosted_invoice_url,
        vendorInvoiceId: vendorInvoice.id,
        invoiceNumber: _customInvoiceNumber,
      });
    } catch (error) {
      console.error("Error creating custom invoice:", error);
      res.status(500).json({ message: "Failed to create custom invoice" });
    }
  });

  // GET /api/billing/vendors/invoices — list all generated vendor invoices
  app.get("/api/billing/vendors/invoices", isAuthenticated, async (req, res) => {
    try {
      const invoices = await storage.getVendorInvoices();
      res.json(invoices);
    } catch (error) {
      console.error("Error fetching vendor invoices:", error);
      res.status(500).json({ message: "Failed to fetch vendor invoices" });
    }
  });

  // GET /api/billing/vendors/invoices/:id/pdf — re-generate PDF for any vendor invoice
  app.get("/api/billing/vendors/invoices/:id/pdf", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const inv = await storage.getVendorInvoiceById(id);
      if (!inv) return res.status(404).json({ message: "Invoice not found" });

      // Re-derive piece counts from stored batchIds
      const allIntakes = await storage.getWarehouseIntakes();
      const batchIdSet = new Set<number>((inv.batchIds || []).map(Number));
      const intakes = allIntakes.filter(i => batchIdSet.has(i.id));

      let totalMattresses = 0, totalBoxSprings = 0, totalAppliances = 0, totalGrills = 0, totalCustom = 0;
      for (const intake of intakes) {
        totalMattresses += (intake.mattressTwin || 0) + (intake.mattressFull || 0) + (intake.mattressQueen || 0) + (intake.mattressKing || 0);
        totalBoxSprings += (intake.boxspringTwin || 0) + (intake.boxspringFull || 0) + (intake.boxspringQueen || 0) + (intake.boxspringKing || 0);
        totalAppliances += (intake.appliance || 0);
        totalGrills += (intake.grill || 0);
        totalCustom += (intake.custom || 0);
      }
      let totalPieces = totalMattresses + totalBoxSprings + totalAppliances + totalGrills + totalCustom;
      if (totalPieces === 0) {
        const bd = inv.pieceCountBreakdown as Record<string, number> | null;
        totalPieces = bd ? Object.values(bd).reduce((s, n) => s + n, 0) : 0;
      }

      const breakdownParts: string[] = [];
      if (totalMattresses > 0) breakdownParts.push(`${totalMattresses} mattress${totalMattresses !== 1 ? "es" : ""}`);
      if (totalBoxSprings > 0) breakdownParts.push(`${totalBoxSprings} box spring${totalBoxSprings !== 1 ? "s" : ""}`);
      if (totalAppliances > 0) breakdownParts.push(`${totalAppliances} appliance${totalAppliances !== 1 ? "s" : ""}`);
      if (totalGrills > 0) breakdownParts.push(`${totalGrills} grill${totalGrills !== 1 ? "s" : ""}`);
      if (totalCustom > 0) breakdownParts.push(`${totalCustom} other item${totalCustom !== 1 ? "s" : ""}`);
      const breakdownDesc = breakdownParts.join(" + ") || "assorted items";

      const totalAmount = inv.totalAmount;
      const totalDollars = totalAmount / 100;
      const invoiceYear = inv.createdAt ? new Date(inv.createdAt).getFullYear() : new Date().getFullYear();
      const invoiceNumber = `INV-${invoiceYear}-${String(inv.id).padStart(4, "0")}`;

      const fmt = (dateStr: string | undefined | null, fallbackNow = true) => {
        if (dateStr) {
          const d = new Date(dateStr + "T00:00:00");
          return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
        }
        return fallbackNow ? new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : null;
      };

      const invoiceDateDisplay = fmt(inv.billingPeriodStart);
      const serviceDateDisplay = fmt(inv.serviceDate, false);
      const dueDate = inv.billingPeriodStart ? new Date(inv.billingPeriodStart + "T00:00:00") : new Date();
      dueDate.setDate(dueDate.getDate() + 30);
      const dueDateDisplay = dueDate.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

      const logoPath = path.join(process.cwd(), "client", "public", "logo.png");
      if (!fs.existsSync(logoPath)) return res.status(500).json({ message: "Logo file not found" });

      const breakdownMeta = inv.pieceCountBreakdown as any;
      if (breakdownMeta?.type === "custom") {
        // ── Custom Invoice: arbitrary line items ──────────────────────────────
        const customLineItems: { description: string; quantity: number; unitPriceCents: number; totalCents: number }[] =
          breakdownMeta.lineItems || [];
        const paymentUrl = inv.hostedInvoiceUrl ?? "";
        const lineTotal = customLineItems.reduce((s: number, i: any) => s + i.totalCents, 0);
        const depositCents = inv.depositPaidCents ?? 0;
        const grandTotalCents = lineTotal - depositCents;

        const doc = new PDFDocument({ margin: 50, size: "letter" });
        const chunks: Buffer[] = [];
        doc.on("data", (chunk: Buffer) => chunks.push(chunk));
        doc.on("end", () => {
          const pdfBuffer = Buffer.concat(chunks);
          res.setHeader("Content-Type", "application/pdf");
          res.setHeader("Content-Disposition", `attachment; filename="kernovate-invoice-${invoiceNumber}.pdf"`);
          res.setHeader("Content-Length", pdfBuffer.length);
          res.status(200).send(pdfBuffer);
        });

        const ML = 50, MR = 545, CW = 495, RCX = 340, RCW = MR - RCX;
        const hTop = 50;
        doc.image(logoPath, ML, hTop, { width: 130 });
        doc.fontSize(24).font("Helvetica-Bold").fillColor("#1B2A4A").text("INVOICE", RCX, hTop, { width: RCW, align: "right" });
        doc.fontSize(9.5).font("Helvetica").fillColor("#333333");
        const metaY = hTop + 32;
        doc.text(`Invoice #: ${invoiceNumber}`, RCX, metaY, { width: RCW, align: "right" });
        doc.text(`Invoice Date: ${invoiceDateDisplay}`, RCX, doc.y, { width: RCW, align: "right" });
        doc.text(`Due Date: ${dueDateDisplay}`, RCX, doc.y, { width: RCW, align: "right" });

        doc.y = hTop + 95;
        doc.fontSize(13).font("Helvetica-Bold").fillColor("#1B2A4A").text("Kernovate Inc.", ML, doc.y);
        doc.fontSize(9.5).font("Helvetica").fillColor("#444444")
          .text("Mattress Recycling & BEDS Program", ML, doc.y)
          .text("107 Caroline St, Bloomington, IL 61701", ML, doc.y)
          .text("309-846-1070  |  daniel.kern@kernovate.com", ML, doc.y)
          .text("EIN: 41-2681068", ML, doc.y);

        const divY1 = doc.y + 10;
        doc.moveTo(ML, divY1).lineTo(MR, divY1).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
        doc.lineWidth(1).strokeColor("black");

        const twoColTop = divY1 + 14;
        doc.fontSize(8.5).font("Helvetica-Bold").fillColor("#888888").text("BILL TO", ML, twoColTop);
        const billToBodyY = twoColTop + 13;
        doc.fontSize(9.5).font("Helvetica").fillColor("#1A1A1A");
        doc.text(inv.vendorName, ML, billToBodyY, { width: 240 });
        if (inv.billingEmail) doc.text(inv.billingEmail, ML, doc.y);

        const divY2 = doc.y + 14;
        doc.moveTo(ML, divY2).lineTo(MR, divY2).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
        doc.lineWidth(1).strokeColor("black");

        const tblTop = divY2 + 12;
        const cDesc = ML, cQty = 310, cUnit = 390, cAmt = 470;
        const cQtyW = cUnit - cQty, cUnitW = cAmt - cUnit, cAmtW = MR - cAmt;
        doc.fontSize(8.5).font("Helvetica-Bold").fillColor("#888888");
        doc.text("DESCRIPTION", cDesc, tblTop, { width: cQty - cDesc - 4 });
        doc.text("QTY", cQty, tblTop, { width: cQtyW, align: "right" });
        doc.text("UNIT PRICE", cUnit, tblTop, { width: cUnitW, align: "right" });
        doc.text("AMOUNT", cAmt, tblTop, { width: cAmtW, align: "right" });
        const tblHeaderBottom = tblTop + 11;
        doc.moveTo(ML, tblHeaderBottom).lineTo(MR, tblHeaderBottom).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
        doc.lineWidth(1).strokeColor("black");

        let rowY = tblHeaderBottom + 10;
        for (const item of customLineItems) {
          doc.fontSize(9.5).font("Helvetica").fillColor("#1A1A1A");
          doc.text(item.description, cDesc, rowY, { width: cQty - cDesc - 10 });
          const afterDesc = doc.y;
          doc.text(`${item.quantity}`, cQty, rowY, { width: cQtyW, align: "right" });
          doc.text(`$${(item.unitPriceCents / 100).toFixed(2)}`, cUnit, rowY, { width: cUnitW, align: "right" });
          doc.text(`$${(item.totalCents / 100).toFixed(2)}`, cAmt, rowY, { width: cAmtW, align: "right" });
          rowY = Math.max(afterDesc, doc.y) + 6;
        }
        if (depositCents > 0) {
          doc.fontSize(9.5).font("Helvetica").fillColor("#1A1A1A");
          doc.text("Deposit Paid / Credit", cDesc, rowY, { width: cQty - cDesc - 10 });
          doc.text(`-$${(depositCents / 100).toFixed(2)}`, cAmt, rowY, { width: cAmtW, align: "right" });
          rowY = doc.y + 6;
        }

        const totalsY = rowY + 8;
        doc.moveTo(ML, totalsY).lineTo(MR, totalsY).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
        doc.lineWidth(1).strokeColor("black");
        const totLabelX = 380, totValX = cAmt;
        let tY = totalsY + 10;
        doc.fontSize(9.5).font("Helvetica").fillColor("#333333");
        doc.text("Subtotal:", totLabelX, tY, { width: totValX - totLabelX - 6, align: "right" });
        doc.text(`$${(lineTotal / 100).toFixed(2)}`, totValX, tY, { width: cAmtW, align: "right" });
        tY = doc.y + 4;
        doc.text("Tax:", totLabelX, tY, { width: totValX - totLabelX - 6, align: "right" });
        doc.text("$0.00", totValX, tY, { width: cAmtW, align: "right" });
        tY = doc.y + 8;
        doc.moveTo(ML, tY).lineTo(MR, tY).lineWidth(1).strokeColor("#333333").stroke();
        tY += 8;
        doc.fontSize(12).font("Helvetica-Bold").fillColor("#1B2A4A");
        doc.text("TOTAL DUE:", totLabelX, tY, { width: totValX - totLabelX - 6, align: "right" });
        doc.text(`$${(grandTotalCents / 100).toFixed(2)}`, totValX, tY, { width: cAmtW, align: "right" });

        const pmtDivY = doc.y + 22;
        doc.moveTo(ML, pmtDivY).lineTo(MR, pmtDivY).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
        doc.lineWidth(1).strokeColor("black");
        doc.fontSize(8.5).font("Helvetica-Bold").fillColor("#888888").text("PAYMENT INSTRUCTIONS", ML, pmtDivY + 12);
        const pmtBodyY = doc.y + 4;
        doc.fontSize(9.5).font("Helvetica").fillColor("#1A1A1A")
          .text("Payment may be made by ACH transfer or check payable to Kernovate Inc.", ML, pmtBodyY, { width: CW })
          .text(`ACH: PNC Bank  |  Routing: ${ACH_ROUTING}  |  Account: ${ACH_ACCOUNT}`, ML, doc.y)
          .text("107 Caroline St, Bloomington, IL 61701", ML, doc.y)
          .text(`Net 30 — payment due ${dueDateDisplay}`, ML, doc.y);
        if (paymentUrl) {
          doc.moveDown(0.4);
          doc.fontSize(9.5).font("Helvetica-Bold").fillColor("#1A1A1A").text("Pay online: ", ML, doc.y, { continued: true });
          doc.font("Helvetica").fillColor("#1a5ca8").text(paymentUrl, { link: paymentUrl, underline: true, width: CW });
          doc.fillColor("#1A1A1A");
        }

        const footerDivY = doc.y + 18;
        doc.moveTo(ML, footerDivY).lineTo(MR, footerDivY).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
        doc.lineWidth(1).strokeColor("black");
        const footY = footerDivY + 12, footColW = 220;
        doc.fontSize(8.5).font("Helvetica-Bold").fillColor("#888888");
        doc.text("REMIT PAYMENT TO", ML, footY);
        doc.text("QUESTIONS?", ML + footColW + 20, footY);
        const footBodyY = footY + 13;
        doc.fontSize(9.5).font("Helvetica").fillColor("#1A1A1A");
        doc.text("Kernovate Inc.", ML, footBodyY);
        doc.text("107 Caroline St, Bloomington, IL 61701", ML, doc.y, { width: footColW });
        doc.text(`ACH: PNC Bank  |  Routing: ${ACH_ROUTING}`, ML, doc.y, { width: footColW });
        doc.text(`Account: ${ACH_ACCOUNT}`, ML, doc.y, { width: footColW });
        doc.text("daniel.kern@kernovate.com", ML + footColW + 20, footBodyY);
        doc.text("kernovate.com", ML + footColW + 20, doc.y);

        const legalY = doc.y + 18;
        doc.moveTo(ML, legalY).lineTo(MR, legalY).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
        doc.fontSize(8).font("Helvetica").fillColor("#777777")
          .text("Kernovate Inc. is a 501(c)(3) nonprofit organization. EIN: 41-2681068  |  Bloomington, IL",
            ML, legalY + 8, { width: CW, align: "center" });
        doc.end();
        return;
      }

      if (inv.vendorName === "wm") {
        // ── WM invoice: Stripe pay button + QR code ──────────────────────────
        const paymentUrl = inv.hostedInvoiceUrl ?? "";
        const ratePerPieceCents = totalPieces > 0 ? totalAmount / totalPieces : 1500;
        const rateDisplay = `$${(ratePerPieceCents / 100).toFixed(2)}`;
        const lineDesc = "Mattress & Appliance Recycling — Load Intake";

        let qrBuffer: Buffer | null = null;
        if (paymentUrl) {
          qrBuffer = await QRCode.toBuffer(paymentUrl, { type: "png", width: 100, margin: 1 });
        }

        const doc = new PDFDocument({ margin: 50, size: "letter" });
        const chunks: Buffer[] = [];
        doc.on("data", (chunk: Buffer) => chunks.push(chunk));
        doc.on("end", () => {
          const pdfBuffer = Buffer.concat(chunks);
          res.setHeader("Content-Type", "application/pdf");
          res.setHeader("Content-Disposition", `attachment; filename="kernovate-invoice-${invoiceNumber}.pdf"`);
          res.setHeader("Content-Length", pdfBuffer.length);
          res.status(200).send(pdfBuffer);
        });

        const ML = 50, MR = 545, CW = 495, RCX = 340, RCW = MR - RCX;
        const hTop = 50;
        doc.image(logoPath, ML, hTop, { width: 130 });
        doc.fontSize(24).font("Helvetica-Bold").fillColor("#1B2A4A").text("INVOICE", RCX, hTop, { width: RCW, align: "right" });
        doc.fontSize(9.5).font("Helvetica").fillColor("#333333");
        const metaY = hTop + 32;
        doc.text(`Invoice #: ${invoiceNumber}`, RCX, metaY, { width: RCW, align: "right" });
        doc.text(`Invoice Date: ${invoiceDateDisplay}`, RCX, doc.y, { width: RCW, align: "right" });
        if (serviceDateDisplay) doc.text(`Service Date: ${serviceDateDisplay}`, RCX, doc.y, { width: RCW, align: "right" });
        doc.text(`Due Date: ${dueDateDisplay}`, RCX, doc.y, { width: RCW, align: "right" });

        doc.y = hTop + 95;
        doc.fontSize(13).font("Helvetica-Bold").fillColor("#1B2A4A").text("Kernovate Inc.", ML, doc.y);
        doc.fontSize(9.5).font("Helvetica").fillColor("#444444")
          .text("Mattress Recycling & BEDS Program", ML, doc.y)
          .text("107 Caroline St, Bloomington, IL 61701", ML, doc.y)
          .text("info@kernovate.com  |  kernovate.com", ML, doc.y)
          .text("EIN: 41-2681068", ML, doc.y);

        const divY1 = doc.y + 10;
        doc.moveTo(ML, divY1).lineTo(MR, divY1).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
        doc.lineWidth(1).strokeColor("black");

        const billToX = ML, loadRefX = 310, twoColTop = divY1 + 14;
        doc.fontSize(8.5).font("Helvetica-Bold").fillColor("#888888")
          .text("BILL TO", billToX, twoColTop)
          .text("LOAD REFERENCE", loadRefX, twoColTop);

        const billToBodyY = twoColTop + 13;
        doc.fontSize(9.5).font("Helvetica").fillColor("#1A1A1A");
        if (inv.contactName) doc.text(inv.contactName, billToX, billToBodyY);
        if (inv.contactTitle) doc.text(inv.contactTitle, billToX, doc.y, { width: 240 });
        doc.text("Waste Management Recycle America", billToX, inv.contactName || inv.contactTitle ? doc.y : billToBodyY, { width: 240 });
        if (inv.billingEmail) doc.text(inv.billingEmail, billToX, doc.y);
        if (inv.contactPhone) doc.text(inv.contactPhone, billToX, doc.y);
        const billToBottom = doc.y;

        doc.fontSize(9.5).font("Helvetica").fillColor("#1A1A1A");
        let lrY = billToBodyY;
        if (inv.bol) { doc.text(`BOL #: ${inv.bol}`, loadRefX, lrY, { width: 230 }); lrY = doc.y; }
        if (inv.loadId) { doc.text(`Load ID: ${inv.loadId}`, loadRefX, lrY, { width: 230 }); lrY = doc.y; }
        if (inv.carrier) { doc.text(`Carrier: ${inv.carrier}`, loadRefX, lrY, { width: 230 }); lrY = doc.y; }
        if (inv.origin) {
          const originLines = inv.origin.trim().split("\n");
          doc.text(`Origin: ${originLines[0]}`, loadRefX, lrY, { width: 230 });
          for (let i = 1; i < originLines.length; i++) doc.text(originLines[i], loadRefX, doc.y, { width: 230 });
        }
        const loadRefBottom = doc.y;

        const divY2 = Math.max(billToBottom, loadRefBottom) + 14;
        doc.moveTo(ML, divY2).lineTo(MR, divY2).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
        doc.lineWidth(1).strokeColor("black");

        const tblTop = divY2 + 12;
        const cDesc = ML, cQty = 320, cUnit = 400, cAmt = 470;
        const cQtyW = cUnit - cQty, cUnitW = cAmt - cUnit, cAmtW = MR - cAmt;

        doc.fontSize(8.5).font("Helvetica-Bold").fillColor("#888888");
        doc.text("DESCRIPTION", cDesc, tblTop, { width: cQty - cDesc - 4 });
        doc.text("QTY", cQty, tblTop, { width: cQtyW, align: "right" });
        doc.text("UNIT PRICE", cUnit, tblTop, { width: cUnitW, align: "right" });
        doc.text("AMOUNT", cAmt, tblTop, { width: cAmtW, align: "right" });
        const tblHeaderBottom = tblTop + 11;
        doc.moveTo(ML, tblHeaderBottom).lineTo(MR, tblHeaderBottom).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
        doc.lineWidth(1).strokeColor("black");

        const rowTop = tblHeaderBottom + 10;
        doc.fontSize(10).font("Helvetica-Bold").fillColor("#1A1A1A");
        doc.text(lineDesc, cDesc, rowTop, { width: cQty - cDesc - 10 });
        const rowSubY = doc.y + 2;
        doc.fontSize(9).font("Helvetica").fillColor("#555555");
        doc.text(`${breakdownDesc} received at Kernovate facility`, cDesc, rowSubY, { width: cQty - cDesc - 10 });
        const descBottom = doc.y;

        doc.fontSize(10).font("Helvetica").fillColor("#1A1A1A");
        doc.text(`${totalPieces}`, cQty, rowTop, { width: cQtyW, align: "right" });
        doc.text(rateDisplay, cUnit, rowTop, { width: cUnitW, align: "right" });
        doc.text(`$${totalDollars.toFixed(2)}`, cAmt, rowTop, { width: cAmtW, align: "right" });

        const totalsY = Math.max(descBottom, doc.y) + 18;
        doc.moveTo(ML, totalsY).lineTo(MR, totalsY).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
        doc.lineWidth(1).strokeColor("black");

        const totLabelX = 380, totValX = cAmt;
        let tY = totalsY + 10;
        doc.fontSize(9.5).font("Helvetica").fillColor("#333333");
        doc.text("Subtotal:", totLabelX, tY, { width: totValX - totLabelX - 6, align: "right" });
        doc.text(`$${totalDollars.toFixed(2)}`, totValX, tY, { width: cAmtW, align: "right" });
        tY = doc.y + 4;
        doc.text("Tax:", totLabelX, tY, { width: totValX - totLabelX - 6, align: "right" });
        doc.text("$0.00", totValX, tY, { width: cAmtW, align: "right" });
        tY = doc.y + 8;
        doc.moveTo(ML, tY).lineTo(MR, tY).lineWidth(1).strokeColor("#333333").stroke();
        tY += 8;
        doc.fontSize(12).font("Helvetica-Bold").fillColor("#1B2A4A");
        doc.text("TOTAL DUE:", totLabelX, tY, { width: totValX - totLabelX - 6, align: "right" });
        doc.text(`$${totalDollars.toFixed(2)}`, totValX, tY, { width: cAmtW, align: "right" });

        if (paymentUrl) {
          const btnY = doc.y + 22;
          const btnX = ML, btnW = 180, btnH = 28;
          doc.save().roundedRect(btnX, btnY, btnW, btnH, 5).fillColor("#16a34a").fill().restore();
          doc.font("Helvetica-Bold").fontSize(10.5).fillColor("white")
            .text("Pay Invoice Online", btnX, btnY + 8, { width: btnW, align: "center", link: paymentUrl });
          doc.fillColor("black");
          if (qrBuffer) doc.image(qrBuffer, btnX + btnW + 16, btnY - 4, { width: 90, height: 90 });
          doc.y = btnY + (qrBuffer ? 96 : btnH + 10);
        }

        const footerDivY = doc.y + 18;
        doc.moveTo(ML, footerDivY).lineTo(MR, footerDivY).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
        doc.lineWidth(1).strokeColor("black");
        const footY = footerDivY + 12, footColW = 220;
        doc.fontSize(8.5).font("Helvetica-Bold").fillColor("#888888");
        doc.text("REMIT PAYMENT TO", ML, footY);
        doc.text("QUESTIONS?", ML + footColW + 20, footY);
        const footBodyY = footY + 13;
        doc.fontSize(9.5).font("Helvetica").fillColor("#1A1A1A");
        doc.text("Kernovate Inc.", ML, footBodyY);
        doc.text("Make checks payable to Kernovate Inc.", ML, doc.y, { width: footColW });
        doc.text("info@kernovate.com", ML + footColW + 20, footBodyY);
        doc.text("kernovate.com", ML + footColW + 20, doc.y);

        const legalY = doc.y + 18;
        doc.moveTo(ML, legalY).lineTo(MR, legalY).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
        doc.fontSize(8).font("Helvetica").fillColor("#777777")
          .text("Kernovate Inc. is a 501(c)(3) nonprofit organization. EIN: 41-2681068  |  Mattress Recycling & BEDS Program  |  Bloomington, IL",
            ML, legalY + 8, { width: CW, align: "center" });

        doc.end();
      } else {
        // ── Non-WM invoice: ACH/check payment instructions ──────────────────
        const allSources = await storage.getAllWarehouseSources();
        const sourceRecord = allSources.find(s => s.name === inv.vendorName);
        const ratePerPieceCents = sourceRecord
          ? sourceRecord.billingRate * 100
          : totalPieces > 0 ? Math.round(inv.totalAmount / totalPieces) : 0;
        const rateDisplay = `$${(ratePerPieceCents / 100).toFixed(2)}`;
        const piecesAmountCents = totalPieces * ratePerPieceCents;
        const plasticBagFeeCents = inv.plasticBagFeeCents ?? 0;
        const depositPaidCents = inv.depositPaidCents ?? 0;
        const vendorLabel = sourceRecord?.label ?? inv.vendorName;

        const doc = new PDFDocument({ margin: 50, size: "letter" });
        const chunks: Buffer[] = [];
        doc.on("data", (chunk: Buffer) => chunks.push(chunk));
        doc.on("end", () => {
          const pdfBuffer = Buffer.concat(chunks);
          res.setHeader("Content-Type", "application/pdf");
          res.setHeader("Content-Disposition", `attachment; filename="kernovate-invoice-${invoiceNumber}.pdf"`);
          res.setHeader("Content-Length", pdfBuffer.length);
          res.status(200).send(pdfBuffer);
        });

        const ML = 50, MR = 545, CW = 495, RCX = 340, RCW = MR - RCX;
        const hTop = 50;

        doc.image(logoPath, ML, hTop, { width: 130 });
        doc.fontSize(24).font("Helvetica-Bold").fillColor("#1B2A4A").text("INVOICE", RCX, hTop, { width: RCW, align: "right" });
        doc.fontSize(9.5).font("Helvetica").fillColor("#333333");
        const metaY = hTop + 32;
        doc.text(`Invoice #: ${invoiceNumber}`, RCX, metaY, { width: RCW, align: "right" });
        doc.text(`Invoice Date: ${invoiceDateDisplay}`, RCX, doc.y, { width: RCW, align: "right" });
        if (serviceDateDisplay) doc.text(`Service Date: ${serviceDateDisplay}`, RCX, doc.y, { width: RCW, align: "right" });
        doc.text(`Due Date: ${dueDateDisplay}`, RCX, doc.y, { width: RCW, align: "right" });

        doc.y = hTop + 95;
        doc.fontSize(13).font("Helvetica-Bold").fillColor("#1B2A4A").text("Kernovate Inc.", ML, doc.y);
        doc.fontSize(9.5).font("Helvetica").fillColor("#444444")
          .text("Mattress Recycling & BEDS Program", ML, doc.y)
          .text("107 Caroline St, Bloomington, IL 61701", ML, doc.y)
          .text("309-846-1070  |  daniel.kern@kernovate.com", ML, doc.y)
          .text("EIN: 41-2681068", ML, doc.y);

        const divY1 = doc.y + 10;
        doc.moveTo(ML, divY1).lineTo(MR, divY1).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
        doc.lineWidth(1).strokeColor("black");

        const billToX = ML, loadRefX = 310, twoColTop = divY1 + 14;
        doc.fontSize(8.5).font("Helvetica-Bold").fillColor("#888888")
          .text("BILL TO", billToX, twoColTop)
          .text("REFERENCE", loadRefX, twoColTop);

        const billToBodyY = twoColTop + 13;
        doc.fontSize(9.5).font("Helvetica").fillColor("#1A1A1A");
        const hasContact = inv.contactName || inv.contactTitle;
        if (inv.contactName) doc.text(inv.contactName, billToX, billToBodyY);
        if (inv.contactTitle) doc.text(inv.contactTitle, billToX, doc.y, { width: 240 });
        doc.text(vendorLabel, billToX, hasContact ? doc.y : billToBodyY, { width: 240 });
        if (inv.billingEmail) doc.text(inv.billingEmail, billToX, doc.y);
        if (inv.contactPhone) doc.text(inv.contactPhone, billToX, doc.y);
        const billToBottom = doc.y;

        doc.fontSize(9.5).font("Helvetica").fillColor("#1A1A1A");
        let lrY = billToBodyY;
        if (inv.bol) { doc.text(`BOL #: ${inv.bol}`, loadRefX, lrY, { width: 230 }); lrY = doc.y; }
        if (inv.loadId) { doc.text(`Load ID: ${inv.loadId}`, loadRefX, lrY, { width: 230 }); lrY = doc.y; }
        if (inv.carrier) { doc.text(`Carrier: ${inv.carrier}`, loadRefX, lrY, { width: 230 }); lrY = doc.y; }
        if (inv.origin) {
          const originLines = inv.origin.trim().split("\n");
          doc.text(`Origin: ${originLines[0]}`, loadRefX, lrY, { width: 230 });
          for (let i = 1; i < originLines.length; i++) doc.text(originLines[i], loadRefX, doc.y, { width: 230 });
        }
        const loadRefBottom = doc.y;

        const divY2 = Math.max(billToBottom, loadRefBottom) + 14;
        doc.moveTo(ML, divY2).lineTo(MR, divY2).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
        doc.lineWidth(1).strokeColor("black");

        const tblTop = divY2 + 12;
        const cDesc = ML, cQty = 320, cUnit = 400, cAmt = 470;
        const cQtyW = cUnit - cQty, cUnitW = cAmt - cUnit, cAmtW = MR - cAmt;

        doc.fontSize(8.5).font("Helvetica-Bold").fillColor("#888888");
        doc.text("DESCRIPTION", cDesc, tblTop, { width: cQty - cDesc - 4 });
        doc.text("QTY", cQty, tblTop, { width: cQtyW, align: "right" });
        doc.text("UNIT PRICE", cUnit, tblTop, { width: cUnitW, align: "right" });
        doc.text("AMOUNT", cAmt, tblTop, { width: cAmtW, align: "right" });
        const tblHeaderBottom = tblTop + 11;
        doc.moveTo(ML, tblHeaderBottom).lineTo(MR, tblHeaderBottom).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
        doc.lineWidth(1).strokeColor("black");

        const pdfLineItems: Array<{ desc: string; sub?: string; qty?: number; unit?: string; amount: number }> = [];
        if (totalPieces > 0) {
          pdfLineItems.push({
            desc: "Mattresses Recycled",
            sub: `${totalPieces} piece${totalPieces !== 1 ? "s" : ""} received at Kernovate facility`,
            qty: totalPieces,
            unit: rateDisplay,
            amount: piecesAmountCents,
          });
        }
        if (plasticBagFeeCents > 0) {
          pdfLineItems.push({ desc: "Plastic Bag Disposal", sub: "Flat rate", amount: plasticBagFeeCents });
        }

        let currentRowY = tblHeaderBottom + 10;
        for (const item of pdfLineItems) {
          doc.fontSize(10).font("Helvetica-Bold").fillColor(item.amount < 0 ? "#1a5ca8" : "#1A1A1A");
          doc.text(item.desc, cDesc, currentRowY, { width: cQty - cDesc - 10 });
          if (item.sub) {
            doc.fontSize(9).font("Helvetica").fillColor("#555555");
            doc.text(item.sub, cDesc, doc.y + 2, { width: cQty - cDesc - 10 });
          }
          const rowBottom = doc.y;
          if (item.qty !== undefined) {
            doc.fontSize(10).font("Helvetica").fillColor("#1A1A1A");
            doc.text(`${item.qty}`, cQty, currentRowY, { width: cQtyW, align: "right" });
          }
          if (item.unit) {
            doc.fontSize(10).font("Helvetica").fillColor("#1A1A1A");
            doc.text(item.unit, cUnit, currentRowY, { width: cUnitW, align: "right" });
          }
          doc.fontSize(10).font("Helvetica").fillColor(item.amount < 0 ? "#1a5ca8" : "#1A1A1A");
          doc.text(
            item.amount < 0
              ? `($${Math.abs(item.amount / 100).toFixed(2)})`
              : `$${(item.amount / 100).toFixed(2)}`,
            cAmt, currentRowY, { width: cAmtW, align: "right" }
          );
          currentRowY = Math.max(rowBottom, doc.y) + 8;
          doc.moveTo(ML, currentRowY).lineTo(MR, currentRowY).lineWidth(0.25).strokeColor("#EEEEEE").stroke();
          currentRowY += 8;
          doc.lineWidth(1).strokeColor("black");
        }

        const totalsY = currentRowY + 4;
        doc.moveTo(ML, totalsY).lineTo(MR, totalsY).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
        doc.lineWidth(1).strokeColor("black");
        const totLabelX = 380, totValX = cAmt;
        let tY = totalsY + 10;
        doc.fontSize(9.5).font("Helvetica").fillColor("#333333");
        const subtotalCents = piecesAmountCents + plasticBagFeeCents;
        doc.text("Subtotal:", totLabelX, tY, { width: totValX - totLabelX - 6, align: "right" });
        doc.text(`$${(subtotalCents / 100).toFixed(2)}`, totValX, tY, { width: cAmtW, align: "right" });
        if (depositPaidCents > 0) {
          tY = doc.y + 4;
          doc.text("Deposit Credit:", totLabelX, tY, { width: totValX - totLabelX - 6, align: "right" });
          doc.fillColor("#1a5ca8").text(`($${(Math.round(depositPaidCents) / 100).toFixed(2)})`, totValX, tY, { width: cAmtW, align: "right" });
          doc.fillColor("#333333");
        }
        tY = doc.y + 8;
        doc.moveTo(ML, tY).lineTo(MR, tY).lineWidth(1).strokeColor("#333333").stroke();
        tY += 8;
        doc.fontSize(12).font("Helvetica-Bold").fillColor("#1B2A4A");
        doc.text("TOTAL DUE:", totLabelX, tY, { width: totValX - totLabelX - 6, align: "right" });
        doc.text(`$${(Math.round(inv.totalAmount) / 100).toFixed(2)}`, totValX, tY, { width: cAmtW, align: "right" });

        // ACH/check payment instructions — no Stripe button for non-WM
        const pmtDivY = doc.y + 22;
        doc.moveTo(ML, pmtDivY).lineTo(MR, pmtDivY).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
        doc.lineWidth(1).strokeColor("black");
        doc.fontSize(8.5).font("Helvetica-Bold").fillColor("#888888").text("PAYMENT INSTRUCTIONS", ML, pmtDivY + 12);
        const pmtBodyY = doc.y + 4;
        doc.fontSize(9.5).font("Helvetica").fillColor("#1A1A1A")
          .text("Payment may be made by ACH transfer or check payable to Kernovate Inc.", ML, pmtBodyY, { width: CW })
          .text(`ACH: PNC Bank  |  Routing: ${ACH_ROUTING}  |  Account: ${ACH_ACCOUNT}`, ML, doc.y)
          .text("107 Caroline St, Bloomington, IL 61701", ML, doc.y)
          .text(`Net 30 — payment due ${dueDateDisplay}`, ML, doc.y);

        const footerDivY = doc.y + 18;
        doc.moveTo(ML, footerDivY).lineTo(MR, footerDivY).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
        doc.lineWidth(1).strokeColor("black");
        const footY = footerDivY + 12, footColW = 220;
        doc.fontSize(8.5).font("Helvetica-Bold").fillColor("#888888");
        doc.text("REMIT PAYMENT TO", ML, footY);
        doc.text("QUESTIONS?", ML + footColW + 20, footY);
        const footBodyY = footY + 13;
        doc.fontSize(9.5).font("Helvetica").fillColor("#1A1A1A");
        doc.text("Kernovate Inc.", ML, footBodyY);
        doc.text("107 Caroline St, Bloomington, IL 61701", ML, doc.y, { width: footColW });
        doc.text(`ACH: PNC Bank  |  Routing: ${ACH_ROUTING}`, ML, doc.y, { width: footColW });
        doc.text(`Account: ${ACH_ACCOUNT}`, ML, doc.y, { width: footColW });
        doc.text("daniel.kern@kernovate.com", ML + footColW + 20, footBodyY);
        doc.text("309-846-1070", ML + footColW + 20, doc.y);

        const legalY = doc.y + 18;
        doc.moveTo(ML, legalY).lineTo(MR, legalY).lineWidth(0.75).strokeColor("#CCCCCC").stroke();
        doc.fontSize(8).font("Helvetica").fillColor("#777777")
          .text("Kernovate Inc. is a 501(c)(3) nonprofit organization. EIN: 41-2681068  |  Mattress Recycling & BEDS Program  |  Bloomington, IL",
            ML, legalY + 8, { width: CW, align: "center" });

        doc.end();
      }
    } catch (error) {
      console.error("Error re-generating invoice PDF:", error);
      res.status(500).json({ message: "Failed to re-generate PDF" });
    }
  });

  type AuthenticatedRequest = Request & { user: { claims: { sub: string; email?: string } } };

  // PATCH /api/admin/invoices/:id — edit a vendor invoice (date, bol, pieces)
  app.patch("/api/admin/invoices/:id", isAuthenticated, async (req: any, res) => {
    const authReq = req as AuthenticatedRequest;
    try {
      const id = parseInt(authReq.params.id);
      const { pieces, bol, invoiceDate, plasticBagFee, depositPaid } = z.object({
        pieces: z.number().int().min(1),
        bol: z.string().optional(),
        invoiceDate: z.string().optional(),
        plasticBagFee: z.string().optional(),
        depositPaid: z.string().optional(),
      }).parse(authReq.body);

      const invoice = await storage.getVendorInvoiceById(id);
      if (!invoice) return res.status(404).json({ message: "Invoice not found" });

      if (invoice.invoiceStatus === "paid") {
        return res.status(403).json({ message: "Paid invoices cannot be edited" });
      }
      if (invoice.invoiceStatus === "voided") {
        return res.status(403).json({ message: "Voided invoices cannot be edited" });
      }

      // Look up the actual per-piece billing rate from the warehouse source (not derived from
      // totalAmount, which is net of plastic-bag fees and deposit and would give a wrong rate).
      const allSources = await storage.getAllWarehouseSources();
      const sourceRecord = allSources.find(s => s.name === invoice.vendorName);
      const ratePerPieceCents = sourceRecord ? sourceRecord.billingRate * 100 : 1000;
      const newPlasticBagFeeCents = plasticBagFee !== undefined
        ? Math.round(parseFloat(plasticBagFee) * 100)
        : (invoice.plasticBagFeeCents ?? 0);
      const newDepositPaidCents = depositPaid !== undefined
        ? Math.round(parseFloat(depositPaid) * 100)
        : (invoice.depositPaidCents ?? 0);
      const newTotalAmount = Math.round(pieces * ratePerPieceCents) + newPlasticBagFeeCents - newDepositPaidCents;

      let newStripeInvoiceId = invoice.stripeInvoiceId;
      let newHostedInvoiceUrl = invoice.hostedInvoiceUrl;
      let newInvoiceStatus = invoice.invoiceStatus;

      if (invoice.stripeInvoiceId) {
        const stripe = await getUncachableStripeClient();
        const stripeInvoice = await stripe.invoices.retrieve(invoice.stripeInvoiceId);
        const stripeStatus = stripeInvoice.status;

        if (stripeStatus === "draft") {
          // Update the single line item on the draft
          const line = stripeInvoice.lines?.data?.[0];
          if (line?.invoice_item) {
            await stripe.invoiceItems.update(line.invoice_item as string, {
              unit_amount: newTotalAmount,
              description: `Total Pieces Recycled — ${pieces} units @ $${(ratePerPieceCents / 100).toFixed(2)}/unit`,
            });
          }
          await stripe.invoices.update(invoice.stripeInvoiceId, {
            metadata: { ...(stripeInvoice.metadata ?? {}), bol: bol ?? "", invoiceDate: invoiceDate ?? "" },
          });
        } else if (stripeStatus === "open" || stripeStatus === "uncollectible") {
          // Void the existing invoice, create a fresh one
          await stripe.invoices.voidInvoice(invoice.stripeInvoiceId);
          const customerId = typeof stripeInvoice.customer === "string"
            ? stripeInvoice.customer
            : (stripeInvoice.customer as any)?.id as string;

          await stripe.invoiceItems.create({
            customer: customerId,
            amount: newTotalAmount,
            currency: "usd",
            description: `Total Pieces Recycled — ${pieces} units @ $${(ratePerPieceCents / 100).toFixed(2)}/unit`,
          });
          const newDraft = await stripe.invoices.create({
            customer: customerId,
            collection_method: "send_invoice",
            auto_advance: false,
            days_until_due: 30,
            metadata: { vendor: invoice.vendorName, invoiceDate: invoiceDate ?? "", bol: bol ?? "" },
          });
          const finalized = await stripe.invoices.finalizeInvoice(newDraft.id);
          newStripeInvoiceId = finalized.id;
          newHostedInvoiceUrl = finalized.hosted_invoice_url ?? null;
          newInvoiceStatus = "pending";
        }
      }

      const { contactName: cn, contactTitle: ct, contactPhone: cp, loadId: li, carrier: ca, origin: og, billingEmail: be, serviceDate: sd } = authReq.body;

      const patch: any = {
        totalAmount: newTotalAmount,
        invoiceStatus: newInvoiceStatus,
        stripeInvoiceId: newStripeInvoiceId,
        hostedInvoiceUrl: newHostedInvoiceUrl,
        plasticBagFeeCents: newPlasticBagFeeCents,
        depositPaidCents: newDepositPaidCents,
      };
      if (bol !== undefined) patch.bol = bol;
      if (invoiceDate !== undefined) patch.billingPeriodStart = invoiceDate;
      if (cn !== undefined) patch.contactName = cn || null;
      if (ct !== undefined) patch.contactTitle = ct || null;
      if (cp !== undefined) patch.contactPhone = cp || null;
      if (li !== undefined) patch.loadId = li || null;
      if (ca !== undefined) patch.carrier = ca || null;
      if (og !== undefined) patch.origin = og || null;
      if (be !== undefined) patch.billingEmail = be || null;
      if (sd !== undefined) patch.serviceDate = sd || null;

      const updated = await storage.updateVendorInvoice(id, patch);

      console.log("[audit] invoice.edit", {
        invoiceId: id,
        stripeInvoiceId: invoice.stripeInvoiceId,
        newStripeInvoiceId,
        userId: authReq.user.claims.sub,
        pieces,
        bol,
        invoiceDate,
        before: { totalAmount: invoice.totalAmount, bol: invoice.bol, status: invoice.invoiceStatus },
        after: { totalAmount: newTotalAmount, bol, status: updated?.invoiceStatus },
      });

      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      console.error("Error editing vendor invoice:", err);
      res.status(500).json({ message: "Failed to edit vendor invoice" });
    }
  });

  // POST /api/admin/invoices/:id/reset-pending — force-reset a paid invoice back to pending
  // Used when a void-and-regenerate accidentally auto-charged a customer via Stripe auto_advance.
  app.post("/api/admin/invoices/:id/reset-pending", isAuthenticated, async (req: any, res) => {
    const authReq = req as AuthenticatedRequest;
    try {
      const id = parseInt(authReq.params.id);
      const invoice = await storage.getVendorInvoiceById(id);
      if (!invoice) return res.status(404).json({ message: "Invoice not found" });
      if (invoice.invoiceStatus === "voided") {
        return res.status(403).json({ message: "Voided invoices cannot be reset" });
      }
      const updated = await storage.updateVendorInvoice(id, {
        invoiceStatus: "pending",
        stripeInvoiceId: null,
        hostedInvoiceUrl: null,
      });
      console.log("[audit] invoice.reset-pending", {
        invoiceId: id,
        previousStatus: invoice.invoiceStatus,
        previousStripeInvoiceId: invoice.stripeInvoiceId,
        userId: authReq.user.claims.sub,
      });
      res.json(updated);
    } catch (err) {
      console.error("Error resetting vendor invoice:", err);
      res.status(500).json({ message: "Failed to reset vendor invoice" });
    }
  });

  // DELETE /api/admin/invoices/:id — delete or void a vendor invoice
  app.delete("/api/admin/invoices/:id", isAuthenticated, async (req: any, res) => {
    const authReq = req as AuthenticatedRequest;
    try {
      const id = parseInt(authReq.params.id);
      const invoice = await storage.getVendorInvoiceById(id);
      if (!invoice) return res.status(404).json({ message: "Invoice not found" });

      if (invoice.invoiceStatus === "paid") {
        return res.status(403).json({ message: "Paid invoices cannot be deleted. Create a credit note to refund." });
      }

      if (invoice.invoiceStatus === "voided") {
        // Already voided — no-op, just acknowledge
        console.log("[audit] invoice.delete.noop_already_voided", { invoiceId: id, userId: authReq.user.claims.sub });
        return res.json({ success: true, action: "already_voided" });
      }

      let action = "deleted";
      if (invoice.stripeInvoiceId) {
        const stripe = await getUncachableStripeClient();
        const stripeInvoice = await stripe.invoices.retrieve(invoice.stripeInvoiceId);
        const stripeStatus = stripeInvoice.status;

        if (stripeStatus === "draft") {
          await (stripe.invoices as any).del(invoice.stripeInvoiceId);
          await storage.deleteVendorInvoice(id);
          action = "deleted";
        } else if (stripeStatus === "open" || stripeStatus === "uncollectible") {
          await stripe.invoices.voidInvoice(invoice.stripeInvoiceId);
          await storage.updateVendorInvoice(id, { invoiceStatus: "voided" });
          action = "voided";
        } else if (stripeStatus === "void") {
          // Already voided in Stripe, sync DB
          await storage.updateVendorInvoice(id, { invoiceStatus: "voided" });
          action = "synced_voided";
        } else {
          await storage.deleteVendorInvoice(id);
          action = "deleted";
        }
      } else {
        await storage.deleteVendorInvoice(id);
        action = "deleted";
      }

      console.log("[audit] invoice.delete", {
        invoiceId: id,
        stripeInvoiceId: invoice.stripeInvoiceId,
        userId: authReq.user.claims.sub,
        invoiceStatus: invoice.invoiceStatus,
        action,
      });

      res.json({ success: true, action });
    } catch (err) {
      console.error("Error deleting vendor invoice:", err);
      res.status(500).json({ message: "Failed to delete vendor invoice" });
    }
  });

  // ==========================================
  // UNIFIED CALENDAR ENDPOINT
  // ==========================================
  app.get("/api/calendar/unified", isAuthenticated, async (req, res) => {
    try {
      const [pickups, referrals, intakePickups] = await Promise.all([
        storage.getPickupRequests(),
        storage.getAgencyReferrals(),
        storage.getPickupsWithItems(),
      ]);

      // Map scheduledWindow → a specific start time the calendar can parse
      function windowToTime(window: string): string {
        if (window === "afternoon") return "1:00 PM";
        if (window === "morning" || window === "anytime") return "9:00 AM";
        return window; // specific time string like "9:30 AM"
      }

      const events = [
        ...pickups.map(p => {
          const isDropOff = p.serviceType === "dropoff";
          return {
            id: `pickup-${p.id}`,
            type: (isDropOff ? "dropoff" : "recycling") as string,
            title: isDropOff ? `DROP-OFF: ${p.fullName}` : `Pickup: ${p.fullName}`,
            date: p.scheduledDate,
            time: p.scheduledTime,
            status: p.status,
            address: `${p.address1}, ${p.city}, ${p.state} ${p.zip}`,
            confirmationNumber: p.confirmationNumber,
            details: p,
          };
        }),
        ...referrals.map(r => {
          const isWarehousePickup = r.fulfillmentType === "warehouse_pickup";
          return {
            id: `referral-${r.id}`,
            type: (isWarehousePickup ? "agency_pickup" : "delivery") as string,
            title: isWarehousePickup ? `AGENCY PICKUP: ${r.agencyName}` : `Delivery: ${r.clientName} (${r.agencyName})`,
            date: r.scheduledDate,
            time: r.scheduledTime,
            status: r.status,
            address: isWarehousePickup ? "Kernovate Warehouse" : `${r.address1}, ${r.city}, ${r.state} ${r.zip}`,
            confirmationNumber: r.confirmationNumber,
            details: r,
          };
        }),
        // Manual intake pickups — normalized to match what CalendarTab expects
        ...intakePickups.map(p => {
          const timeStr = windowToTime(p.scheduledWindow);
          const windowLabel =
            p.scheduledWindow === "morning" ? "Morning" :
            p.scheduledWindow === "afternoon" ? "Afternoon" : "Anytime";
          return {
            id: `intake-${p.id}`,
            type: "recycling" as string,
            title: `INT: ${p.customerName} (${p.items.length} item${p.items.length !== 1 ? "s" : ""})`,
            date: p.scheduledDate,
            time: timeStr,
            status: p.status,
            address: `${p.pickupAddressLine1}, ${p.pickupCity}, ${p.pickupState} ${p.pickupZip}`,
            confirmationNumber: `INT-${String(p.id).padStart(5, "0")}`,
            details: {
              fullName: p.customerName,
              email: p.customerEmail ?? "",
              phone: p.customerPhone,
              amount: parseFloat(p.totalAmount),
              paymentStatus: p.paymentMethod === "waived" ? "waived" : "pending",
              address1: p.pickupAddressLine1,
              address2: p.pickupAddressLine2 ?? "",
              city: p.pickupCity,
              state: p.pickupState,
              zip: p.pickupZip,
              scheduledWindow: windowLabel,
              source: p.source,
              notes: p.pickupNotes ?? "",
              internalNotes: p.internalNotes ?? "",
              items: p.items,
            },
          };
        }),
      ].sort((a, b) => {
        const dateComp = a.date.localeCompare(b.date);
        if (dateComp !== 0) return dateComp;
        return a.time.localeCompare(b.time);
      });

      res.json(events);
    } catch (error) {
      console.error("Error fetching unified calendar:", error);
      res.status(500).json({ message: "Failed to fetch calendar" });
    }
  });

  // ==========================================
  // NEWS ITEMS ROUTES
  // ==========================================

  // Public: get all news items
  app.get("/api/news", async (req, res) => {
    try {
      const items = await storage.getNewsItems();
      res.json(items);
    } catch (error) {
      console.error("Error fetching news items:", error);
      res.status(500).json({ message: "Failed to fetch news items" });
    }
  });

  // ——— Admin User Management ———

  // GET /api/admin/users — list all admin users
  app.get("/api/admin/users", isAuthenticated, async (req: any, res) => {
    try {
      const users = await storage.getAdminUsers();
      res.json(users);
    } catch (error) {
      console.error("Error fetching admin users:", error);
      res.status(500).json({ message: "Failed to fetch admin users" });
    }
  });

  // POST /api/admin/users — add a new admin user
  app.post("/api/admin/users", isAuthenticated, async (req: any, res) => {
    try {
      const { email } = z.object({ email: z.string().email() }).parse(req.body);
      const addedBy = req.user?.claims?.email || "unknown";
      const user = await storage.createAdminUser({ email: email.toLowerCase().trim(), addedBy });
      res.status(201).json(user);
    } catch (error: any) {
      if (error?.code === "23505") {
        return res.status(409).json({ message: "This email is already an admin" });
      }
      if (error?.name === "ZodError") {
        return res.status(400).json({ message: "Invalid email address" });
      }
      console.error("Error adding admin user:", error);
      res.status(500).json({ message: "Failed to add admin user" });
    }
  });

  // DELETE /api/admin/users/:id — remove an admin user
  app.delete("/api/admin/users/:id", isAuthenticated, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) return res.status(400).json({ message: "Invalid id" });
      const allAdmins = await storage.getAdminUsers();
      if (allAdmins.length <= 1) {
        return res.status(400).json({ message: "Cannot remove the last admin user" });
      }
      const deleted = await storage.deleteAdminUser(id);
      if (!deleted) return res.status(404).json({ message: "Admin user not found" });
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting admin user:", error);
      res.status(500).json({ message: "Failed to remove admin user" });
    }
  });

  // Protected: create news item
  app.post("/api/news", isAuthenticated, async (req, res) => {
    try {
      const parsed = insertNewsItemSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid news item data", errors: parsed.error.issues });
      }
      const item = await storage.createNewsItem(parsed.data);
      res.status(201).json(item);
    } catch (error) {
      console.error("Error creating news item:", error);
      res.status(500).json({ message: "Failed to create news item" });
    }
  });

  // Protected: update news item
  app.patch("/api/news/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) return res.status(400).json({ message: "Invalid id" });
      const parsed = insertNewsItemSchema.partial().safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid news item data", errors: parsed.error.issues });
      }
      const updated = await storage.updateNewsItem(id, parsed.data);
      if (!updated) return res.status(404).json({ message: "News item not found" });
      res.json(updated);
    } catch (error) {
      console.error("Error updating news item:", error);
      res.status(500).json({ message: "Failed to update news item" });
    }
  });

  // Protected: delete news item
  app.delete("/api/news/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) return res.status(400).json({ message: "Invalid id" });
      const deleted = await storage.deleteNewsItem(id);
      if (!deleted) return res.status(404).json({ message: "News item not found" });
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting news item:", error);
      res.status(500).json({ message: "Failed to delete news item" });
    }
  });

  // ==========================================
  // RECYCLING CERTIFICATES ROUTES
  // ==========================================

  // Public: get all certificates
  app.get("/api/certificates", async (_req, res) => {
    try {
      const certs = await storage.getCertificates();
      res.json(certs);
    } catch (error) {
      console.error("Error fetching certificates:", error);
      res.status(500).json({ message: "Failed to fetch certificates" });
    }
  });

  // Protected: create certificate
  app.post("/api/certificates", isAuthenticated, async (req, res) => {
    try {
      const parsed = insertRecyclingCertificateSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid certificate data", errors: parsed.error.issues });
      }
      const cert = await storage.createCertificate(parsed.data);
      res.status(201).json(cert);
    } catch (error) {
      console.error("Error creating certificate:", error);
      res.status(500).json({ message: "Failed to create certificate" });
    }
  });

  // Protected: upload PDF for a certificate
  (() => {
    const certUploadDir = path.join(process.cwd(), "uploads", "certs");
    if (!fs.existsSync(certUploadDir)) fs.mkdirSync(certUploadDir, { recursive: true });

    const certStorage = multer.diskStorage({
      destination: (_req, _file, cb) => cb(null, certUploadDir),
      filename: (_req, file, cb) => {
        const ext = path.extname(file.originalname) || ".pdf";
        cb(null, `cert-${Date.now()}${ext}`);
      },
    });

    const certUpload = multer({
      storage: certStorage,
      limits: { fileSize: 20 * 1024 * 1024 },
      fileFilter: (_req, file, cb) => {
        if (file.mimetype === "application/pdf" || file.originalname.endsWith(".pdf")) {
          cb(null, true);
        } else {
          cb(new Error("Only PDF files are accepted"));
        }
      },
    }).single("pdf");

    // Serve uploaded cert PDFs statically
    app.use("/uploads/certs", (req, res, next) => {
      const filePath = path.join(certUploadDir, path.basename(req.path));
      if (fs.existsSync(filePath)) {
        res.sendFile(filePath);
      } else {
        next();
      }
    });

    app.patch("/api/certificates/:id/pdf", isAuthenticated, (req, res) => {
      certUpload(req, res, async (err) => {
        if (err) {
          return res.status(400).json({ message: err.message || "Upload failed" });
        }
        if (!req.file) {
          return res.status(400).json({ message: "No file uploaded" });
        }
        const id = parseInt(req.params.id);
        if (isNaN(id)) return res.status(400).json({ message: "Invalid id" });

        const pdfUrl = `/uploads/certs/${req.file.filename}`;
        try {
          const updated = await storage.updateCertificatePdf(id, pdfUrl);
          if (!updated) return res.status(404).json({ message: "Certificate not found" });
          res.json(updated);
        } catch (error) {
          console.error("Error updating certificate PDF:", error);
          res.status(500).json({ message: "Failed to update certificate" });
        }
      });
    });
  })();

  // ——— Manual Pickup Intake ———

  // Protected: create a pickup (admin intake)
  app.post("/api/pickups", isAuthenticated, async (req, res) => {
    try {
      const parsed = createPickupWithItemsSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid pickup data", errors: parsed.error.issues });
      }
      const pickup = await storage.createPickupWithItems(parsed.data);

      const confirmMethod = parsed.data.confirmationMethod ?? "none";
      const wantEmail = confirmMethod === "email" || confirmMethod === "both";

      if (parsed.data.paymentMethod === "stripe_link" && pickup.customerEmail) {
        try {
          const stripe = await getUncachableStripeClient();
          const totalCents = Math.round(parseFloat(pickup.totalAmount) * 100);
          const appUrl = process.env.REPLIT_DOMAINS
            ? `https://${process.env.REPLIT_DOMAINS.split(",")[0]}`
            : "http://localhost:5000";
          const session = await stripe.checkout.sessions.create({
            mode: "payment",
            customer_email: pickup.customerEmail,
            line_items: [{
              price_data: {
                currency: "usd",
                product_data: { name: `Kernovate Mattress Pickup` },
                unit_amount: totalCents,
              },
              quantity: 1,
            }],
            success_url: `${appUrl}/`,
            cancel_url: `${appUrl}/`,
            metadata: { manual_pickup_id: pickup.id },
          });
          if (session.url) {
            await storage.updatePickupStripePaymentLink(pickup.id, session.url);
          }
          if (wantEmail) {
            await sendManualPickupStripeEmail(
              { ...pickup, stripePaymentLink: session.url },
              session.url!
            );
          }
        } catch (err) {
          console.error("[ManualPickup] Stripe/email error:", err);
        }
      } else if (wantEmail && pickup.customerEmail) {
        try {
          await sendManualPickupConfirmationEmail(pickup);
        } catch (err) {
          console.error("[ManualPickup] Email error:", err);
        }
      }

      res.status(201).json(pickup);
    } catch (error) {
      console.error("Error creating pickup:", error);
      res.status(500).json({ message: "Failed to create pickup" });
    }
  });

  // Protected: list all pickups with items
  app.get("/api/pickups", isAuthenticated, async (req, res) => {
    try {
      const allPickups = await storage.getPickupsWithItems();
      res.json(allPickups);
    } catch (error) {
      console.error("Error fetching pickups:", error);
      res.status(500).json({ message: "Failed to fetch pickups" });
    }
  });

  // Protected: get single pickup
  app.get("/api/pickups/:id", isAuthenticated, async (req, res) => {
    try {
      const pickup = await storage.getPickupWithItemsById(req.params.id);
      if (!pickup) return res.status(404).json({ message: "Pickup not found" });
      res.json(pickup);
    } catch (error) {
      console.error("Error fetching pickup:", error);
      res.status(500).json({ message: "Failed to fetch pickup" });
    }
  });

  // Protected: update pickup status
  app.patch("/api/pickups/:id/status", isAuthenticated, async (req, res) => {
    try {
      const { status } = z.object({ status: z.string() }).parse(req.body);
      const updated = await storage.updatePickupIntakeStatus(req.params.id, status);
      if (!updated) return res.status(404).json({ message: "Pickup not found" });
      res.json(updated);
    } catch (error) {
      console.error("Error updating pickup status:", error);
      res.status(500).json({ message: "Failed to update pickup status" });
    }
  });

  // ─── CLIENT DIRECTORY ────────────────────────────────────────────────────────

  app.get("/api/client-directory", isAuthenticated, async (_req, res) => {
    try { res.json(await storage.getClientDirectory()); }
    catch (e) { res.status(500).json({ message: "Failed to fetch client directory" }); }
  });

  app.post("/api/client-directory", isAuthenticated, async (req, res) => {
    try {
      const data = z.object({
        name: z.string().min(1),
        type: z.string().default("Commercial"),
        contactName: z.string().optional(),
        contactEmail: z.string().optional(),
        contactPhone: z.string().optional(),
        address: z.string().optional(),
        city: z.string().optional(),
        state: z.string().optional().default("IL"),
        notes: z.string().optional(),
      }).parse(req.body);
      res.json(await storage.createClientDirectoryEntry(data));
    } catch (e: any) { res.status(400).json({ message: e.message || "Invalid data" }); }
  });

  app.patch("/api/client-directory/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updated = await storage.updateClientDirectoryEntry(id, req.body);
      if (!updated) return res.status(404).json({ message: "Not found" });
      res.json(updated);
    } catch (e: any) { res.status(400).json({ message: e.message || "Failed" }); }
  });

  app.delete("/api/client-directory/:id", isAuthenticated, async (req, res) => {
    try {
      const deleted = await storage.deleteClientDirectoryEntry(parseInt(req.params.id));
      if (!deleted) return res.status(404).json({ message: "Not found" });
      res.json({ success: true });
    } catch (e: any) { res.status(500).json({ message: "Failed to delete" }); }
  });

  // ─── JOBS ────────────────────────────────────────────────────────────────────

  app.get("/api/jobs", isAuthenticated, async (_req, res) => {
    try { res.json(await storage.getJobs()); }
    catch (e) { res.status(500).json({ message: "Failed to fetch jobs" }); }
  });

  app.post("/api/jobs", isAuthenticated, async (req, res) => {
    try {
      const data = z.object({
        clientDirectoryId: z.number(),
        jobName: z.string().min(1),
        jobDate: z.string(),
        status: z.string().default("Scheduled"),
      }).parse(req.body);
      res.json(await storage.createJob(data));
    } catch (e: any) { res.status(400).json({ message: e.message || "Invalid data" }); }
  });

  app.patch("/api/jobs/:id", isAuthenticated, async (req, res) => {
    try {
      const updated = await storage.updateJob(parseInt(req.params.id), req.body);
      if (!updated) return res.status(404).json({ message: "Not found" });
      res.json(updated);
    } catch (e: any) { res.status(400).json({ message: "Failed" }); }
  });

  app.delete("/api/jobs/:id", isAuthenticated, async (req, res) => {
    try {
      const deleted = await storage.deleteJob(parseInt(req.params.id));
      if (!deleted) return res.status(404).json({ message: "Not found" });
      res.json({ success: true });
    } catch (e: any) { res.status(500).json({ message: "Failed to delete" }); }
  });

  // ─── JOB BATCH ───────────────────────────────────────────────────────────────

  app.get("/api/jobs/:id/batch", isAuthenticated, async (req, res) => {
    try { res.json(await storage.getJobBatch(parseInt(req.params.id))); }
    catch (e) { res.status(500).json({ message: "Failed" }); }
  });

  app.post("/api/jobs/:id/batch", isAuthenticated, async (req, res) => {
    try {
      const jobId = parseInt(req.params.id);
      const job = await storage.getJobById(jobId);
      if (!job) return res.status(404).json({ message: "Job not found" });

      const body = z.object({
        twinCount: z.number().default(0),
        fullCount: z.number().default(0),
        queenCount: z.number().default(0),
        kingCount: z.number().default(0),
        totalWeight: z.number().optional(),
        bolNumber: z.string().optional(),
      }).parse(req.body);

      const WEIGHTS = { twin: 45, full: 50, queen: 60, king: 85 };
      const autoWeight = body.twinCount * WEIGHTS.twin + body.fullCount * WEIGHTS.full +
        body.queenCount * WEIGHTS.queen + body.kingCount * WEIGHTS.king;
      const finalWeight = body.totalWeight ?? autoWeight;

      const intakeNumber = generateConfirmationNumber("WH");
      const intake = await storage.createWarehouseIntake({
        intakeNumber,
        source: "pickup",
        customSource: `Job #${jobId}: ${job.jobName}`,
        mattressTwin: body.twinCount,
        mattressFull: body.fullCount,
        mattressQueen: body.queenCount,
        mattressKing: body.kingCount,
        boxspringTwin: 0,
        boxspringFull: 0,
        boxspringQueen: 0,
        boxspringKing: 0,
        appliance: 0,
        grill: 0,
        plasticBags: 0,
        custom: 0,
        totalWeight: finalWeight,
        bolNumber: body.bolNumber,
        loggedBy: "Job Batch",
        status: "completed",
      });

      const batch = await storage.createJobBatch({ jobId, ...body, totalWeight: finalWeight, warehouseIntakeId: intake.id });
      res.json(batch);
    } catch (e: any) { res.status(400).json({ message: e.message || "Failed" }); }
  });

  // ─── JOB INVOICES ────────────────────────────────────────────────────────────

  app.get("/api/jobs/:id/invoices", isAuthenticated, async (req, res) => {
    try { res.json(await storage.getJobInvoices(parseInt(req.params.id))); }
    catch (e) { res.status(500).json({ message: "Failed" }); }
  });

  app.post("/api/jobs/:id/invoices", isAuthenticated, async (req, res) => {
    try {
      const jobId = parseInt(req.params.id);
      const body = z.object({ vendorInvoiceId: z.number(), type: z.string().default("recycling") }).parse(req.body);
      const inv = await storage.createJobInvoice({ jobId, vendorInvoiceId: body.vendorInvoiceId, type: body.type });
      res.json(inv);
    } catch (e: any) { res.status(400).json({ message: e.message || "Failed" }); }
  });

  return httpServer;
}