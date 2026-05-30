import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";
import {
  contactMessages,
  pickupRequests,
  agencies,
  agencyReferrals,
  inventoryItems,
  warehouseIntakes,
  blockedSlots,
  vendorInvoices,
  warehouseSources,
  newsItems,
  recyclingCertificates,
  pickups,
  pickupItems,
  adminUsers,
  clients,
  clientDirectory,
  jobsTable,
  jobBatches,
  jobInvoices,
  type InsertContactMessage,
  type ContactMessage,
  type FullPickupRequest,
  type PickupRequest,
  type InsertAgency,
  type Agency,
  type FullAgencyReferral,
  type AgencyReferral,
  type InsertInventoryItem,
  type InventoryItem,
  type WarehouseIntake,
  type InsertBlockedSlot,
  type BlockedSlot,
  type VendorInvoice,
  type InsertVendorInvoice,
  type WarehouseSource,
  type InsertWarehouseSource,
  type NewsItem,
  type InsertNewsItem,
  type RecyclingCertificate,
  type InsertRecyclingCertificate,
  type Pickup,
  type PickupItem,
  type CreatePickupWithItems,
  type AdminUser,
  type InsertAdminUser,
  type Client,
  type InsertClient,
  type ClientDirectory,
  type InsertClientDirectory,
  type Job,
  type InsertJob,
  type JobBatch,
  type InsertJobBatch,
  type JobInvoice,
  type InsertJobInvoice,
} from "@shared/schema";

export interface IStorage {
  // Admin users
  getAdminUsers(): Promise<AdminUser[]>;
  createAdminUser(data: InsertAdminUser): Promise<AdminUser>;
  deleteAdminUser(id: number): Promise<boolean>;
  isAdminEmail(email: string): Promise<boolean>;

  // Contact messages
  createContactMessage(message: InsertContactMessage): Promise<ContactMessage>;

  // Pickup requests
  createPickupRequest(request: FullPickupRequest): Promise<PickupRequest>;
  getPickupRequests(): Promise<PickupRequest[]>;
  getPickupRequestById(id: number): Promise<PickupRequest | null>;
  updatePickupStatus(id: number, status: string): Promise<PickupRequest | null>;
  updatePickupPaymentStatus(id: number, paymentStatus: string, stripePaymentIntentId?: string): Promise<PickupRequest | null>;
  updatePickupStripePaymentIntentId(id: number, stripePaymentIntentId: string): Promise<PickupRequest | null>;

  // Agencies
  createAgency(agency: InsertAgency): Promise<Agency>;
  getAgencies(): Promise<Agency[]>;
  getAgencyByEmail(email: string): Promise<Agency | null>;
  upsertAgencyFromReferral(name: string, email: string, phone: string, contactPerson: string, address?: string): Promise<Agency>;

  // Agency referrals
  createAgencyReferral(referral: FullAgencyReferral): Promise<AgencyReferral>;
  getAgencyReferrals(): Promise<AgencyReferral[]>;
  getAgencyReferralById(id: number): Promise<AgencyReferral | null>;
  getAgencyReferralByStripeInvoiceId(stripeInvoiceId: string): Promise<AgencyReferral | null>;
  getAgencyReferralsWithInvoice(): Promise<AgencyReferral[]>;
  updateReferralStatus(id: number, status: string): Promise<AgencyReferral | null>;
  updateReferralPaymentStatus(id: number, paymentStatus: string, stripePaymentIntentId?: string): Promise<AgencyReferral | null>;
  updateReferralStripePaymentIntentId(id: number, stripePaymentIntentId: string): Promise<AgencyReferral | null>;
  updateReferralInvoice(id: number, stripeInvoiceId: string, invoiceStatus: string): Promise<AgencyReferral | null>;
  updateReferralInvoicePaid(id: number, paidAt: Date): Promise<AgencyReferral | null>;
  updateReferralConfirmationSent(id: number): Promise<void>;

  // Inventory
  getInventoryItems(): Promise<InventoryItem[]>;
  upsertInventoryItem(item: InsertInventoryItem): Promise<InventoryItem>;
  adjustInventory(itemType: string, size: string, condition: string, delta: number): Promise<InventoryItem | null>;

  // Warehouse intakes
  createWarehouseIntake(intake: { intakeNumber: string } & Record<string, any>): Promise<WarehouseIntake>;
  getWarehouseIntakes(): Promise<WarehouseIntake[]>;
  getWarehouseIntakeById(id: number): Promise<WarehouseIntake | null>;

  // Blocked slots
  getBlockedSlots(): Promise<BlockedSlot[]>;
  createBlockedSlot(slot: InsertBlockedSlot): Promise<BlockedSlot>;
  deleteBlockedSlot(id: number): Promise<boolean>;

  // Vendor invoices
  createVendorInvoice(invoice: InsertVendorInvoice): Promise<VendorInvoice>;
  getVendorInvoices(): Promise<VendorInvoice[]>;
  getVendorInvoiceById(id: number): Promise<VendorInvoice | null>;
  updateVendorInvoiceStatus(id: number, invoiceStatus: string, hostedInvoiceUrl?: string): Promise<VendorInvoice | null>;
  updateVendorInvoice(id: number, patch: Partial<InsertVendorInvoice>): Promise<VendorInvoice | null>;
  deleteVendorInvoice(id: number): Promise<boolean>;

  // Warehouse sources
  getWarehouseSources(): Promise<WarehouseSource[]>;
  getAllWarehouseSources(): Promise<WarehouseSource[]>;
  createWarehouseSource(source: InsertWarehouseSource): Promise<WarehouseSource>;
  updateWarehouseSource(id: number, updates: Partial<InsertWarehouseSource>): Promise<WarehouseSource | null>;

  // News items
  getNewsItems(): Promise<NewsItem[]>;
  createNewsItem(item: InsertNewsItem): Promise<NewsItem>;
  updateNewsItem(id: number, updates: Partial<InsertNewsItem>): Promise<NewsItem | null>;
  deleteNewsItem(id: number): Promise<boolean>;

  // Recycling certificates
  getCertificates(): Promise<RecyclingCertificate[]>;
  createCertificate(data: InsertRecyclingCertificate): Promise<RecyclingCertificate>;
  updateCertificatePdf(id: number, pdfUrl: string): Promise<RecyclingCertificate | null>;

  // Manual pickup intake
  createPickupWithItems(data: CreatePickupWithItems): Promise<Pickup & { items: PickupItem[] }>;
  getPickupsWithItems(): Promise<(Pickup & { items: PickupItem[] })[]>;
  getPickupWithItemsById(id: string): Promise<(Pickup & { items: PickupItem[] }) | null>;
  updatePickupIntakeStatus(id: string, status: string): Promise<Pickup | null>;
  updatePickupStripePaymentLink(id: string, url: string): Promise<void>;

  // Clients
  getClients(): Promise<Client[]>;
  getClientById(id: number): Promise<Client | null>;
  createClient(client: InsertClient): Promise<Client>;
  updateClient(id: number, updates: Partial<InsertClient>): Promise<Client | null>;
  deleteClient(id: number): Promise<boolean>;

  // Client directory
  getClientDirectory(): Promise<ClientDirectory[]>;
  getClientDirectoryById(id: number): Promise<ClientDirectory | null>;
  createClientDirectoryEntry(entry: InsertClientDirectory): Promise<ClientDirectory>;
  updateClientDirectoryEntry(id: number, updates: Partial<InsertClientDirectory>): Promise<ClientDirectory | null>;
  deleteClientDirectoryEntry(id: number): Promise<boolean>;

  // Jobs
  getJobs(): Promise<Job[]>;
  getJobById(id: number): Promise<Job | null>;
  createJob(job: InsertJob): Promise<Job>;
  updateJob(id: number, updates: Partial<InsertJob>): Promise<Job | null>;
  deleteJob(id: number): Promise<boolean>;

  // Job batches
  getJobBatch(jobId: number): Promise<JobBatch | null>;
  createJobBatch(batch: InsertJobBatch & { warehouseIntakeId?: number }): Promise<JobBatch>;
  updateJobBatch(id: number, updates: Partial<InsertJobBatch>): Promise<JobBatch | null>;

  // Job invoices
  getJobInvoices(jobId: number): Promise<JobInvoice[]>;
  createJobInvoice(invoice: InsertJobInvoice): Promise<JobInvoice>;
}

export class DatabaseStorage implements IStorage {
  // Contact messages
  async createContactMessage(message: InsertContactMessage): Promise<ContactMessage> {
    const [newMessage] = await db.insert(contactMessages).values(message).returning();
    return newMessage;
  }

  // Pickup requests
  async createPickupRequest(request: FullPickupRequest): Promise<PickupRequest> {
    const [newRequest] = await db.insert(pickupRequests).values(request).returning();
    return newRequest;
  }

  async getPickupRequests(): Promise<PickupRequest[]> {
    return await db.select().from(pickupRequests).orderBy(desc(pickupRequests.createdAt));
  }

  async getPickupRequestById(id: number): Promise<PickupRequest | null> {
    const [request] = await db.select().from(pickupRequests).where(eq(pickupRequests.id, id));
    return request || null;
  }

  async updatePickupStatus(id: number, status: string): Promise<PickupRequest | null> {
    const [updated] = await db.update(pickupRequests).set({ status }).where(eq(pickupRequests.id, id)).returning();
    return updated || null;
  }

  async updatePickupPaymentStatus(id: number, paymentStatus: string, stripePaymentIntentId?: string): Promise<PickupRequest | null> {
    const updateData: any = { paymentStatus };
    if (stripePaymentIntentId) updateData.stripePaymentIntentId = stripePaymentIntentId;
    const [updated] = await db.update(pickupRequests).set(updateData).where(eq(pickupRequests.id, id)).returning();
    return updated || null;
  }

  async updatePickupStripePaymentIntentId(id: number, stripePaymentIntentId: string): Promise<PickupRequest | null> {
    const [updated] = await db.update(pickupRequests).set({ stripePaymentIntentId }).where(eq(pickupRequests.id, id)).returning();
    return updated || null;
  }

  // Agencies
  async createAgency(agency: InsertAgency): Promise<Agency> {
    const [newAgency] = await db.insert(agencies).values(agency).returning();
    return newAgency;
  }

  async getAgencies(): Promise<Agency[]> {
    return await db.select().from(agencies).orderBy(agencies.name);
  }

  async getAgencyByEmail(email: string): Promise<Agency | null> {
    const [agency] = await db.select().from(agencies).where(eq(agencies.email, email.toLowerCase()));
    return agency || null;
  }

  async upsertAgencyFromReferral(name: string, email: string, phone: string, contactPerson: string, address?: string): Promise<Agency> {
    const normalizedEmail = email.toLowerCase();
    const updateSet: Partial<typeof agencies.$inferInsert> = { name, phone, contactPerson };
    if (address !== undefined) updateSet.address = address;
    const [agency] = await db
      .insert(agencies)
      .values({ name, email: normalizedEmail, phone, contactPerson, address: address ?? null })
      .onConflictDoUpdate({
        target: agencies.email,
        set: updateSet,
      })
      .returning();
    return agency;
  }

  // Agency referrals
  async createAgencyReferral(referral: FullAgencyReferral): Promise<AgencyReferral> {
    const [newReferral] = await db.insert(agencyReferrals).values(referral).returning();
    return newReferral;
  }

  async getAgencyReferrals(): Promise<AgencyReferral[]> {
    return await db.select().from(agencyReferrals).orderBy(desc(agencyReferrals.createdAt));
  }

  async getAgencyReferralById(id: number): Promise<AgencyReferral | null> {
    const [referral] = await db.select().from(agencyReferrals).where(eq(agencyReferrals.id, id));
    return referral || null;
  }

  async getAgencyReferralByStripeInvoiceId(stripeInvoiceId: string): Promise<AgencyReferral | null> {
    const [referral] = await db.select().from(agencyReferrals).where(eq(agencyReferrals.stripeInvoiceId, stripeInvoiceId));
    return referral || null;
  }

  async getAgencyReferralsWithInvoice(): Promise<AgencyReferral[]> {
    const { isNotNull } = await import("drizzle-orm");
    return await db.select().from(agencyReferrals)
      .where(isNotNull(agencyReferrals.stripeInvoiceId))
      .orderBy(desc(agencyReferrals.createdAt));
  }

  async updateReferralStatus(id: number, status: string): Promise<AgencyReferral | null> {
    const [updated] = await db.update(agencyReferrals).set({ status }).where(eq(agencyReferrals.id, id)).returning();
    return updated || null;
  }

  async updateReferralPaymentStatus(id: number, paymentStatus: string, stripePaymentIntentId?: string): Promise<AgencyReferral | null> {
    const updateData: any = { paymentStatus };
    if (stripePaymentIntentId) updateData.stripePaymentIntentId = stripePaymentIntentId;
    const [updated] = await db.update(agencyReferrals).set(updateData).where(eq(agencyReferrals.id, id)).returning();
    return updated || null;
  }

  async updateReferralStripePaymentIntentId(id: number, stripePaymentIntentId: string): Promise<AgencyReferral | null> {
    const [updated] = await db.update(agencyReferrals).set({ stripePaymentIntentId }).where(eq(agencyReferrals.id, id)).returning();
    return updated || null;
  }

  async updateReferralInvoice(id: number, stripeInvoiceId: string, invoiceStatus: string): Promise<AgencyReferral | null> {
    const [updated] = await db.update(agencyReferrals).set({ stripeInvoiceId, invoiceStatus }).where(eq(agencyReferrals.id, id)).returning();
    return updated || null;
  }

  async updateReferralInvoicePaid(id: number, paidAt: Date): Promise<AgencyReferral | null> {
    const [updated] = await db.update(agencyReferrals).set({ invoiceStatus: "paid", paidAt }).where(eq(agencyReferrals.id, id)).returning();
    return updated || null;
  }

  async updateReferralConfirmationSent(id: number): Promise<void> {
    await db.update(agencyReferrals).set({ confirmationSentAt: new Date() }).where(eq(agencyReferrals.id, id));
  }

  // Inventory
  async getInventoryItems(): Promise<InventoryItem[]> {
    return await db.select().from(inventoryItems).orderBy(inventoryItems.itemType, inventoryItems.size);
  }

  async upsertInventoryItem(item: InsertInventoryItem): Promise<InventoryItem> {
    const existing = await db.select().from(inventoryItems)
      .where(and(
        eq(inventoryItems.itemType, item.itemType),
        eq(inventoryItems.size, item.size),
        eq(inventoryItems.condition, item.condition)
      ));

    if (existing.length > 0) {
      const [updated] = await db.update(inventoryItems)
        .set({ quantity: item.quantity, updatedAt: new Date() })
        .where(eq(inventoryItems.id, existing[0].id))
        .returning();
      return updated;
    }

    const [newItem] = await db.insert(inventoryItems).values(item).returning();
    return newItem;
  }

  async adjustInventory(itemType: string, size: string, condition: string, delta: number): Promise<InventoryItem | null> {
    const [existing] = await db.select().from(inventoryItems)
      .where(and(
        eq(inventoryItems.itemType, itemType),
        eq(inventoryItems.size, size),
        eq(inventoryItems.condition, condition)
      ));

    if (existing) {
      const newQty = Math.max(0, existing.quantity + delta);
      const [updated] = await db.update(inventoryItems)
        .set({ quantity: newQty, updatedAt: new Date() })
        .where(eq(inventoryItems.id, existing.id))
        .returning();
      return updated;
    }

    if (delta > 0) {
      const [newItem] = await db.insert(inventoryItems)
        .values({ itemType, size, condition, quantity: delta })
        .returning();
      return newItem;
    }
    return null;
  }

  // Warehouse intakes
  async createWarehouseIntake(intake: { intakeNumber: string } & Record<string, any>): Promise<WarehouseIntake> {
    const [newIntake] = await db.insert(warehouseIntakes).values(intake).returning();
    return newIntake;
  }

  async getWarehouseIntakes(): Promise<WarehouseIntake[]> {
    return await db.select().from(warehouseIntakes).orderBy(desc(warehouseIntakes.createdAt));
  }

  async getWarehouseIntakeById(id: number): Promise<WarehouseIntake | null> {
    const [intake] = await db.select().from(warehouseIntakes).where(eq(warehouseIntakes.id, id));
    return intake || null;
  }

  async updateWarehouseIntakeBolFile(id: number, bolFilePath: string): Promise<WarehouseIntake | null> {
    const [updated] = await db.update(warehouseIntakes)
      .set({ bolFilePath })
      .where(eq(warehouseIntakes.id, id))
      .returning();
    return updated || null;
  }

  async updateWarehouseIntake(id: number, patch: Partial<Omit<WarehouseIntake, "id" | "intakeNumber" | "createdAt" | "bolFilePath">>): Promise<WarehouseIntake | null> {
    const [updated] = await db.update(warehouseIntakes)
      .set(patch)
      .where(eq(warehouseIntakes.id, id))
      .returning();
    return updated || null;
  }

  async deleteWarehouseIntake(id: number): Promise<WarehouseIntake | null> {
    const [deleted] = await db.delete(warehouseIntakes)
      .where(eq(warehouseIntakes.id, id))
      .returning();
    return deleted || null;
  }

  async getInvoicedIntakeIds(): Promise<Set<number>> {
    const invoices = await db.select({ batchIds: vendorInvoices.batchIds }).from(vendorInvoices);
    const ids = new Set<number>();
    for (const inv of invoices) {
      if (inv.batchIds) for (const id of inv.batchIds) ids.add(id);
    }
    return ids;
  }

  // Blocked slots
  async getBlockedSlots(): Promise<BlockedSlot[]> {
    return await db.select().from(blockedSlots).orderBy(blockedSlots.date, blockedSlots.time);
  }

  async createBlockedSlot(slot: InsertBlockedSlot): Promise<BlockedSlot> {
    const [newSlot] = await db.insert(blockedSlots).values(slot).returning();
    return newSlot;
  }

  async deleteBlockedSlot(id: number): Promise<boolean> {
    const result = await db.delete(blockedSlots).where(eq(blockedSlots.id, id)).returning();
    return result.length > 0;
  }

  // Vendor invoices
  async createVendorInvoice(invoice: InsertVendorInvoice): Promise<VendorInvoice> {
    const [newInvoice] = await db.insert(vendorInvoices).values(invoice).returning();
    return newInvoice;
  }

  async getVendorInvoices(): Promise<VendorInvoice[]> {
    return await db.select().from(vendorInvoices).orderBy(desc(vendorInvoices.createdAt));
  }

  async getVendorInvoiceById(id: number): Promise<VendorInvoice | null> {
    const [invoice] = await db.select().from(vendorInvoices).where(eq(vendorInvoices.id, id));
    return invoice || null;
  }

  async updateVendorInvoice(id: number, patch: Partial<InsertVendorInvoice>): Promise<VendorInvoice | null> {
    const [updated] = await db.update(vendorInvoices).set(patch).where(eq(vendorInvoices.id, id)).returning();
    return updated || null;
  }

  async deleteVendorInvoice(id: number): Promise<boolean> {
    const result = await db.delete(vendorInvoices).where(eq(vendorInvoices.id, id)).returning();
    return result.length > 0;
  }

  async updateVendorInvoiceStatus(id: number, invoiceStatus: string, hostedInvoiceUrl?: string): Promise<VendorInvoice | null> {
    const updateData: any = { invoiceStatus };
    if (hostedInvoiceUrl !== undefined) updateData.hostedInvoiceUrl = hostedInvoiceUrl;
    const [updated] = await db.update(vendorInvoices).set(updateData).where(eq(vendorInvoices.id, id)).returning();
    return updated || null;
  }

  // Warehouse sources
  async getWarehouseSources(): Promise<WarehouseSource[]> {
    return await db.select().from(warehouseSources).where(eq(warehouseSources.active, true)).orderBy(warehouseSources.name);
  }

  async getAllWarehouseSources(): Promise<WarehouseSource[]> {
    return await db.select().from(warehouseSources).orderBy(warehouseSources.name);
  }

  async createWarehouseSource(source: InsertWarehouseSource): Promise<WarehouseSource> {
    const [newSource] = await db.insert(warehouseSources).values(source).returning();
    return newSource;
  }

  async updateWarehouseSource(id: number, updates: Partial<InsertWarehouseSource>): Promise<WarehouseSource | null> {
    const [updated] = await db.update(warehouseSources).set(updates).where(eq(warehouseSources.id, id)).returning();
    return updated || null;
  }

  async deleteWarehouseSource(id: number): Promise<boolean> {
    const result = await db.delete(warehouseSources).where(eq(warehouseSources.id, id)).returning();
    return result.length > 0;
  }

  // News items
  async getNewsItems(): Promise<NewsItem[]> {
    return await db.select().from(newsItems).orderBy(desc(newsItems.dateSort));
  }

  async createNewsItem(item: InsertNewsItem): Promise<NewsItem> {
    const [newItem] = await db.insert(newsItems).values(item).returning();
    return newItem;
  }

  async updateNewsItem(id: number, updates: Partial<InsertNewsItem>): Promise<NewsItem | null> {
    const [updated] = await db.update(newsItems).set(updates).where(eq(newsItems.id, id)).returning();
    return updated || null;
  }

  async deleteNewsItem(id: number): Promise<boolean> {
    const result = await db.delete(newsItems).where(eq(newsItems.id, id)).returning();
    return result.length > 0;
  }

  // Recycling certificates
  async getCertificates(): Promise<RecyclingCertificate[]> {
    return await db.select().from(recyclingCertificates).orderBy(recyclingCertificates.issueDate);
  }

  async createCertificate(data: InsertRecyclingCertificate): Promise<RecyclingCertificate> {
    const [cert] = await db.insert(recyclingCertificates).values(data).returning();
    return cert;
  }

  async updateCertificatePdf(id: number, pdfUrl: string): Promise<RecyclingCertificate | null> {
    const [updated] = await db
      .update(recyclingCertificates)
      .set({ pdfUrl })
      .where(eq(recyclingCertificates.id, id))
      .returning();
    return updated || null;
  }

  // Manual pickup intake
  async createPickupWithItems(data: CreatePickupWithItems): Promise<Pickup & { items: PickupItem[] }> {
    const { items, ...pickupData } = data;
    const [pickup] = await db.insert(pickups).values(pickupData).returning();
    const insertedItems = await db
      .insert(pickupItems)
      .values(items.map((item) => ({ ...item, pickupId: pickup.id })))
      .returning();
    return { ...pickup, items: insertedItems };
  }

  async getPickupsWithItems(): Promise<(Pickup & { items: PickupItem[] })[]> {
    const rows = await db
      .select()
      .from(pickups)
      .leftJoin(pickupItems, eq(pickupItems.pickupId, pickups.id))
      .orderBy(desc(pickups.createdAt));

    const map = new Map<string, Pickup & { items: PickupItem[] }>();
    for (const row of rows) {
      if (!map.has(row.pickups.id)) {
        map.set(row.pickups.id, { ...row.pickups, items: [] });
      }
      if (row.pickup_items) {
        map.get(row.pickups.id)!.items.push(row.pickup_items);
      }
    }
    return Array.from(map.values());
  }

  async getPickupWithItemsById(id: string): Promise<(Pickup & { items: PickupItem[] }) | null> {
    const [pickup] = await db.select().from(pickups).where(eq(pickups.id, id));
    if (!pickup) return null;
    const items = await db.select().from(pickupItems).where(eq(pickupItems.pickupId, id));
    return { ...pickup, items };
  }

  async updatePickupStripePaymentLink(id: string, url: string): Promise<void> {
    await db.update(pickups).set({ stripePaymentLink: url, updatedAt: new Date() }).where(eq(pickups.id, id));
  }

  async updatePickupIntakeStatus(id: string, status: string): Promise<Pickup | null> {
    const [updated] = await db
      .update(pickups)
      .set({ status: status as any, updatedAt: new Date() })
      .where(eq(pickups.id, id))
      .returning();
    return updated || null;
  }

  // Admin users
  async getAdminUsers(): Promise<AdminUser[]> {
    return await db.select().from(adminUsers).orderBy(adminUsers.createdAt);
  }

  async createAdminUser(data: InsertAdminUser): Promise<AdminUser> {
    const [user] = await db.insert(adminUsers).values(data).returning();
    return user;
  }

  async deleteAdminUser(id: number): Promise<boolean> {
    const result = await db.delete(adminUsers).where(eq(adminUsers.id, id)).returning();
    return result.length > 0;
  }

  async isAdminEmail(email: string): Promise<boolean> {
    const [found] = await db.select().from(adminUsers).where(eq(adminUsers.email, email.toLowerCase().trim()));
    return !!found;
  }

  // Clients
  async getClients(): Promise<Client[]> {
    return await db.select().from(clients).orderBy(clients.businessName);
  }

  async getClientById(id: number): Promise<Client | null> {
    const [client] = await db.select().from(clients).where(eq(clients.id, id));
    return client || null;
  }

  async createClient(client: InsertClient): Promise<Client> {
    const [newClient] = await db.insert(clients).values(client).returning();
    return newClient;
  }

  async updateClient(id: number, updates: Partial<InsertClient>): Promise<Client | null> {
    const [updated] = await db.update(clients).set(updates).where(eq(clients.id, id)).returning();
    return updated || null;
  }

  async deleteClient(id: number): Promise<boolean> {
    const result = await db.delete(clients).where(eq(clients.id, id)).returning();
    return result.length > 0;
  }

  // Client directory
  async getClientDirectory(): Promise<ClientDirectory[]> {
    return await db.select().from(clientDirectory).orderBy(clientDirectory.name);
  }
  async getClientDirectoryById(id: number): Promise<ClientDirectory | null> {
    const [entry] = await db.select().from(clientDirectory).where(eq(clientDirectory.id, id));
    return entry || null;
  }
  async createClientDirectoryEntry(entry: InsertClientDirectory): Promise<ClientDirectory> {
    const [newEntry] = await db.insert(clientDirectory).values(entry).returning();
    return newEntry;
  }
  async updateClientDirectoryEntry(id: number, updates: Partial<InsertClientDirectory>): Promise<ClientDirectory | null> {
    const [updated] = await db.update(clientDirectory).set(updates).where(eq(clientDirectory.id, id)).returning();
    return updated || null;
  }
  async deleteClientDirectoryEntry(id: number): Promise<boolean> {
    const result = await db.delete(clientDirectory).where(eq(clientDirectory.id, id)).returning();
    return result.length > 0;
  }

  // Jobs
  async getJobs(): Promise<Job[]> {
    return await db.select().from(jobsTable).orderBy(desc(jobsTable.createdAt));
  }
  async getJobById(id: number): Promise<Job | null> {
    const [job] = await db.select().from(jobsTable).where(eq(jobsTable.id, id));
    return job || null;
  }
  async createJob(job: InsertJob): Promise<Job> {
    const [newJob] = await db.insert(jobsTable).values(job).returning();
    return newJob;
  }
  async updateJob(id: number, updates: Partial<InsertJob>): Promise<Job | null> {
    const [updated] = await db.update(jobsTable).set(updates).where(eq(jobsTable.id, id)).returning();
    return updated || null;
  }
  async deleteJob(id: number): Promise<boolean> {
    const result = await db.delete(jobsTable).where(eq(jobsTable.id, id)).returning();
    return result.length > 0;
  }

  // Job batches
  async getJobBatch(jobId: number): Promise<JobBatch | null> {
    const [batch] = await db.select().from(jobBatches).where(eq(jobBatches.jobId, jobId));
    return batch || null;
  }
  async createJobBatch(batch: InsertJobBatch & { warehouseIntakeId?: number }): Promise<JobBatch> {
    const [newBatch] = await db.insert(jobBatches).values(batch).returning();
    return newBatch;
  }
  async updateJobBatch(id: number, updates: Partial<InsertJobBatch>): Promise<JobBatch | null> {
    const [updated] = await db.update(jobBatches).set(updates).where(eq(jobBatches.id, id)).returning();
    return updated || null;
  }

  // Job invoices
  async getJobInvoices(jobId: number): Promise<JobInvoice[]> {
    return await db.select().from(jobInvoices).where(eq(jobInvoices.jobId, jobId)).orderBy(desc(jobInvoices.createdAt));
  }
  async createJobInvoice(invoice: InsertJobInvoice): Promise<JobInvoice> {
    const [newInvoice] = await db.insert(jobInvoices).values(invoice).returning();
    return newInvoice;
  }
}

export const storage = new DatabaseStorage();
