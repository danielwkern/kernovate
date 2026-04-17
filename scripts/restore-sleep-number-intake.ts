import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import { eq, sql } from "drizzle-orm";
import { warehouseIntakes } from "../shared/schema";

const INTAKE_NUMBER = "WH-SN-HIST01";

const EXPECTED_NOTES =
  "Bloomington area handoff. Nov 19, 2025 \u2013 Feb 21, 2026. Est. weight ~10,500 lb. Bases: Twin \xd76, Queen \xd71. Frame: King \xd71. Topper: Twin \xd73. Twin XL boxsprings (\xd744) logged as Twin per policy.";

async function run() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not set");
  }

  const pool = new pg.Pool({ connectionString: databaseUrl });
  const db = drizzle(pool);

  try {
    const [existing] = await db
      .select()
      .from(warehouseIntakes)
      .where(eq(warehouseIntakes.intakeNumber, INTAKE_NUMBER));

    if (existing) {
      console.log(
        `[restore-sleep-number] Row ${INTAKE_NUMBER} already exists (id=${existing.id}). Verifying values...`
      );
      verifyRow(existing);
      console.log(`[restore-sleep-number] Verification passed.`);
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
      throw new Error("INSERT returned no rows — insertion failed");
    }

    console.log(
      `[restore-sleep-number] Inserted ${INTAKE_NUMBER} (id=${inserted.id}). Verifying...`
    );
    verifyRow(inserted);
    console.log(`[restore-sleep-number] Verification passed.`);
  } finally {
    await pool.end();
  }
}

function verifyRow(row: typeof warehouseIntakes.$inferSelect) {
  const checks: Array<[string, unknown, unknown]> = [
    ["intake_number", row.intakeNumber, INTAKE_NUMBER],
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

  const failures: string[] = [];
  for (const [col, actual, expected] of checks) {
    if (actual !== expected) {
      failures.push(
        `  ${col}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`
      );
    }
  }

  if (failures.length > 0) {
    throw new Error(
      `[restore-sleep-number] Verification FAILED for ${INTAKE_NUMBER}:\n${failures.join("\n")}`
    );
  }
}

export { run };

if (process.argv[1] && process.argv[1].includes("restore-sleep-number-intake")) {
  run().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
