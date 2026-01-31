import { db } from "./db";
import { eq } from "drizzle-orm";
import {
  contactMessages,
  pickupRequests,
  type InsertContactMessage,
  type ContactMessage,
  type FullPickupRequest,
  type PickupRequest
} from "@shared/schema";

export interface IStorage {
  createContactMessage(message: InsertContactMessage): Promise<ContactMessage>;
  createPickupRequest(request: FullPickupRequest): Promise<PickupRequest>;
  getPickupRequests(): Promise<PickupRequest[]>;
  getPickupRequestById(id: number): Promise<PickupRequest | null>;
  updatePickupStatus(id: number, status: string): Promise<PickupRequest | null>;
  updatePickupPaymentStatus(id: number, paymentStatus: string, stripePaymentIntentId?: string): Promise<PickupRequest | null>;
  updatePickupStripePaymentIntentId(id: number, stripePaymentIntentId: string): Promise<PickupRequest | null>;
}

export class DatabaseStorage implements IStorage {
  async createContactMessage(message: InsertContactMessage): Promise<ContactMessage> {
    const [newMessage] = await db.insert(contactMessages).values(message).returning();
    return newMessage;
  }

  async createPickupRequest(request: FullPickupRequest): Promise<PickupRequest> {
    const [newRequest] = await db.insert(pickupRequests).values(request).returning();
    return newRequest;
  }

  async getPickupRequests(): Promise<PickupRequest[]> {
    return await db.select().from(pickupRequests).orderBy(pickupRequests.createdAt);
  }

  async updatePickupStatus(id: number, status: string): Promise<PickupRequest | null> {
    const [updated] = await db
      .update(pickupRequests)
      .set({ status })
      .where(eq(pickupRequests.id, id))
      .returning();
    return updated || null;
  }

  async getPickupRequestById(id: number): Promise<PickupRequest | null> {
    const [request] = await db
      .select()
      .from(pickupRequests)
      .where(eq(pickupRequests.id, id));
    return request || null;
  }

  async updatePickupPaymentStatus(id: number, paymentStatus: string, stripePaymentIntentId?: string): Promise<PickupRequest | null> {
    const updateData: any = { paymentStatus };
    if (stripePaymentIntentId) {
      updateData.stripePaymentIntentId = stripePaymentIntentId;
    }
    const [updated] = await db
      .update(pickupRequests)
      .set(updateData)
      .where(eq(pickupRequests.id, id))
      .returning();
    return updated || null;
  }

  async updatePickupStripePaymentIntentId(id: number, stripePaymentIntentId: string): Promise<PickupRequest | null> {
    const [updated] = await db
      .update(pickupRequests)
      .set({ stripePaymentIntentId })
      .where(eq(pickupRequests.id, id))
      .returning();
    return updated || null;
  }
}

export const storage = new DatabaseStorage();
