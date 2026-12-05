import { cpus, platform, arch, release } from "node:os";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { performance } from "node:perf_hooks";

const base = new URL(process.argv[2] ?? "http://127.0.0.1:3000");
if (base.protocol !== "http:" || base.hostname !== "127.0.0.1" || base.username || base.password) {
  throw new Error("Baseline requests must target http://127.0.0.1 on the local machine.");
}
const paths = ["/api/workspaces?search=Willow&task=Quiet%20Study", "/api/workspaces/1", "/api/workspaces/1/noise-estimate"];
const catalog = await fetch(new URL("/api/workspaces", base), { redirect: "error", signal: AbortSignal.timeout(5000) });
if (!catalog.ok) throw new Error("Initialize the database and start the local server before measuring.");
const publicCount = (await catalog.json()).workspaces.length;
const results = [];
for (const path of paths) {
  const durations = [];
  const errors = [];
  for (let index = 0; index < 35; index++) {
    const start = performance.now();
    try {
      const response = await fetch(new URL(path, base), { redirect: "error", signal: AbortSignal.timeout(5000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const body = await response.json();
      if (path.includes("noise-estimate") ? body.estimate?.sampleCount < 3 : !body.workspace && !body.workspaces?.length) {
        throw new Error("Unexpected demo response");
      }
      if (index >= 5) durations.push(performance.now() - start);
    } catch {
      errors.push({ request: index + 1, phase: index < 5 ? "warmup" : "measured" });
    }
  }
  durations.sort((first, second) => first - second);
  const percentile = value => durations.length ? Number(durations[Math.ceil(value * durations.length) - 1].toFixed(3)) : null;
  results.push({ path, warmupRequests: 5, measuredRequests: 30, successfulMeasurements: durations.length, errors,
    milliseconds: { min: percentile(1 / Math.max(durations.length, 1)), p50: percentile(0.5), p95: percentile(0.95), max: percentile(1) } });
}
const report = { generatedAt: new Date().toISOString(), release: JSON.parse(readFileSync("package.json", "utf8")).version,
  environment: { node: process.version, platform: platform(), arch: arch(), osRelease: release(), cpu: cpus()[0]?.model },
  target: base.origin, publicWorkspaceCount: publicCount, concurrency: 1, mode: "Local next start; warm loopback HTTP including JSON consumption, not an SLA or load test.", results };
mkdirSync("docs/evidence", { recursive: true });
writeFileSync("docs/evidence/PERFORMANCE_BASELINE.json", JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify(report, null, 2));
if (results.some(result => result.errors.length)) process.exitCode = 1;