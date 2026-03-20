import { z } from 'zod';
export { 
  insertContactMessageSchema, contactMessages, 
  insertPickupRequestSchema, fullPickupRequestSchema, pickupRequests,
  insertAgencySchema, agencies,
  insertAgencyReferralSchema, clientReferralSubmitSchema, fullAgencyReferralSchema, agencyReferrals,
  insertInventoryItemSchema, inventoryItems,
  insertWarehouseIntakeSchema, warehouseIntakes,
  insertBlockedSlotSchema, blockedSlots,
} from './schema';

import { 
  insertContactMessageSchema, contactMessages, 
  insertPickupRequestSchema, fullPickupRequestSchema, pickupRequests,
  insertAgencyReferralSchema, clientReferralSubmitSchema, agencyReferrals,
  insertWarehouseIntakeSchema, warehouseIntakes,
  insertBlockedSlotSchema,
} from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  contact: {
    submit: {
      method: 'POST' as const,
      path: '/api/contact',
      input: insertContactMessageSchema,
      responses: {
        201: z.custom<typeof contactMessages.$inferSelect>(),
        400: errorSchemas.validation,
        500: errorSchemas.internal,
      },
    },
  },
  metrics: {
    get: {
      method: 'GET' as const,
      path: '/api/metrics',
      responses: {
        200: z.record(z.string()),
        500: errorSchemas.internal,
      },
    },
  },
  pickup: {
    submit: {
      method: 'POST' as const,
      path: '/api/pickup',
      input: insertPickupRequestSchema,
      responses: {
        201: z.custom<typeof pickupRequests.$inferSelect>(),
        400: errorSchemas.validation,
        500: errorSchemas.internal,
      },
    },
    list: {
      method: 'GET' as const,
      path: '/api/pickup',
      responses: {
        200: z.array(z.custom<typeof pickupRequests.$inferSelect>()),
        500: errorSchemas.internal,
      },
    },
    updateStatus: {
      method: 'PATCH' as const,
      path: '/api/pickup/:id/status',
      input: z.object({ status: z.enum(['upcoming', 'completed', 'cancelled', 'delivered']) }),
      responses: {
        200: z.custom<typeof pickupRequests.$inferSelect>(),
        404: errorSchemas.notFound,
        500: errorSchemas.internal,
      },
    },
    getSlots: {
      method: 'GET' as const,
      path: '/api/pickup/slots',
      responses: {
        200: z.array(z.object({
          date: z.string(),
          day: z.string(),
          slots: z.array(z.string()),
        })),
        500: errorSchemas.internal,
      },
    },
  },
  referral: {
    submit: {
      method: 'POST' as const,
      path: '/api/referral',
      input: clientReferralSubmitSchema,
    },
    list: {
      method: 'GET' as const,
      path: '/api/referral',
    },
    updateStatus: {
      method: 'PATCH' as const,
      path: '/api/referral/:id/status',
      input: z.object({ status: z.enum(['upcoming', 'completed', 'cancelled', 'delivered']) }),
    },
  },
  agency: {
    lookup: {
      method: 'GET' as const,
      path: '/api/agency/lookup',
    },
    list: {
      method: 'GET' as const,
      path: '/api/agency',
    },
    create: {
      method: 'POST' as const,
      path: '/api/agency',
    },
  },
  inventory: {
    list: {
      method: 'GET' as const,
      path: '/api/inventory',
    },
    adjust: {
      method: 'POST' as const,
      path: '/api/inventory/adjust',
    },
  },
  warehouseIntake: {
    submit: {
      method: 'POST' as const,
      path: '/api/warehouse-intake',
      input: insertWarehouseIntakeSchema,
    },
    list: {
      method: 'GET' as const,
      path: '/api/warehouse-intake',
    },
  },
  slots: {
    blocked: {
      method: 'GET' as const,
      path: '/api/slots/blocked',
    },
    block: {
      method: 'POST' as const,
      path: '/api/slots/block',
    },
    unblock: {
      method: 'DELETE' as const,
      path: '/api/slots/block/:id',
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
