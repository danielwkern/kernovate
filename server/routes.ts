import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { db } from "./db";
import { sql } from "drizzle-orm";
import { api } from "@shared/routes";
import { insertAgencySchema, insertBlockedSlotSchema, type BlockedSlot } from "@shared/schema";
import { calculateWeightFromCounts, lbsToTons } from "@shared/weights";
import { z } from "zod";
import rateLimit from "express-rate-limit";
import {
  getUncachableStripeClient,
  getStripePublishableKey,
} from "./stripeClient";
import { sendPickupConfirmationEmail, sendReferralConfirmationEmail } from "./emailService";
import { createPickupCalendarEvent, createReferralCalendarEvent, createPickupTask, createReferralTask } from "./calendarService";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";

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
    if (dow === 0 || dow === 6) continue; // skip Sat/Sun in Chicago time

    slots.push({
      date: chicagoDateString(cursor), // YYYY-MM-DD in Chicago calendar
      day: DAY_NAMES[dow],
      slots: ["9:00 AM", "11:00 AM", "1:00 PM", "3:00 PM"],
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

function generateConfirmationNumber(prefix = "KRN") {
  return prefix + "-" + Math.random().toString(36).substring(2, 8).toUpperCase();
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
      const confirmationNumber = generateConfirmationNumber("KRN");
      const request = await storage.createPickupRequest({ ...input, confirmationNumber });

      if (input.serviceType === "dropoff") {
        sendPickupConfirmationEmail(request).catch(err =>
          console.error("Failed to send drop-off confirmation email:", err)
        );
        createPickupCalendarEvent(request).catch(err =>
          console.error("Failed to create drop-off calendar event:", err)
        );
        createPickupTask(request).catch(err =>
          console.error("Failed to create drop-off task:", err)
        );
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
      if (pickupRequest.paymentStatus === "paid") return res.json({ verified: true, pickupRequest });
      if (pickupRequest.paymentStatus === "waived") return res.json({ verified: true, pickupRequest });
      if (!pickupRequest.stripePaymentIntentId) return res.json({ verified: false, message: "No payment intent found" });

      const stripe = await getUncachableStripeClient();
      const paymentIntent = await stripe.paymentIntents.retrieve(pickupRequest.stripePaymentIntentId);

      if (paymentIntent.status === "succeeded") {
        const updated = await storage.updatePickupPaymentStatus(id, "paid", paymentIntent.id);
        if (updated) {
          sendPickupConfirmationEmail(updated).catch(err => console.error("Failed to send confirmation email:", err));
          createPickupCalendarEvent(updated).catch(err => console.error("Failed to create calendar event:", err));
          createPickupTask(updated).catch(err => console.error("Failed to create pickup task:", err));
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

      const referral = await storage.createAgencyReferral({
        ...input,
        confirmationNumber,
        paymentStatus,
      });

      // Auto-save the agency so future look-ups auto-fill their details
      storage.upsertAgencyFromReferral(
        input.agencyName,
        input.agencyEmail,
        input.agencyPhone,
        input.caseManagerName || "",
        input.agencyAddress || undefined,
      ).catch(err => console.error("Failed to upsert agency from referral:", err));

      if (input.fundingSource === "agency_invoice" || input.fundingSource === "hardship_waiver") {
        createReferralCalendarEvent(referral).catch(err =>
          console.error("Failed to create referral calendar event:", err)
        );
        createReferralTask(referral).catch(err =>
          console.error("Failed to create referral prep task:", err)
        );
        sendReferralConfirmationEmail(referral).catch(err =>
          console.error("Failed to send referral confirmation email:", err)
        );
      }

      res.status(201).json(referral);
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
      if (referral.paymentStatus === "paid") return res.json({ verified: true, referral });
      if (referral.paymentStatus === "pending_invoice" || referral.paymentStatus === "waiver_pending_review") {
        return res.json({ verified: true, referral });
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
          sendReferralConfirmationEmail(updated).catch(err =>
            console.error("Failed to send referral confirmation email:", err)
          );
        }

        return res.json({ verified: true, referral: updated });
      }
      return res.json({ verified: false, message: "Payment not completed" });
    } catch (error) {
      console.error("Error verifying referral payment:", error);
      res.status(500).json({ message: "Failed to verify payment" });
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
  // WAREHOUSE INTAKE ENDPOINTS
  // ==========================================
  app.post(api.warehouseIntake.submit.path, isAuthenticated, async (req, res) => {
    try {
      const input = api.warehouseIntake.submit.input.parse(req.body);

      const validSources = ["sleep_number", "tempur_pedic", "mattress_firm", "ashley_furniture", "walk_in", "beds_return", "other"];
      if (!validSources.includes(input.source)) {
        return res.status(400).json({ message: "Invalid source value" });
      }

      const countFields = [
        input.mattressTwin, input.mattressFull, input.mattressQueen, input.mattressKing,
        input.boxspringTwin, input.boxspringFull, input.boxspringQueen, input.boxspringKing,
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

  // ==========================================
  // UNIFIED CALENDAR ENDPOINT
  // ==========================================
  app.get("/api/calendar/unified", isAuthenticated, async (req, res) => {
    try {
      const [pickups, referrals] = await Promise.all([
        storage.getPickupRequests(),
        storage.getAgencyReferrals(),
      ]);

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

  app.post("/api/admin/seed-historical", isAuthenticated, async (req, res) => {
    try {
      const records = [
        { cn: "REF-HIST001", an: "St Vincent de Paul Society", ae: "JFetts35@gmail.com", ap: "9187601180", cm: "Jon Fetterhoff", cl: "Asiah Murray", cp: "224/563-6774", ht: "Family with children (single child)", a1: "1412 Croxton Ave Apt 6B", a2: null, city: "Bloomington", st: "IL", zip: "61704", mt: 1, mf: 0, mq: 0, mk: 1, bt: 1, bf: 0, bq: 0, bk: 1, ul: "Medium", rf: null, dc: [], dc2: "Asiah Murray", fs: "agency_invoice", sd: "2025-11-24", created: "2025-11-24T15:40:24Z" },
        { cn: "REF-HIST002", an: "Sugar Creek Elementary", ae: "hadfiej@unit5.org", ap: "847-845-5828", cm: "Jen Hadfield", cl: "Jerrica Stewart", cp: "(309)706-8160", ht: "Family with children (multiple)", a1: "1460 E College Ave, Apt 3", a2: null, city: "Normal", st: "IL", zip: "61761", mt: 2, mf: 0, mq: 0, mk: 0, bt: 0, bf: 0, bq: 0, bk: 0, ul: "High", rf: null, dc: ["Stairs"], dc2: null, fs: "agency_invoice", sd: "2025-11-24", created: "2025-11-24T16:15:06Z" },
        { cn: "REF-HIST003", an: "The Salvation Army", ae: "katrina.brooks@usc.salvationarmy.org", ap: "309-829-9476", cm: "Katie Brooks", cl: "Anniece Wills", cp: "763-346-0095", ht: "Family with children (multiple)", a1: "302 College Park DR Apt 2", a2: null, city: "Normal", st: "IL", zip: "61761", mt: 0, mf: 2, mq: 1, mk: 0, bt: 0, bf: 2, bq: 1, bk: 0, ul: "High", rf: null, dc: [], dc2: "Anniece Wills.", fs: "hardship_waiver", sd: "2025-12-10", created: "2025-12-10T12:43:41Z" },
        { cn: "REF-HIST004", an: "Unit 5- Pepper Ridge", ae: "kupferh@unit5.org", ap: "309-557-4423", cm: "Hannah Kupferschmid", cl: "Angel Rouse", cp: "(309)750-2690", ht: "Family with children (multiple)", a1: "41 Snapdragon Ln", a2: null, city: "Bloomington", st: "IL", zip: "61701", mt: 1, mf: 0, mq: 0, mk: 0, bt: 0, bf: 0, bq: 0, bk: 0, ul: "High", rf: null, dc: [], dc2: null, fs: "agency_invoice", sd: "2025-12-11", created: "2025-12-11T14:49:09Z" },
        { cn: "REF-HIST005", an: "Unit 5", ae: "vogelsc@unit5.org", ap: "309-585-8694", cm: "Claye Vogelsang", cl: "A.W.", cp: "763-346-0095", ht: "Family with children (multiple)", a1: "302 College Park Dr. #2", a2: null, city: "Normal", st: "IL", zip: "61761", mt: 1, mf: 1, mq: 1, mk: 0, bt: 1, bf: 1, bq: 1, bk: 0, ul: "High", rf: null, dc: ["Stairs", "Apartment / multi-unit"], dc2: "Anniece Wills", fs: "hardship_waiver", sd: "2025-12-17", created: "2025-12-17T15:54:22Z" },
        { cn: "REF-HIST006", an: "Brightpoint", ae: "hingersoll@brightpoint.org", ap: "224-237-3185", cm: "Haleigh Ingersoll", cl: "KY", cp: "309-753-0192", ht: "Family with children (multiple)", a1: "123 S Regency Dr", a2: null, city: "Normal", st: "IL", zip: "61761", mt: 2, mf: 0, mq: 0, mk: 1, bt: 2, bf: 0, bq: 0, bk: 1, ul: "High", rf: null, dc: ["Stairs", "Apartment / multi-unit"], dc2: null, fs: "hardship_waiver", sd: "2025-12-19", created: "2025-12-19T10:37:09Z" },
        { cn: "REF-HIST007", an: "Brightpoint - Scott Child & Family Center", ae: "aleal@brightpoint.org", ap: "3097715941", cm: "Alma Leal", cl: "Denise Echols", cp: "773-757-2941", ht: "Family with children (multiple)", a1: "10 Ginger Trail #4", a2: null, city: "Normal", st: "IL", zip: "61705", mt: 2, mf: 0, mq: 1, mk: 0, bt: 2, bf: 0, bq: 1, bk: 0, ul: "Medium", rf: null, dc: ["Apartment / multi-unit"], dc2: null, fs: "agency_invoice", sd: "2025-12-22", created: "2025-12-22T15:39:14Z" },
        { cn: "REF-HIST008", an: "Bloomington Public Schools", ae: "Dixont@district87.org", ap: "309-242-2242", cm: "Tiffany Dixon", cl: "Antoinette Harris", cp: "773-470-9413", ht: "Family with children (multiple)", a1: "208 Lindell Apt. #4", a2: null, city: "Normal", st: "IL", zip: "61761", mt: 0, mf: 2, mq: 0, mk: 0, bt: 0, bf: 0, bq: 0, bk: 0, ul: "High", rf: null, dc: ["Apartment / multi-unit", "Stairs inside unit"], dc2: "Mom - Antoinette Harris", fs: "agency_invoice", sd: "2026-01-02", created: "2026-01-02T13:36:25Z" },
        { cn: "REF-HIST009", an: "Next Step Parenting", ae: "inaperk2@gmail.com", ap: "309-531-3106", cm: "Ina Perkins", cl: "Laveda Shelton", cp: "309-839-6926", ht: "Family with children (multiple)", a1: "412 1/2 N. Lee St.", a2: null, city: "Bloomington", st: "IL", zip: null, mt: 2, mf: 0, mq: 0, mk: 0, bt: 2, bf: 0, bq: 0, bk: 0, ul: "High", rf: null, dc: ["Stairs"], dc2: null, fs: "agency_invoice", sd: "2026-01-16", created: "2026-01-16T19:57:59Z" },
        { cn: "REF-HIST010", an: "Chiddix Junior High School", ae: "sperac@unit5.org", ap: "309-275-5497", cm: "Cory Spera", cl: "Lorraine Hunt", cp: "309-909-3201", ht: "Family with children (multiple)", a1: "224 Crossing Dr.", a2: null, city: "Normal", st: "IL", zip: "61761", mt: 2, mf: 0, mq: 0, mk: 0, bt: 2, bf: 0, bq: 0, bk: 0, ul: "High", rf: null, dc: [], dc2: null, fs: "hardship_waiver", sd: "2026-01-20", created: "2026-01-20T15:55:11Z" },
        { cn: "REF-HIST011", an: "McLean County Unit 5 Schools", ae: "vogelsc@unit5.org", ap: "309-585-8694", cm: "Claye Vogelsang", cl: "Anniece Wills", cp: "(309)239-9763", ht: "Family with children (multiple)", a1: "302 College Park Dr #2", a2: null, city: "Normal", st: "IL", zip: "61761", mt: 0, mf: 1, mq: 2, mk: 0, bt: 0, bf: 0, bq: 0, bk: 0, ul: "High", rf: null, dc: ["Apartment / multi-unit", "No parking near entrance"], dc2: null, fs: "agency_invoice", sd: "2026-01-20", created: "2026-01-20T16:11:13Z" },
        { cn: "REF-HIST012", an: "Project Oz", ae: "Jwilliams@projectoz.org", ap: "3095326059", cm: "Jesse Williams", cl: "Michael J", cp: "3099693315", ht: "Single adult", a1: "605 Bradley Lane Apt D", a2: null, city: "Bloomington", st: "IL", zip: "61701", mt: 0, mf: 0, mq: 1, mk: 0, bt: 0, bf: 0, bq: 1, bk: 0, ul: "High", rf: null, dc: ["Stairs", "Apartment / multi-unit"], dc2: null, fs: "credit_card", sd: "2026-01-20", created: "2026-01-20T16:23:47Z" },
        { cn: "REF-HIST013", an: "Sugar Creek Elementary", ae: "hadfiej@unit5.org", ap: "309-261-2721", cm: "Jen Hadfield", cl: "Anita Rhymes", cp: "331-701-6342", ht: "Family with children (multiple)", a1: "1402 E College Ave, Apt 239K", a2: null, city: "Normal", st: "IL", zip: "61761", mt: 2, mf: 0, mq: 0, mk: 1, bt: 2, bf: 0, bq: 0, bk: 1, ul: "Medium", rf: null, dc: ["Stairs", "Apartment / multi-unit"], dc2: null, fs: "hardship_waiver", sd: "2026-01-23", created: "2026-01-23T14:29:20Z" },
        { cn: "REF-HIST014", an: "Myself", ae: "adrianjean1111@gmail.com", ap: "309-319-5014", cm: "Myself", cl: "Adrian Myers", cp: "309-319-5014", ht: "Single adult", a1: "1205 Orchard Road #1", a2: null, city: "Bloomington", st: "IL", zip: null, mt: 2, mf: 1, mq: 0, mk: 0, bt: 2, bf: 1, bq: 0, bk: 0, ul: "High", rf: null, dc: ["Stairs", "Apartment / multi-unit", "Back door leads directly to room"], dc2: "Dimitri Myers", fs: "hardship_waiver", sd: "2026-01-31", created: "2026-01-31T16:44:57Z" },
        { cn: "REF-HIST015", an: "Project Oz", ae: "jwilliams@projectoz.org", ap: "3095326059", cm: "Jesse Williams", cl: "L.R.", cp: "7737448922", ht: "Single adult", a1: "909 North Main Street Apt 18", a2: null, city: "Bloomington", st: "IL", zip: "61701", mt: 0, mf: 0, mq: 1, mk: 1, bt: 0, bf: 0, bq: 1, bk: 1, ul: "High", rf: null, dc: ["Stairs", "Apartment / multi-unit"], dc2: null, fs: "agency_invoice", sd: "2026-02-05", created: "2026-02-05T11:02:11Z" },
        { cn: "REF-HIST016", an: "Cedar Ridge Elementary", ae: "ayalav@unit5.org", ap: "309-989-2699", cm: "Veronica Ayala", cl: "I.T. and C.T.", cp: "3092050066", ht: "Family with children (multiple)", a1: "413 Parkland Drive", a2: null, city: "Bloomington", st: "IL", zip: "61704", mt: 1, mf: 0, mq: 0, mk: 0, bt: 0, bf: 0, bq: 0, bk: 0, ul: "High", rf: null, dc: ["Stairs", "Pets must be secured", "Please call before arrival"], dc2: "Shantasia Brothers", fs: "credit_card", sd: "2026-02-09", created: "2026-02-09T13:26:30Z" },
        { cn: "REF-HIST017", an: "Fox Creek Elementary", ae: "hollanl@unit5.org", ap: "(309) 557-4416", cm: "Lisa Holland", cl: "Carrie Hearvey", cp: "(309)239-7835", ht: "Family with children (multiple)", a1: "604 E Grove St.", a2: null, city: "Bloomington", st: "IL", zip: "61701", mt: 2, mf: 0, mq: 0, mk: 0, bt: 2, bf: 0, bq: 0, bk: 0, ul: "High", rf: null, dc: ["Stairs", "Upstairs of house divided into 2 units"], dc2: null, fs: "agency_invoice", sd: "2026-02-12", created: "2026-02-12T16:06:42Z" },
        { cn: "REF-HIST018", an: "Cedar Ridge Elementary", ae: "AyalaV@unit5.org", ap: "309-989-2699", cm: "Veronica Ayala and Tiana Warren", cl: "I. T. and C.T.", cp: "309-205-0066", ht: "Family with children (multiple)", a1: "413 Parkland Dr. #191", a2: null, city: "Bloomington", st: "IL", zip: null, mt: 2, mf: 0, mq: 0, mk: 0, bt: 0, bf: 0, bq: 0, bk: 0, ul: "High", rf: null, dc: ["Pets must be secured"], dc2: "Shantasia Brothers (Parent)", fs: "credit_card", sd: "2026-02-17", created: "2026-02-17T14:52:11Z" },
        { cn: "REF-HIST019", an: "St. Vincent de Paul", ae: "carol.csanda@gmail.com", ap: "309-826-6950", cm: "Carol Csanda", cl: "Zykeyla Wells", cp: "309-307-5886", ht: "Family with children (single child)", a1: "1311 1/2 North Hershey Road Apt. 8", a2: null, city: "Bloomington", st: "IL", zip: "61704", mt: 0, mf: 1, mq: 0, mk: 0, bt: 0, bf: 1, bq: 0, bk: 0, ul: "High", rf: null, dc: ["Stairs"], dc2: "Same", fs: "agency_invoice", sd: "2026-02-17", created: "2026-02-17T17:06:01Z" },
        { cn: "REF-HIST020", an: "Project Oz", ae: "aperez@projectoz.org", ap: "3098270377", cm: "Ashley Perez", cl: "Nadia Mays", cp: "464-333-8384", ht: "Single adult", a1: "808 E Washington Street Unit #3", a2: null, city: "Bloomington", st: "IL", zip: "61701", mt: 1, mf: 0, mq: 1, mk: 0, bt: 1, bf: 0, bq: 1, bk: 0, ul: "High", rf: null, dc: ["Apartment / multi-unit"], dc2: "Nadia Mays or Ashley Perez", fs: "hardship_waiver", sd: "2026-02-17", created: "2026-02-17T17:25:35Z" },
        { cn: "REF-HIST021", an: "Bloomington Public Schools, D87", ae: "burkej@district87.org", ap: "309-242-4121", cm: "Julie Burke", cl: "Dosha Arnold", cp: "+1 (309) 533-2415", ht: "Family with children (single child)", a1: "1903 Peach St. Unit 5", a2: null, city: "Bloomington", st: "IL", zip: "61704", mt: 5, mf: 0, mq: 2, mk: 0, bt: 5, bf: 0, bq: 2, bk: 0, ul: "High", rf: null, dc: ["Apartment / multi-unit"], dc2: null, fs: "agency_invoice", sd: "2026-02-18", created: "2026-02-18T16:50:55Z" },
        { cn: "REF-HIST022", an: "Bloomington Public Schools, D87/Stevenson", ae: "burkej@district87.org", ap: "309-242-4121", cm: "Julie Burke", cl: "Dosha Arnold", cp: "+1 (309) 533-2415", ht: "Family with children (multiple)", a1: "1903 Peach St # 5", a2: null, city: "Bloomington", st: "IL", zip: "61704", mt: 3, mf: 0, mq: 0, mk: 0, bt: 0, bf: 0, bq: 0, bk: 0, ul: "High", rf: null, dc: ["Stairs", "Apartment / multi-unit"], dc2: null, fs: "agency_invoice", sd: "2026-02-20", created: "2026-02-20T07:04:49Z" },
        { cn: "REF-HIST023", an: "Brightpoint", ae: "majohnson@brightpoint.org", ap: "309-531-7422", cm: "Mariah Johnson", cl: "De'Ambrea Brown", cp: "447-251-7328", ht: "Family with children (multiple)", a1: "1506 Northbrook Drive, Apt 101", a2: null, city: "Normal", st: "IL", zip: null, mt: 0, mf: 0, mq: 1, mk: 0, bt: 0, bf: 0, bq: 1, bk: 0, ul: "Medium", rf: null, dc: ["Apartment / multi-unit"], dc2: null, fs: "agency_invoice", sd: "2026-03-09", created: "2026-03-09T11:11:48Z" },
        { cn: "REF-HIST024", an: "Oakdale Elementary / Unit 5", ae: "rodtse@unit5.org", ap: "309-557-4590", cm: "Beth Rodts", cl: "Chantel Kizer", cp: "1-779-777-4500", ht: "Family with children (multiple)", a1: "1700 N School St #32", a2: null, city: "Normal", st: "IL", zip: "61761", mt: 1, mf: 1, mq: 0, mk: 0, bt: 1, bf: 1, bq: 0, bk: 0, ul: "Medium", rf: null, dc: [], dc2: null, fs: "agency_invoice", sd: "2026-03-09", created: "2026-03-09T13:51:42Z" },
      ];

      let inserted = 0;
      for (const r of records) {
        const dcArray = `{${r.dc.map(s => `"${s.replace(/"/g, '\\"')}"`).join(",")}}`;
        await db.execute(sql`
          INSERT INTO agency_referrals (
            confirmation_number, agency_name, agency_email, agency_phone, case_manager_name,
            client_name, client_phone, household_type,
            address1, address2, city, state, zip,
            remote_access,
            mattress_twin, mattress_full, mattress_queen, mattress_king,
            boxspring_twin, boxspring_full, boxspring_queen, boxspring_king,
            addon_small_move, addon_eviction_rescue, addon_appliance_hookup, addon_bare_bone_toolkit,
            urgency_level, reason_for_referral, delivery_challenges, delivery_contact_name,
            funding_source, scheduled_date, scheduled_time, fulfillment_type,
            status, amount, payment_status, created_at
          ) VALUES (
            ${r.cn}, ${r.an}, ${r.ae}, ${r.ap}, ${r.cm},
            ${r.cl}, ${r.cp}, ${r.ht},
            ${r.a1}, ${r.a2}, ${r.city}, ${r.st}, ${r.zip ?? ''},
            false,
            ${r.mt}, ${r.mf}, ${r.mq}, ${r.mk},
            ${r.bt}, ${r.bf}, ${r.bq}, ${r.bk},
            false, false, false, false,
            ${r.ul}, ${r.rf ?? 'Other'}, ${sql.raw(`'${dcArray}'::text[]`)}, ${r.dc2},
            ${r.fs}, ${r.sd}, '9:00 AM', 'delivery',
            'delivered', 30, 'paid', ${r.created}::timestamptz
          )
          ON CONFLICT (confirmation_number) DO NOTHING
        `);
        inserted++;
      }

      res.json({ success: true, attempted: records.length, inserted, message: "Historical data seeded." });
    } catch (error) {
      console.error("Seed error:", error);
      res.status(500).json({ message: String(error) });
    }
  });

  return httpServer;
}
