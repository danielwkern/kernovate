import { db } from "./db";
import { warehouseIntakes, vendorInvoices, warehouseSources, recyclingCertificates } from "@shared/schema";
import { eq, sql, and, isNotNull, inArray } from "drizzle-orm";
import { getUncachableStripeClient } from "./stripeClient";

const INTAKE_NUMBER = "WH-SN-HIST01";

const EXPECTED_NOTES =
  "Bloomington area handoff. Nov 19, 2025 \u2013 Feb 21, 2026. Est. weight ~10,500 lb. Bases: Twin \xd76, Queen \xd71. Frame: King \xd71. Topper: Twin \xd73. Twin XL boxsprings (\xd744) logged as Twin per policy.";

export async function runDataMigrations(): Promise<void> {
  await restoreSleepNumberIntake();
  await syncVendorInvoiceStatuses();
  await seedWarehouseSources();
  await seedRecyclingCertificates();
}

async function restoreSleepNumberIntake(): Promise<void> {
  const [existing] = await db
    .select()
    .from(warehouseIntakes)
    .where(eq(warehouseIntakes.intakeNumber, INTAKE_NUMBER));

  if (existing) {
    return;
  }

  const [inserted] = await db
    .insert(warehouseIntakes)
    .values({
      intakeNumber: INTAKE_NUMBER,
      source: "sleep_number",
      customSource: null,
      mattressTwin: 16,
      mattressFull: 3,
      mattressQueen: 22,
      mattressKing: 34,
      boxspringTwin: 54,
      boxspringFull: 3,
      boxspringQueen: 12,
      boxspringKing: 0,
      totalWeight: 10500,
      notes: EXPECTED_NOTES,
      loggedBy: "Migration",
      status: "completed",
      createdAt: sql`'2026-02-21 12:00:00'::timestamp`,
    })
    .returning();

  if (!inserted) {
    throw new Error(
      `[dataMigrations] INSERT for ${INTAKE_NUMBER} returned no rows — insertion failed`
    );
  }

  const failures = verifyRow(inserted);
  if (failures.length > 0) {
    throw new Error(
      `[dataMigrations] Verification FAILED for ${INTAKE_NUMBER}:\n${failures.join("\n")}`
    );
  }

  console.log(
    `[dataMigrations] Inserted and verified warehouse intake ${INTAKE_NUMBER} (id=${inserted.id})`
  );
}

async function syncVendorInvoiceStatuses(): Promise<void> {
  try {
    const pending = await db
      .select({ id: vendorInvoices.id, stripeInvoiceId: vendorInvoices.stripeInvoiceId })
      .from(vendorInvoices)
      .where(and(eq(vendorInvoices.invoiceStatus, "pending"), isNotNull(vendorInvoices.stripeInvoiceId)));

    if (pending.length === 0) return;

    const stripe = await getUncachableStripeClient();
    let fixed = 0;
    for (const inv of pending) {
      try {
        const stripeInv = await stripe.invoices.retrieve(inv.stripeInvoiceId!);
        if (stripeInv.status === "paid" || stripeInv.status === "void") {
          await db
            .update(vendorInvoices)
            .set({ invoiceStatus: stripeInv.status })
            .where(eq(vendorInvoices.id, inv.id));
          fixed++;
          console.log(`[dataMigrations] Synced vendor invoice ${inv.id}: pending → ${stripeInv.status}`);
        }
      } catch {
        // Skip invoices that can't be retrieved
      }
    }
    if (fixed > 0) console.log(`[dataMigrations] Synced ${fixed} vendor invoice(s) from Stripe`);
  } catch (err) {
    console.error("[dataMigrations] syncVendorInvoiceStatuses error:", err);
  }
}

async function seedWarehouseSources(): Promise<void> {
  try {
    const required = [
      { name: "wm", label: "WM / Waste Management", active: true, billable: true, billingRate: 1500 },
      { name: "drop_off", label: "Drop-Off", active: true, billable: false, billingRate: 0 },
      { name: "pickup", label: "Scheduled Pickup", active: true, billable: false, billingRate: 0 },
      { name: "5_star_drop_off", label: "5 Star American Services — Drop Off", active: true, billable: true, billingRate: 700 },
      { name: "5_star_pickup", label: "5 Star American Services — Pickup", active: true, billable: true, billingRate: 1000 },
    ];
    const obsoleteNames = ["citizens", "sleep_number", "kernovate", "waste_management", "5_star"];

    const existing = await db.select().from(warehouseSources);
    const toDelete = existing.filter(s => obsoleteNames.includes(s.name));
    if (toDelete.length > 0) {
      await db.delete(warehouseSources).where(inArray(warehouseSources.name, obsoleteNames));
      console.log(`[dataMigrations] Removed ${toDelete.length} obsolete warehouse source(s)`);
    }

    const afterCleanup = await db.select({ name: warehouseSources.name }).from(warehouseSources);
    const existingNames = new Set(afterCleanup.map(s => s.name));
    const missing = required.filter(s => !existingNames.has(s.name));
    if (missing.length > 0) {
      await db.insert(warehouseSources).values(missing);
      console.log(`[dataMigrations] Seeded ${missing.length} warehouse source(s)`);
    }
  } catch (err) {
    console.error("[dataMigrations] seedWarehouseSources error:", err);
  }
}

async function seedRecyclingCertificates(): Promise<void> {
  try {
    const existing = await db.select({ certNumber: recyclingCertificates.certNumber }).from(recyclingCertificates);
    const existingNums = new Set(existing.map(c => c.certNumber));

    const seeds = [
      { certNumber: "101", clientName: "Northern Illinois University", clientType: "University",   clientLocation: "DeKalb, IL",     mattressesRecycled: 300, poundsDiverted: 13500, issueDate: "2026-05-14", pdfUrl: null },
      { certNumber: "102", clientName: "University of Illinois",       clientType: "University",   clientLocation: "Champaign, IL",  mattressesRecycled: 525, poundsDiverted: 23625, issueDate: "2026-05-29", pdfUrl: null },
      { certNumber: "103", clientName: "Super 8 Hotel",                clientType: "Hospitality",  clientLocation: "Mt. Vernon, IL", mattressesRecycled: 100, poundsDiverted: 17260, issueDate: "2026-05-29", pdfUrl: null },
    ];

    const toInsert = seeds.filter(s => !existingNums.has(s.certNumber));
    if (toInsert.length > 0) {
      await db.insert(recyclingCertificates).values(toInsert);
      console.log(`[dataMigrations] Seeded ${toInsert.length} recycling certificate(s)`);
    }
  } catch (err) {
    console.error("[dataMigrations] seedRecyclingCertificates error:", err);
  }
}

function verifyRow(row: typeof warehouseIntakes.$inferSelect): string[] {
  const checks: Array<[string, unknown, unknown]> = [
    ["source", row.source, "sleep_number"],
    ["custom_source", row.customSource, null],
    ["mattress_twin", row.mattressTwin, 16],
    ["mattress_full", row.mattressFull, 3],
    ["mattress_queen", row.mattressQueen, 22],
    ["mattress_king", row.mattressKing, 34],
    ["boxspring_twin", row.boxspringTwin, 54],
    ["boxspring_full", row.boxspringFull, 3],
    ["boxspring_queen", row.boxspringQueen, 12],
    ["boxspring_king", row.boxspringKing, 0],
    ["total_weight", row.totalWeight, 10500],
    ["logged_by", row.loggedBy, "Migration"],
    ["status", row.status, "completed"],
    ["notes", row.notes, EXPECTED_NOTES],
  ];

  return checks
    .filter(([, actual, expected]) => actual !== expected)
    .map(
      ([col, actual, expected]) =>
        `  ${col}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`
    );
}
