import { relations } from "drizzle-orm";
import { pgTable, pgEnum, serial, text, integer, boolean, timestamp, jsonb, numeric, date, uuid } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

export * from "./models/auth";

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

// ==========================================
// PICKUP REQUESTS TABLE
// ==========================================
export const pickupRequests = pgTable("pickup_requests", {
  id: serial("id").primaryKey(),
  confirmationNumber: text("confirmation_number").notNull().unique(),
  fullName: text("full_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  address1: text("address1").notNull(),
  address2: text("address2"),
  city: text("city").notNull(),
  state: text("state").notNull(),
  zip: text("zip").notNull(),
  instructions: text("instructions"),
  accessType: text("access_type").default("ground"),
  gateCode: text("gate_code"),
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
  scheduledDate: text("scheduled_date").notNull(),
  scheduledTime: text("scheduled_time").notNull(),
  serviceType: text("service_type").default("pickup").notNull(),
  status: text("status").default("upcoming").notNull(),
  amount: integer("amount").default(40).notNull(),
  stripePaymentIntentId: text("stripe_payment_intent_id"),
  paymentStatus: text("payment_status").default("pending").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPickupRequestSchema = createInsertSchema(pickupRequests).omit({
  id: true,
  createdAt: true,
  confirmationNumber: true,
});

export const fullPickupRequestSchema = createInsertSchema(pickupRequests).omit({
  id: true,
  createdAt: true,
});

export type PickupRequest = typeof pickupRequests.$inferSelect;
export type InsertPickupRequest = z.infer<typeof insertPickupRequestSchema>;
export type FullPickupRequest = z.infer<typeof fullPickupRequestSchema>;

// ==========================================
// AGENCIES TABLE
// ==========================================
export const agencies = pgTable("agencies", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone").notNull(),
  address: text("address"),
  contactPerson: text("contact_person"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertAgencySchema = createInsertSchema(agencies).omit({
  id: true,
  createdAt: true,
});

export type Agency = typeof agencies.$inferSelect;
export type InsertAgency = z.infer<typeof insertAgencySchema>;

// ==========================================
// AGENCY REFERRALS TABLE
// ==========================================
export const agencyReferrals = pgTable("agency_referrals", {
  id: serial("id").primaryKey(),
  confirmationNumber: text("confirmation_number").notNull().unique(),

  // Agency info
  agencyId: integer("agency_id"),
  agencyName: text("agency_name").notNull(),
  agencyEmail: text("agency_email").notNull(),
  agencyPhone: text("agency_phone").notNull(),
  agencyAddress: text("agency_address"),

  // Referrer info
  caseManagerName: text("case_manager_name").default("").notNull(),

  // Client delivery address
  clientName: text("client_name").notNull(),
  clientPhone: text("client_phone").default("").notNull(),
  householdType: text("household_type").default("").notNull(),
  address1: text("address1").notNull(),
  address2: text("address2"),
  city: text("city").notNull(),
  state: text("state").notNull(),
  zip: text("zip").notNull(),

  // Remote access
  remoteAccess: boolean("remote_access").default(false),
  accessMethod: text("access_method"), // lockbox, hidden_key, garage_code, other
  accessDetail: text("access_detail"),

  // Needs (piece counts by size)
  mattressTwin: integer("mattress_twin").default(0),
  mattressFull: integer("mattress_full").default(0),
  mattressQueen: integer("mattress_queen").default(0),
  mattressKing: integer("mattress_king").default(0),
  boxspringTwin: integer("boxspring_twin").default(0),
  boxspringFull: integer("boxspring_full").default(0),
  boxspringQueen: integer("boxspring_queen").default(0),
  boxspringKing: integer("boxspring_king").default(0),

  // Ovate add-ons (reserved for future rollout)
  addonSmallMove: boolean("addon_small_move").default(false),
  addonEvictionRescue: boolean("addon_eviction_rescue").default(false),
  addonApplianceHookup: boolean("addon_appliance_hookup").default(false),
  addonBareBoneToolkit: boolean("addon_bare_bone_toolkit").default(false),

  // Assessment & logistics
  urgencyLevel: text("urgency_level").default("").notNull(),
  reasonForReferral: text("reason_for_referral").default("").notNull(),
  deliveryChallenges: text("delivery_challenges").array().default([]),
  deliveryContactName: text("delivery_contact_name"),
  neededByDate: text("needed_by_date"),
  neededByReason: text("needed_by_reason"),

  // Funding
  fundingSource: text("funding_source").default("credit_card").notNull(),
  waiverReason: text("waiver_reason"),

  // Schedule
  scheduledDate: text("scheduled_date").notNull(),
  scheduledTime: text("scheduled_time").notNull(),

  // Fulfillment type
  fulfillmentType: text("fulfillment_type").default("delivery").notNull(),

  // Status and payment
  status: text("status").default("upcoming").notNull(),
  amount: integer("amount").default(30).notNull(),
  stripePaymentIntentId: text("stripe_payment_intent_id"),
  paymentStatus: text("payment_status").default("pending").notNull(),

  // Invoice billing fields
  stripeInvoiceId: text("stripe_invoice_id"),
  invoiceStatus: text("invoice_status"),
  billingContactEmail: text("billing_contact_email"),
  paidAt: timestamp("paid_at"),
  portalAccessToken: text("portal_access_token"),

  createdAt: timestamp("created_at").defaultNow(),
});

export const insertAgencyReferralSchema = createInsertSchema(agencyReferrals).omit({
  id: true,
  createdAt: true,
  confirmationNumber: true,
});

// Client-facing schema for POST /api/referral — strips server-controlled fields that must not be client-supplied
export const clientReferralSubmitSchema = insertAgencyReferralSchema.omit({
  portalAccessToken: true,
  stripeInvoiceId: true,
  invoiceStatus: true,
  paidAt: true,
  paymentStatus: true,
});

export const fullAgencyReferralSchema = createInsertSchema(agencyReferrals).omit({
  id: true,
  createdAt: true,
});

export type AgencyReferral = typeof agencyReferrals.$inferSelect;
export type InsertAgencyReferral = z.infer<typeof insertAgencyReferralSchema>;
export type FullAgencyReferral = z.infer<typeof fullAgencyReferralSchema>;

// ==========================================
// INVENTORY TABLE
// ==========================================
export const inventoryItems = pgTable("inventory_items", {
  id: serial("id").primaryKey(),
  itemType: text("item_type").notNull(), // mattress, boxspring
  size: text("size").notNull(), // twin, full, queen, king
  condition: text("condition").notNull(), // rehome_ready, to_recycle
  quantity: integer("quantity").default(0).notNull(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertInventoryItemSchema = createInsertSchema(inventoryItems).omit({
  id: true,
  updatedAt: true,
});

export type InventoryItem = typeof inventoryItems.$inferSelect;
export type InsertInventoryItem = z.infer<typeof insertInventoryItemSchema>;

// ==========================================
// WAREHOUSE INTAKES TABLE
// ==========================================
export const warehouseIntakes = pgTable("warehouse_intakes", {
  id: serial("id").primaryKey(),
  intakeNumber: text("intake_number").notNull().unique(),
  source: text("source").notNull(),
  customSource: text("custom_source"),
  bolNumber: text("bol_number"),
  mattressTwin: integer("mattress_twin").default(0).notNull(),
  mattressFull: integer("mattress_full").default(0).notNull(),
  mattressQueen: integer("mattress_queen").default(0).notNull(),
  mattressKing: integer("mattress_king").default(0).notNull(),
  boxspringTwin: integer("boxspring_twin").default(0).notNull(),
  boxspringFull: integer("boxspring_full").default(0).notNull(),
  boxspringQueen: integer("boxspring_queen").default(0).notNull(),
  boxspringKing: integer("boxspring_king").default(0).notNull(),
  appliance: integer("appliance").default(0).notNull(),
  grill: integer("grill").default(0).notNull(),
  plasticBags: integer("plastic_bags").default(0).notNull(),
  custom: integer("custom").default(0).notNull(),
  totalWeight: integer("total_weight"),
  bolFilePath: text("bol_file_path"),
  notes: text("notes"),
  loggedBy: text("logged_by"),
  status: text("status").default("completed").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertWarehouseIntakeSchema = createInsertSchema(warehouseIntakes).omit({
  id: true,
  createdAt: true,
  intakeNumber: true,
});

export type WarehouseIntake = typeof warehouseIntakes.$inferSelect;
export type InsertWarehouseIntake = z.infer<typeof insertWarehouseIntakeSchema>;

// ==========================================
// VENDOR INVOICES TABLE
// ==========================================
export const vendorInvoices = pgTable("vendor_invoices", {
  id: serial("id").primaryKey(),
  vendorName: text("vendor_name").notNull(),
  stripeInvoiceId: text("stripe_invoice_id"),
  invoiceStatus: text("invoice_status").default("pending").notNull(),
  totalAmount: integer("total_amount").notNull(),
  pieceCountBreakdown: jsonb("piece_count_breakdown"),
  billingPeriodStart: text("billing_period_start"),
  billingPeriodEnd: text("billing_period_end"),
  hostedInvoiceUrl: text("hosted_invoice_url"),
  bol: text("bol"),
  batchIds: integer("batch_ids").array(),
  createdAt: timestamp("created_at").defaultNow(),
  // Contact / load-reference fields stored so PDFs can be re-generated
  billingEmail: text("billing_email"),
  serviceDate: text("service_date"),
  contactName: text("contact_name"),
  contactTitle: text("contact_title"),
  contactPhone: text("contact_phone"),
  loadId: text("load_id"),
  carrier: text("carrier"),
  origin: text("origin"),
  plasticBagFeeCents: integer("plastic_bag_fee_cents").default(0).notNull(),
  depositPaidCents: integer("deposit_paid_cents").default(0).notNull(),
});

export const insertVendorInvoiceSchema = createInsertSchema(vendorInvoices).omit({
  id: true,
  createdAt: true,
});

export type VendorInvoice = typeof vendorInvoices.$inferSelect;
export type InsertVendorInvoice = z.infer<typeof insertVendorInvoiceSchema>;

// ==========================================
// WAREHOUSE SOURCES TABLE
// ==========================================
export const warehouseSources = pgTable("warehouse_sources", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  label: text("label").notNull(),
  active: boolean("active").default(true).notNull(),
  billable: boolean("billable").default(false).notNull(),
  billingRate: integer("billing_rate").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertWarehouseSourceSchema = createInsertSchema(warehouseSources).omit({
  id: true,
  createdAt: true,
});

export type WarehouseSource = typeof warehouseSources.$inferSelect;
export type InsertWarehouseSource = z.infer<typeof insertWarehouseSourceSchema>;

// ==========================================
// NEWS ITEMS TABLE
// ==========================================
export const newsItems = pgTable("news_items", {
  id: serial("id").primaryKey(),
  category: text("category").notNull(), // "press-releases" | "in-the-news"
  headline: text("headline").notNull(),
  date: text("date").notNull(), // display string e.g. "January 14, 2026"
  dateSort: text("date_sort").notNull(), // YYYY-MM-DD for sorting
  source: text("source").notNull(),
  excerpt: text("excerpt").notNull(),
  fullText: text("full_text"),
  linkUrl: text("link_url"),
  linkLabel: text("link_label"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertNewsItemSchema = createInsertSchema(newsItems).omit({
  id: true,
  createdAt: true,
});

export type NewsItem = typeof newsItems.$inferSelect;
export type InsertNewsItem = z.infer<typeof insertNewsItemSchema>;

// ==========================================
// RECYCLING CERTIFICATES TABLE
// ==========================================
export const recyclingCertificates = pgTable("recycling_certificates", {
  id: serial("id").primaryKey(),
  certNumber: text("cert_number").notNull(),
  clientName: text("client_name").notNull(),
  clientType: text("client_type").notNull(), // University | Hospitality | Commercial | Government | Nonprofit
  clientLocation: text("client_location").notNull(),
  mattressesRecycled: integer("mattresses_recycled").notNull(),
  poundsDiverted: integer("pounds_diverted").notNull(),
  issueDate: text("issue_date").notNull(), // YYYY-MM-DD
  pdfUrl: text("pdf_url"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertRecyclingCertificateSchema = createInsertSchema(recyclingCertificates).omit({
  id: true,
  createdAt: true,
});

export type RecyclingCertificate = typeof recyclingCertificates.$inferSelect;
export type InsertRecyclingCertificate = z.infer<typeof insertRecyclingCertificateSchema>;

// ==========================================
// BLOCKED SLOTS TABLE
// ==========================================
export const blockedSlots = pgTable("blocked_slots", {
  id: serial("id").primaryKey(),
  date: text("date").notNull(),
  time: text("time").notNull(),
  reason: text("reason"),
  isFullDay: boolean("is_full_day").default(false),
  isRecurring: boolean("is_recurring").default(false),
  recurringDay: integer("recurring_day"),
  endDate: text("end_date"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertBlockedSlotSchema = createInsertSchema(blockedSlots).omit({
  id: true,
  createdAt: true,
});

export type BlockedSlot = typeof blockedSlots.$inferSelect;
export type InsertBlockedSlot = z.infer<typeof insertBlockedSlotSchema>;

// ==========================================
// MANUAL PICKUP INTAKE — ENUMS
// ==========================================
export const pickupSourceEnum = pgEnum("pickup_source", ["phone", "soft_block_form", "walk_in", "referral"]);
export const pickupStatusEnum = pgEnum("pickup_status", ["scheduled", "in_progress", "completed", "cancelled", "no_show"]);
export const pickupWindowEnum = pgEnum("pickup_window", ["anytime", "morning", "afternoon"]);
export const paymentMethodEnum = pgEnum("payment_method", ["stripe_link", "cash_on_pickup", "invoice", "waived"]);
export const stripePaymentStatusEnum = pgEnum("stripe_payment_status", ["pending", "paid", "failed", "refunded", "not_applicable"]);
export const confirmationMethodEnum = pgEnum("confirmation_method", ["email", "sms", "both", "none"]);
export const itemTypeEnum = pgEnum("pickup_item_type", ["mattress", "box_spring", "foundation", "frame", "other"]);
export const itemSizeEnum = pgEnum("pickup_item_size", ["twin", "twin_xl", "full", "queen", "king", "cal_king", "crib", "other"]);

// ==========================================
// MANUAL PICKUP INTAKE — TABLES
// ==========================================
export const pickups = pgTable("pickups", {
  id: uuid("id").defaultRandom().primaryKey(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  createdBy: text("created_by"),

  source: pickupSourceEnum("source").notNull(),
  status: pickupStatusEnum("status").default("scheduled").notNull(),

  customerName: text("customer_name").notNull(),
  customerPhone: text("customer_phone").notNull(),
  customerEmail: text("customer_email"),

  pickupAddressLine1: text("pickup_address_line1").notNull(),
  pickupAddressLine2: text("pickup_address_line2"),
  pickupCity: text("pickup_city").notNull(),
  pickupState: text("pickup_state").default("IL").notNull(),
  pickupZip: text("pickup_zip").notNull(),
  inServiceArea: boolean("in_service_area").default(true).notNull(),
  distanceMiles: numeric("distance_miles", { precision: 6, scale: 2 }),

  scheduledDate: date("scheduled_date").notNull(),
  scheduledWindow: text("scheduled_window").default("anytime").notNull(),
  pickupNotes: text("pickup_notes"),

  baseFee: numeric("base_fee", { precision: 10, scale: 2 }).notNull(),
  distanceFee: numeric("distance_fee", { precision: 10, scale: 2 }).default("0").notNull(),
  extrasFee: numeric("extras_fee", { precision: 10, scale: 2 }).default("0").notNull(),
  totalAmount: numeric("total_amount", { precision: 10, scale: 2 }).notNull(),

  paymentMethod: paymentMethodEnum("payment_method").notNull(),
  stripePaymentLink: text("stripe_payment_link"),
  stripePaymentStatus: stripePaymentStatusEnum("stripe_payment_status").default("not_applicable").notNull(),
  paymentCollectedAt: timestamp("payment_collected_at"),

  confirmationSentAt: timestamp("confirmation_sent_at"),
  confirmationMethod: confirmationMethodEnum("confirmation_method").default("none").notNull(),

  internalNotes: text("internal_notes"),
  gcalEventId: text("gcal_event_id"),
});

export const pickupItems = pgTable("pickup_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  pickupId: uuid("pickup_id").notNull().references(() => pickups.id, { onDelete: "cascade" }),
  itemType: itemTypeEnum("item_type").notNull(),
  size: itemSizeEnum("size").notNull(),
  conditionNotes: text("condition_notes"),
});

export const pickupsRelations = relations(pickups, ({ many }) => ({
  items: many(pickupItems),
}));

export const pickupItemsRelations = relations(pickupItems, ({ one }) => ({
  pickup: one(pickups, {
    fields: [pickupItems.pickupId],
    references: [pickups.id],
  }),
}));

export const insertPickupSchema = createInsertSchema(pickups).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const selectPickupSchema = createSelectSchema(pickups);

export const insertPickupItemSchema = createInsertSchema(pickupItems).omit({
  id: true,
});

export const selectPickupItemSchema = createSelectSchema(pickupItems);

export const createPickupWithItemsSchema = insertPickupSchema.extend({
  items: z.array(insertPickupItemSchema.omit({ pickupId: true })).min(1, "At least one item required"),
});

export type Pickup = typeof pickups.$inferSelect;
export type InsertPickup = typeof pickups.$inferInsert;
export type PickupItem = typeof pickupItems.$inferSelect;
export type InsertPickupItem = typeof pickupItems.$inferInsert;
export type CreatePickupWithItems = z.infer<typeof createPickupWithItemsSchema>;

// ==========================================
// ADMIN USERS TABLE
// ==========================================
export const adminUsers = pgTable("admin_users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  addedBy: text("added_by"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertAdminUserSchema = createInsertSchema(adminUsers).omit({ id: true, createdAt: true });
export type AdminUser = typeof adminUsers.$inferSelect;
export type InsertAdminUser = z.infer<typeof insertAdminUserSchema>;

// ==========================================
// CLIENTS TABLE
// ==========================================
export const clients = pgTable("clients", {
  id: serial("id").primaryKey(),
  businessName: text("business_name").notNull(),
  contactName: text("contact_name"),
  contactPhone: text("contact_phone"),
  billingEmail: text("billing_email").notNull(),
  billingAddress: text("billing_address"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  createdBy: text("created_by"),
});

export const insertClientSchema = createInsertSchema(clients).omit({ id: true, createdAt: true });
export type Client = typeof clients.$inferSelect;
export type InsertClient = z.infer<typeof insertClientSchema>;

// ==========================================
// CLIENT DIRECTORY TABLE
// ==========================================
export const clientDirectory = pgTable("client_directory", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull().default("Commercial"),
  contactName: text("contact_name"),
  contactEmail: text("contact_email"),
  contactPhone: text("contact_phone"),
  address: text("address"),
  city: text("city"),
  state: text("state").default("IL"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertClientDirectorySchema = createInsertSchema(clientDirectory).omit({ id: true, createdAt: true });
export type ClientDirectory = typeof clientDirectory.$inferSelect;
export type InsertClientDirectory = z.infer<typeof insertClientDirectorySchema>;

// ==========================================
// JOBS TABLE
// ==========================================
export const jobsTable = pgTable("jobs", {
  id: serial("id").primaryKey(),
  clientDirectoryId: integer("client_directory_id").notNull(),
  jobName: text("job_name").notNull(),
  jobDate: text("job_date").notNull(),
  status: text("status").notNull().default("Scheduled"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertJobSchema = createInsertSchema(jobsTable).omit({ id: true, createdAt: true });
export type Job = typeof jobsTable.$inferSelect;
export type InsertJob = z.infer<typeof insertJobSchema>;

// ==========================================
// JOB BATCHES TABLE
// ==========================================
export const jobBatches = pgTable("job_batches", {
  id: serial("id").primaryKey(),
  jobId: integer("job_id").notNull(),
  twinCount: integer("twin_count").default(0).notNull(),
  fullCount: integer("full_count").default(0).notNull(),
  queenCount: integer("queen_count").default(0).notNull(),
  kingCount: integer("king_count").default(0).notNull(),
  totalWeight: integer("total_weight"),
  bolNumber: text("bol_number"),
  warehouseIntakeId: integer("warehouse_intake_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertJobBatchSchema = createInsertSchema(jobBatches).omit({ id: true, createdAt: true, warehouseIntakeId: true });
export type JobBatch = typeof jobBatches.$inferSelect;
export type InsertJobBatch = z.infer<typeof insertJobBatchSchema>;

// ==========================================
// JOB INVOICES TABLE
// ==========================================
export const jobInvoices = pgTable("job_invoices", {
  id: serial("id").primaryKey(),
  jobId: integer("job_id").notNull(),
  vendorInvoiceId: integer("vendor_invoice_id").notNull(),
  type: text("type").notNull().default("recycling"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertJobInvoiceSchema = createInsertSchema(jobInvoices).omit({ id: true, createdAt: true });
export type JobInvoice = typeof jobInvoices.$inferSelect;
export type InsertJobInvoice = z.infer<typeof insertJobInvoiceSchema>;
