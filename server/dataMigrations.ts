import { db } from "./db";
import { warehouseIntakes, vendorInvoices, warehouseSources, recyclingCertificates, clientDirectory, jobsTable, jobBatches, newsItems } from "@shared/schema";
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
  await seedClientDirectory();
  await seedNewsItems();
}

async function seedNewsItems(): Promise<void> {
  try {
    const existing = await db.select().from(newsItems).limit(1);
    if (existing.length > 0) return;

    await db.insert(newsItems).values([
      {
        category: "press-releases",
        headline: "Kernovate Awarded $1,000 Grant from Illinois Prairie Community Foundation",
        date: "May 2026",
        dateSort: "2026-05-01",
        source: "FUNDING",
        excerpt: "Kernovate has received a $1,000 grant from the Illinois Prairie Community Foundation (IPCF) — the organization's first external grant award. The funding supports the BEDS Emergency Delivery Service, which connects donated mattresses with families in crisis across McLean County. The award reflects growing community recognition of Kernovate's model: diverting mattresses from landfill while delivering critical household goods to households in need.",
        fullText: null,
        linkUrl: null,
        linkLabel: "GRANT AWARD",
      },
      {
        category: "press-releases",
        headline: "Kernovate Signs Commercial Service Agreement with Five Star American Services",
        date: "May 11, 2026",
        dateSort: "2026-05-11",
        source: "OPERATIONS",
        excerpt: "Kernovate has signed a commercial service contract with Five Star American Services for the 2026 season, marking the organization's first major corporate vendor partnership. The agreement covers the recycling of an estimated 3,500 mattresses across multiple projects throughout the summer — a significant milestone in Kernovate's mission to scale mattress diversion operations across the region. The Five Star partnership represents a major step in Kernovate's earned income strategy, demonstrating that sustainable nonprofit operations can be built on real commercial demand.",
        fullText: null,
        linkUrl: null,
        linkLabel: "PARTNERSHIP",
      },
      {
        category: "press-releases",
        headline: "Kernovate Officially Launches as McLean County's First Dedicated Mattress Recycling Nonprofit",
        date: "November 19, 2025",
        dateSort: "2025-11-19",
        source: "ANNOUNCEMENT",
        excerpt: "Kernovate Inc. officially launched on November 19, 2025 as a 501(c)(3) nonprofit based in Bloomington, Illinois. Kernovate operates a circular mattress recycling and social services program through three integrated programs that simultaneously address solid waste diversion, housing instability, and workforce barriers. SPRINGS diverts mattresses and box springs from McLean County landfills through deconstruction and material recovery, generating the operational revenue that funds the other programs.",
        fullText: null,
        linkUrl: null,
        linkLabel: "LAUNCH",
      },
    ]);
    console.log("[dataMigrations] Seeded 3 news items");
  } catch (err) {
    console.error("[dataMigrations] seedNewsItems error:", err);
  }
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

async function seedClientDirectory(): Promise<void> {
  try {
    const existing = await db.select().from(clientDirectory);
    if (existing.length > 0) return;

    const clients = [
      { name: "Five Star American Services", type: "Commercial", contactName: "Operations Mgr", contactEmail: "ops@fivestaramerican.com", contactPhone: "(800) 555-0101", address: "1250 Industrial Dr", city: "Normal", state: "IL", notes: "Primary mattress haul partner" },
      { name: "Northern Illinois University", type: "University", contactName: "Facilities Director", contactEmail: "facilities@niu.edu", contactPhone: "(815) 753-0000", address: "1425 W Lincoln Hwy", city: "DeKalb", state: "IL", notes: "Annual residence hall turnover" },
      { name: "University of Illinois", type: "University", contactName: "Facilities Coordinator", contactEmail: "facilities@illinois.edu", contactPhone: "(217) 333-0000", address: "601 E John St", city: "Champaign", state: "IL", notes: "Residence hall mattress recycling" },
      { name: "Super 8 Hotel Mt. Vernon", type: "Hospitality", contactName: "General Manager", contactEmail: "gm@super8mtvernon.com", contactPhone: "(618) 555-0200", address: "401 S 44th St", city: "Mt. Vernon", state: "IL", notes: "Hotel mattress replacement" },
      { name: "Waste Management", type: "Commercial", contactName: "Account Rep", contactEmail: "ar@wm.com", contactPhone: "(800) 867-0000", address: "1001 Fannie Mae Dees Dr", city: "Bloomington", state: "IL", notes: "Logistics partner" },
    ];

    const inserted = await db.insert(clientDirectory).values(clients).returning();
    console.log(`[dataMigrations] Seeded ${inserted.length} client directory entries`);

    // Seed jobs after clients exist
    const clientMap: Record<string, number> = {};
    for (const c of inserted) clientMap[c.name] = c.id;

    const fiveStarId = clientMap["Five Star American Services"];
    const niuId = clientMap["Northern Illinois University"];
    const uiucId = clientMap["University of Illinois"];
    const super8Id = clientMap["Super 8 Hotel Mt. Vernon"];

    if (!fiveStarId || !niuId || !uiucId || !super8Id) return;

    const TWIN_WT = 45, QUEEN_WT = 60, KING_WT = 85;

    const jobSeeds = [
      { clientDirectoryId: fiveStarId, jobName: "NIU Patterson East Residence Hall", jobDate: "2026-05-12", status: "Complete", twin: 300, queen: 0, king: 0, weight: 300 * TWIN_WT },
      { clientDirectoryId: fiveStarId, jobName: "UIUC Wassaja Hall", jobDate: "2026-05-27", status: "Complete", twin: 525, queen: 0, king: 0, weight: 525 * TWIN_WT },
      { clientDirectoryId: super8Id, jobName: "Super 8 Mt. Vernon – Room Refresh", jobDate: "2026-05-29", status: "Complete", twin: 0, queen: 50, king: 50, weight: 17260 },
    ];

    for (const js of jobSeeds) {
      const [job] = await db.insert(jobsTable).values({ clientDirectoryId: js.clientDirectoryId, jobName: js.jobName, jobDate: js.jobDate, status: js.status }).returning();
      if (!job) continue;

      const intakeNumber = `WH-JOB-${String(job.id).padStart(4, "0")}`;
      const [intake] = await db.insert(warehouseIntakes).values({
        intakeNumber,
        source: "pickup",
        customSource: `Job: ${js.jobName}`,
        mattressTwin: js.twin,
        mattressFull: 0,
        mattressQueen: js.queen,
        mattressKing: js.king,
        boxspringTwin: 0,
        boxspringFull: 0,
        boxspringQueen: 0,
        boxspringKing: 0,
        appliance: 0,
        grill: 0,
        plasticBags: 0,
        custom: 0,
        totalWeight: js.weight,
        loggedBy: "Migration",
        status: "completed",
      }).returning();

      await db.insert(jobBatches).values({
        jobId: job.id,
        twinCount: js.twin,
        fullCount: 0,
        queenCount: js.queen,
        kingCount: js.king,
        totalWeight: js.weight,
        warehouseIntakeId: intake?.id,
      });
    }

    console.log(`[dataMigrations] Seeded ${jobSeeds.length} jobs with batches`);
  } catch (err) {
    console.error("[dataMigrations] seedClientDirectory error:", err);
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
