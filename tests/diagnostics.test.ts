import { test } from "node:test";
import assert from "node:assert/strict";
import { logReadFailure } from "../src/server/diagnostics.ts";

test("read failure diagnostics retain route and safe codes without exception details", context => {
  const logger = context.mock.method(console, "error", () => {});
  for (const error of [
    Object.assign(new Error("/private/team.sqlite SELECT secret FROM config"), { code: "ERR_SQLITE_ERROR" }),
    Object.assign(new Error("token=private"), { code: "/private/team.sqlite" }),
    "sensitive configuration",
  ]) logReadFailure("GET /api/workspaces", error);
  assert.deepEqual(logger.mock.calls.map(call => JSON.parse(call.arguments[0])), [
    { event: "catalog_read_failed", route: "GET /api/workspaces", status: 503, code: "ERR_SQLITE_ERROR" },
    { event: "catalog_read_failed", route: "GET /api/workspaces", status: 503, code: "UNCLASSIFIED" },
    { event: "catalog_read_failed", route: "GET /api/workspaces", status: 503, code: "UNCLASSIFIED" },
  ]);
});