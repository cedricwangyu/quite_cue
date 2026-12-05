import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import type { Workspace } from "../src/lib/model.ts";
import { dayTypes, timePeriods, type NoiseFeedback } from "../src/lib/noise.ts";
import { estimateNoise } from "../src/server/noise-estimation.ts";
import { createSchema, insertWorkspace } from "../src/server/schema.ts";
import { generateSyntheticFeedback } from "../src/server/synthetic-feedback.ts";

const root = fileURLToPath(new URL("../", import.meta.url));
const reference = new Date("2026-12-04T12:00:00.000Z");

function fixture(context: TestContext) {
  const directory = mkdtempSync(join(tmpdir(), "quiet-cue-readiness-"));
  const path = join(directory, "catalog.sqlite");
  const database = new DatabaseSync(path);
  context.after(() => {
    database.close();
    rmSync(directory, { recursive: true, force: true });
  });
  createSchema(database);
  return {
    database,
    seed(...args: string[]) {
      return spawnSync(process.execPath, ["--experimental-strip-types", "scripts/seed-demo.ts", ...args], {
        cwd: root,
        env: { ...process.env, QUIET_CUE_DB_PATH: path },
        encoding: "utf8",
      });
    },
    snapshot() {
      return {
        workspaces: database.prepare("SELECT * FROM workspaces ORDER BY id").all() as unknown as Workspace[],
        feedback: database.prepare("SELECT * FROM noise_feedback ORDER BY id").all() as unknown as NoiseFeedback[],
      };
    },
  };
}

test("fixed reference and seed reproduce full CLI database rows and ordered generator output", context => {
  const { database, seed, snapshot } = fixture(context);
  const args = ["--seed", "2101", "--now", reference.toISOString()];
  const first = seed(...args);
  assert.equal(first.status, 0, first.stderr);
  const before = snapshot();
  assert.equal(before.workspaces.length, 12);
  assert.equal(before.feedback.length, 366);
  const ordered = before.workspaces.filter(workspace => workspace.is_demo === 1);
  const generated = generateSyntheticFeedback(ordered, 2101, reference);
  assert.deepEqual(generated, generateSyntheticFeedback(ordered, 2101, reference));
  assert.deepEqual(JSON.parse(JSON.stringify(before.feedback)), generated);
  const repeated = seed(...args);
  assert.equal(repeated.status, 0, repeated.stderr);
  assert.deepEqual(snapshot(), before);
  assert.deepEqual(database.prepare("PRAGMA foreign_key_check").all(), []);
});

test("default CLI time produces a current public demo with exact-bucket estimates and Cloudberry insufficient data", context => {
  const { seed, snapshot } = fixture(context);
  const startedAt = Date.now();
  const result = seed();
  const now = new Date();
  assert.equal(result.status, 0, result.stderr);
  const { workspaces, feedback } = snapshot();
  const publicWorkspaces = workspaces.filter(workspace => workspace.published === 1);
  assert.equal(workspaces.length, 12);
  assert.equal(publicWorkspaces.length, 11);
  assert.equal(workspaces.filter(workspace => workspace.published === 0).length, 1);
  assert.ok(workspaces.every(workspace => workspace.is_demo === 1));
  assert.equal(feedback.length, 366);
  assert.ok(feedback.every(record => record.is_synthetic === 1 && record.source_type === "synthetic"));
  const latestSubmission = Math.max(...feedback.map(record => Date.parse(record.submitted_at)));
  assert.ok(latestSubmission >= startedAt && latestSubmission <= now.getTime());
  assert.equal(publicWorkspaces.find(workspace => workspace.id === 10)?.name, "Cloudberry Lounge");
  for (const workspace of publicWorkspaces) {
    for (const dayType of dayTypes) {
      for (const timePeriod of timePeriods) {
        const label = `${workspace.name}: ${dayType} ${timePeriod}`;
        const estimate = estimateNoise(workspace.id, feedback, dayType, timePeriod, { now });
        assert.equal(estimate.dayType, dayType, label);
        assert.equal(estimate.timePeriod, timePeriod, label);
        assert.equal(estimate.dataSource, "synthetic", label);
        assert.equal(estimate.isSynthetic, true, label);
        if (workspace.id === 10) {
          assert.equal(estimate.sampleCount, 2, label);
          assert.equal(estimate.confidenceLabel, "Insufficient Data", label);
          assert.equal(estimate.average, null, label);
          assert.equal(estimate.estimatedNoiseLevel, null, label);
        } else {
          assert.ok(estimate.sampleCount >= 3, label);
          assert.notEqual(estimate.confidenceLabel, "Insufficient Data", label);
          assert.notEqual(estimate.average, null, label);
          assert.notEqual(estimate.estimatedNoiseLevel, null, label);
        }
      }
    }
  }
});

test("seed rolls back all demo deletions and partial inserts on a retained real workspace ID conflict", context => {
  const { database, seed, snapshot } = fixture(context);
  const args = ["--seed", "2101", "--now", reference.toISOString()];
  const initialized = seed(...args);
  assert.equal(initialized.status, 0, initialized.stderr);
  const conflicting = snapshot().workspaces.find(workspace => workspace.id === 10)!;
  database.prepare("DELETE FROM noise_feedback WHERE workspace_id = ?").run(conflicting.id);
  database.prepare("DELETE FROM workspaces WHERE id = ?").run(conflicting.id);
  insertWorkspace(database, { ...conflicting, name: "Test-only retained real ID conflict", is_demo: 0, published: 0 });
  const before = snapshot();
  const result = seed(...args);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /UNIQUE constraint failed: workspaces.id/);
  assert.deepEqual(snapshot(), before);
  assert.deepEqual(database.prepare("PRAGMA foreign_key_check").all(), []);
});