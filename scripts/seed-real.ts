import { readFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { parseArgs } from "node:util";
import { databasePath } from "../src/server/database.ts";
import { createSchema, upsertWorkspace } from "../src/server/schema.ts";
import { validateRealRecord } from "../src/server/data-validation.ts";
import { normalizeTimestamp, validateNoiseFeedback } from "../src/server/feedback-validation.ts";
import { insertFeedback } from "../src/server/synthetic-feedback.ts";
import { generateRealEstimates, validateProfiles } from "../src/server/real-estimates.ts";

// Usage: npm run db:real [-- --records data/real-records.json --profiles data/real-noise-profiles.json --now <UTC ISO>]
// Re-runnable: upserts the real venues and replaces only their generated (synthetic) noise estimates.
const { values } = parseArgs({ options: {
  records: { type: "string", default: "data/real-records.json" },
  profiles: { type: "string", default: "data/real-noise-profiles.json" },
  now: { type: "string" },
} });
const now = values.now === undefined ? new Date() : new Date(normalizeTimestamp(values.now, "--now"));
const rawRecords: unknown = JSON.parse(readFileSync(values.records!, "utf8"));
if (!Array.isArray(rawRecords)) throw new Error("Real records must be a JSON array.");
const records = rawRecords.map((raw, index) => {
  try { return validateRealRecord(raw, now); } catch (error) {
    throw new Error(`Record ${index + 1}: ${error instanceof Error ? error.message : String(error)}`, { cause: error });
  }
});
if (new Set(records.map(record => record.id)).size !== records.length) throw new Error("Duplicate ID in real records.");
const profiles = validateProfiles(JSON.parse(readFileSync(values.profiles!, "utf8")));
for (const venue of profiles.venues) {
  if (!records.some(record => record.id === venue.workspace_id)) throw new Error(`Profile for workspace ${venue.workspace_id} has no matching real record.`);
}

const path = databasePath();
mkdirSync(dirname(path), { recursive: true });
const database = new DatabaseSync(path);
try {
  createSchema(database);
  database.exec("BEGIN IMMEDIATE");
  for (const record of records) upsertWorkspace(database, record);
  const ids = records.map(record => record.id);
  database.prepare(`DELETE FROM noise_feedback WHERE is_synthetic = 1 AND workspace_id IN (${ids.map(() => "?").join(",")})`).run(...ids);
  const estimates = generateRealEstimates(profiles, now);
  const maximum = Number(database.prepare("SELECT coalesce(max(id), 0) AS id FROM noise_feedback").get()!.id);
  if (!Number.isSafeInteger(maximum + estimates.length)) throw new Error("Not enough safe feedback IDs.");
  for (const [index, estimate] of estimates.entries()) insertFeedback(database, validateNoiseFeedback({ ...estimate, id: maximum + index + 1 }, now));
  database.exec("COMMIT");
  console.log(`Upserted ${records.length} real venues; generated ${estimates.length} noise estimate samples for ${profiles.venues.length} venues (reference ${now.toISOString()}). Estimates are labeled as generated, not observed.`);
} catch (error) {
  if (database.isTransaction) database.exec("ROLLBACK");
  throw error;
} finally { database.close(); }
