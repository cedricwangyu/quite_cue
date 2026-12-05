import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { DatabaseSync } from "node:sqlite";
import { classifyDay, classifyPeriod, estimatedNotice, historicalNotice } from "../src/lib/noise.ts";
import type { Workspace } from "../src/lib/model.ts";
import { validateRealRecord } from "../src/server/data-validation.ts";
import { validateNoiseFeedback } from "../src/server/feedback-validation.ts";
import { busynessToNoise, generateRealEstimates, validateProfiles } from "../src/server/real-estimates.ts";
import { NoiseEstimationService } from "../src/server/noise-estimation.ts";
import { createSchema, insertWorkspace } from "../src/server/schema.ts";
import { insertFeedback } from "../src/server/synthetic-feedback.ts";

const records = JSON.parse(readFileSync(new URL("../data/real-records.json", import.meta.url), "utf8")) as Workspace[];
const profiles = validateProfiles(JSON.parse(readFileSync(new URL("../data/real-noise-profiles.json", import.meta.url), "utf8")));
// Sunday 2026-12-06, 12:00 PST.
const now = new Date("2026-12-06T20:00:00.000Z");

test("real venue records and noise profiles pass validation and line up", () => {
  for (const record of records) {
    assert.deepEqual(validateRealRecord(record, now), record);
    assert.equal(record.is_demo, 0);
    assert.equal(record.published, 1);
  }
  assert.equal(new Set(records.map(record => record.id)).size, records.length);
  for (const venue of profiles.venues) assert.ok(records.some(record => record.id === venue.workspace_id), String(venue.workspace_id));
  assert.equal(profiles.venues.some(venue => venue.workspace_id === 103), false, "Ada's Cafe has no Popular Times data");
});

test("busyness maps to noise at exact 40% and 70% thresholds", () => {
  for (const [percent, expected] of [[0, "Quiet"], [39, "Quiet"], [40, "Moderate"], [69, "Moderate"], [70, "Lively"], [100, "Lively"]] as const) {
    assert.equal(busynessToNoise(percent), expected);
  }
});

test("invalid profiles are rejected", () => {
  const base = { busynessToNoise: { quietBelow: 40, livelyFrom: 70 } };
  for (const venues of [
    [{ workspace_id: 1, source_reference: "x", busyness: { Mon: { "24": 50 } } }],
    [{ workspace_id: 1, source_reference: "x", busyness: { Mon: { "9": 120 } } }],
    [{ workspace_id: 1, source_reference: "x", busyness: { Monday: { "9": 50 } } }],
    [{ workspace_id: 1, source_reference: "x", levels: { Weekday: { "9": "Loud" } } }],
    [{ workspace_id: 1, source_reference: "x", levels: { Weekday: {} }, busyness: { Mon: {} } }],
    [{ workspace_id: 1, source_reference: " ", busyness: { Mon: {} } }],
    [{ workspace_id: 1, source_reference: "x", busyness: {} }, { workspace_id: 1, source_reference: "y", busyness: {} }],
  ]) assert.throws(() => validateProfiles({ ...base, venues }), JSON.stringify(venues));
  assert.throws(() => validateProfiles({ busynessToNoise: { quietBelow: 70, livelyFrom: 40 }, venues: [] }));
});

test("generated estimates are labeled, valid, in the past week and in the right Pacific buckets", () => {
  const estimates = generateRealEstimates(profiles, now);
  assert.deepEqual(estimates, generateRealEstimates(profiles, now));
  for (const estimate of estimates) {
    assert.deepEqual(validateNoiseFeedback(estimate, now), estimate);
    assert.equal(estimate.is_synthetic, 1);
    assert.equal(estimate.review_status, "approved");
    assert.ok(Date.parse(estimate.observed_at) < now.getTime() && Date.parse(estimate.observed_at) > now.getTime() - 8 * 86_400_000);
  }
  const sofia = estimates.filter(estimate => estimate.workspace_id === 101);
  assert.equal(sofia.length, 5 * 8 + 2 * 11);
  const lunch = sofia.filter(estimate => classifyDay(new Date(estimate.observed_at)) === "Weekday" && new Date(estimate.observed_at).toISOString().endsWith("20:30:00.000Z"));
  assert.equal(lunch.length, 5, "12:30 PST is 20:30 UTC");
  assert.ok(lunch.every(estimate => estimate.noise_level === "Lively" && classifyPeriod(new Date(estimate.observed_at)) === "Afternoon"));
  assert.equal(estimates.filter(estimate => estimate.workspace_id === 105 && classifyDay(new Date(estimate.observed_at)) === "Weekend").length, 7, "Cloud9 is closed Sundays");
});

test("a real venue shows labeled estimates until it has reviewed real feedback", () => {
  const directory = mkdtempSync(join(tmpdir(), "quiet-cue-real-"));
  const path = join(directory, "catalog.sqlite");
  const previous = process.env.QUIET_CUE_DB_PATH;
  const database = new DatabaseSync(path);
  createSchema(database);
  insertWorkspace(database, records[0]);
  for (const estimate of generateRealEstimates({ ...profiles, venues: profiles.venues.filter(venue => venue.workspace_id === 101) }, now)) insertFeedback(database, estimate);
  database.close();
  process.env.QUIET_CUE_DB_PATH = path;
  try {
    const service = new NoiseEstimationService({ now });
    const result = service.estimate(101, "Weekday", "Afternoon")!;
    assert.equal(result.estimate.dataSource, "synthetic");
    assert.equal(result.estimate.estimatedNoiseLevel, "Moderate", "Lively, Lively, Moderate, Quiet, Quiet");
    assert.deepEqual(result.overview.map(item => item.estimatedNoiseLevel), ["Quiet", "Moderate", null]);
    assert.deepEqual(result.notices, [historicalNotice, estimatedNotice]);
    const writable = new DatabaseSync(path);
    const observed = new Date(now.getTime() - 3 * 86_400_000 - 4 * 3_600_000).toISOString();
    writable.prepare(`INSERT INTO noise_feedback (workspace_id, noise_level, observed_at, submitted_at, source_type, is_synthetic, review_status, source_reference)
      VALUES (101, 'Quiet', ?, ?, 'field_observation', 0, 'approved', 'Test-only reviewed observation')`).run(observed, observed);
    writable.close();
    const withReal = service.estimate(101, "Weekday", "Morning")!;
    assert.ok(withReal.overview.every(item => item.dataSource === "real" || item.dataSource === "none"));
    assert.deepEqual(withReal.notices, [historicalNotice]);
  } finally {
    if (previous === undefined) delete process.env.QUIET_CUE_DB_PATH; else process.env.QUIET_CUE_DB_PATH = previous;
    rmSync(directory, { recursive: true, force: true });
  }
});

test("db:real is re-runnable and demo commands leave real venues and their estimates alone", () => {
  const directory = mkdtempSync(join(tmpdir(), "quiet-cue-real-cli-"));
  const path = join(directory, "catalog.sqlite");
  const run = (script: string, ...args: string[]) => spawnSync(process.execPath, ["--experimental-strip-types", `scripts/${script}.ts`, ...args], { env: { ...process.env, QUIET_CUE_DB_PATH: path }, encoding: "utf8" });
  const count = (sql: string) => {
    const database = new DatabaseSync(path, { readOnly: true });
    try { return Number(database.prepare(sql).get()!.total); } finally { database.close(); }
  };
  try {
    const expected = generateRealEstimates(profiles, now).length;
    let seeded = false;
    for (const script of ["seed-demo", "seed-real", "seed-real", "manage-synthetic", "seed-demo"]) {
      const result = run(script, "--now", now.toISOString());
      assert.equal(result.status, 0, `${script}: ${result.stderr}`);
      seeded ||= script === "seed-real";
      if (!seeded) continue;
      assert.equal(count("SELECT count(*) AS total FROM workspaces WHERE is_demo = 0"), records.length, script);
      assert.equal(count("SELECT count(*) AS total FROM noise_feedback WHERE workspace_id > 100"), expected, script);
      assert.equal(count("SELECT count(*) AS total FROM workspaces WHERE is_demo = 1"), 12, script);
    }
    assert.equal(run("manage-synthetic", "--clear").status, 0);
    assert.equal(count("SELECT count(*) AS total FROM workspaces"), records.length);
    assert.equal(count("SELECT count(*) AS total FROM noise_feedback"), expected);
  } finally { rmSync(directory, { recursive: true, force: true }); }
});
