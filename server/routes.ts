import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { parse } from "csv-parse/sync";
import {
  getUncachableStripeClient,
  getStripePublishableKey,
} from "./stripeClient";
import { sendPickupConfirmationEmail } from "./emailService";
import { createPickupCalendarEvent } from "./calendarService";

// Generate available pickup slots for the next 5 business days
function generateAvailableSlots() {
  const slots = [];
  const today = new Date();
  let daysAdded = 0;

  while (daysAdded < 5) {
    today.setDate(today.getDate() + 1);
    const dayOfWeek = today.getDay();

    // Skip weekends (0 = Sunday, 6 = Saturday)
    if (dayOfWeek === 0 || dayOfWeek === 6) continue;

    const dayNames = [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ];
    const dateStr = today.toISOString().split("T")[0];

    slots.push({
      date: dateStr,
      day: dayNames[dayOfWeek],
      slots: ["9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM", "6:00 PM"],
    });

    daysAdded++;
  }

  return slots;
}

// Generate confirmation number
function generateConfirmationNumber() {
  return "KRN-" + Math.random().toString(36).substring(2, 8).toUpperCase();
}

export async function registerRoutes(
  httpServer: Server,
  app: Express,
): Promise<Server> {
  app.post(api.contact.submit.path, async (req, res) => {
    try {
      const input = api.contact.submit.input.parse(req.body);
      const message = await storage.createContactMessage(input);
      res.status(201).json(message);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join("."),
        });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.metrics.get.path, async (req, res) => {
    try {
      const csvUrl =
        "https://docs.google.com/spreadsheets/d/e/2PACX-1vR70Nce4rzh4JM-rcRzTRZqUeOCGWOQNVUXZn9JCvvmGFrtH76JFGbeVwgG0Kx6xEZK0JnJ4oM05woA/pub?gid=1392079697&single=true&output=csv";

      const response = await fetch(csvUrl);
      if (!response.ok) {
        throw new Error(`Failed to fetch CSV: ${response.statusText}`);
      }

      const csvText = await response.text();

      const records: Record<string, string> = {};
      const lines = csvText.split(/\r?\n/);

      for (const line of lines) {
        if (!line.trim()) continue;
        const parts = line.split(",");
        if (parts.length >= 2) {
          const key = parts[0].trim();
          const value = parts[1].trim();
          if (key && value) {
            records[key] = value;
          }
        }
      }

      res.json(records);
    } catch (error) {
      console.error("Error fetching metrics:", error);
      res.status(500).json({ message: "Failed to fetch metrics" });
    }
  });

  // Pickup scheduling endpoints
  app.get(api.pickup.getSlots.path, async (req, res) => {
    try {
      const slots = generateAvailableSlots();
      res.json(slots);
    } catch (error) {
      console.error("Error generating slots:", error);
      res.status(500).json({ message: "Failed to get available slots" });
    }
  });

  app.post(api.pickup.submit.path, async (req, res) => {
    try {
      const input = api.pickup.submit.input.parse(req.body);
      const confirmationNumber = generateConfirmationNumber();
      const request = await storage.createPickupRequest({
        ...input,
        confirmationNumber,
      });
      res.status(201).json(request);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join("."),
        });
      }
      console.error("Error creating pickup request:", err);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.pickup.list.path, async (req, res) => {
    try {
      const requests = await storage.getPickupRequests();
      res.json(requests);
    } catch (error) {
      console.error("Error fetching pickup requests:", error);
      res.status(500).json({ message: "Failed to fetch pickup requests" });
    }
  });

  app.patch("/api/pickup/:id/status", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { status } = api.pickup.updateStatus.input.parse(req.body);
      const updated = await storage.updatePickupStatus(id, status);
      if (!updated) {
        return res.status(404).json({ message: "Pickup request not found" });
      }
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join("."),
        });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/stripe/publishable-key", async (req, res) => {
    try {
      const publishableKey = await getStripePublishableKey();
      res.json({ publishableKey });
    } catch (error) {
      console.error("Error getting publishable key:", error);
      res.status(500).json({ message: "Failed to get Stripe publishable key" });
    }
  });

  app.post("/api/pickup/:id/create-payment-intent", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const pickupRequest = await storage.getPickupRequestById(id);

      if (!pickupRequest) {
        return res.status(404).json({ message: "Pickup request not found" });
      }

      if (pickupRequest.paymentStatus === "paid") {
        return res.status(400).json({ message: "Payment already completed" });
      }

      if (pickupRequest.stripePaymentIntentId) {
        const stripe = await getUncachableStripeClient();
        const existingIntent = await stripe.paymentIntents.retrieve(
          pickupRequest.stripePaymentIntentId,
        );

        if (existingIntent.status === "succeeded") {
          await storage.updatePickupPaymentStatus(
            id,
            "paid",
            existingIntent.id,
          );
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

  app.post("/api/pickup/:id/verify-payment", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const pickupRequest = await storage.getPickupRequestById(id);

      if (!pickupRequest) {
        return res.status(404).json({ message: "Pickup request not found" });
      }

      if (pickupRequest.paymentStatus === "paid") {
        return res.json({ verified: true, pickupRequest });
      }

      if (!pickupRequest.stripePaymentIntentId) {
        return res.json({
          verified: false,
          message: "No payment intent found",
        });
      }

      const stripe = await getUncachableStripeClient();
      const paymentIntent = await stripe.paymentIntents.retrieve(
        pickupRequest.stripePaymentIntentId,
      );

      if (paymentIntent.status === "succeeded") {
        const updated = await storage.updatePickupPaymentStatus(
          id,
          "paid",
          paymentIntent.id,
        );

        // Send confirmation email and create calendar event
        if (updated) {
          sendPickupConfirmationEmail(updated).catch((err) => {
            console.error("Failed to send confirmation email:", err);
          });
          createPickupCalendarEvent(updated).catch((err) => {
            console.error("Failed to create calendar event:", err);
          });
        }

        return res.json({ verified: true, pickupRequest: updated });
      }

      return res.json({ verified: false, message: "Payment not completed" });
    } catch (error) {
      console.error("Error verifying payment:", error);
      res.status(500).json({ message: "Failed to verify payment" });
    }
  });

  app.get("/api/pickup/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const pickupRequest = await storage.getPickupRequestById(id);

      if (!pickupRequest) {
        return res.status(404).json({ message: "Pickup request not found" });
      }

      res.json(pickupRequest);
    } catch (error) {
      console.error("Error fetching pickup request:", error);
      res.status(500).json({ message: "Failed to fetch pickup request" });
    }
  });

  return httpServer;
}
