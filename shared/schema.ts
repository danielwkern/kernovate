import { pgTable, text, serial, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const contactMessages = pgTable("contact_messages", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertContactMessageSchema = createInsertSchema(contactMessages).omit({ 
  id: true, 
  createdAt: true 
});

export type ContactMessage = typeof contactMessages.$inferSelect;
export type InsertContactMessage = z.infer<typeof insertContactMessageSchema>;

export type MetricsResponse = Record<string, string>;

// Pickup requests for mattress recycling scheduling
export const pickupRequests = pgTable("pickup_requests", {
  id: serial("id").primaryKey(),
  confirmationNumber: text("confirmation_number").notNull().unique(),
  
  // Contact info
  fullName: text("full_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  
  // Address
  address1: text("address1").notNull(),
  address2: text("address2"),
  city: text("city").notNull(),
  state: text("state").notNull(),
  zip: text("zip").notNull(),
  instructions: text("instructions"),
  accessType: text("access_type").default("ground"),
  gateCode: text("gate_code"),
  
  // Items
  hasMattress: boolean("has_mattress").default(false),
  hasBoxSpring: boolean("has_box_spring").default(false),
  hasBedFrame: boolean("has_bed_frame").default(false),
  hasMattressTopper: boolean("has_mattress_topper").default(false),
  hasAdjustableBase: boolean("has_adjustable_base").default(false),
  mattressSize: text("mattress_size"),
  boxSpringSize: text("box_spring_size"),
  bedFrameSize: text("bed_frame_size"),
  mattressTopperSize: text("mattress_topper_size"),
  adjustableBaseSize: text("adjustable_base_size"),
  
  // Schedule
  scheduledDate: text("scheduled_date").notNull(),
  scheduledTime: text("scheduled_time").notNull(),
  
  // Status and payment
  status: text("status").default("upcoming").notNull(), // upcoming, completed, cancelled
  amount: integer("amount").default(30).notNull(),
  
  // Stripe payment fields
  stripePaymentIntentId: text("stripe_payment_intent_id"),
  paymentStatus: text("payment_status").default("pending").notNull(), // pending, paid, failed
  
  createdAt: timestamp("created_at").defaultNow(),
});

// Schema for API input (excludes server-generated fields)
export const insertPickupRequestSchema = createInsertSchema(pickupRequests).omit({
  id: true,
  createdAt: true,
  confirmationNumber: true,
});

// Full schema including confirmation number (for internal storage use)
export const fullPickupRequestSchema = createInsertSchema(pickupRequests).omit({
  id: true,
  createdAt: true,
});

export type PickupRequest = typeof pickupRequests.$inferSelect;
export type InsertPickupRequest = z.infer<typeof insertPickupRequestSchema>;
export type FullPickupRequest = z.infer<typeof fullPickupRequestSchema>;
