import { readFileSync, readdirSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const lock = JSON.parse(readFileSync("package-lock.json", "utf8"));
const groups = {};
const notices = [];
const packages = Object.entries(lock.packages).filter(([path]) => path).map(([path, entry]) => {
  const license = entry.license ?? "UNKNOWN";
  groups[license] = (groups[license] ?? 0) + 1;
  const installed = existsSync(resolve(path, "package.json"));
  const files = installed ? readdirSync(path, { withFileTypes: true })
    .filter(file => file.isFile() && /^(licen[cs]e|copying|notice|thirdparty)/i.test(file.name))
    .map(file => `${path}/${file.name}`).sort() : [];
  for (const file of files) notices.push(`SOURCE: ${file}\n${readFileSync(file, "utf8")}\n`);
  return { path, version: entry.version, license, installed, noticeFiles: files };
});
mkdirSync("docs/evidence", { recursive: true });
writeFileSync("docs/evidence/DEPENDENCY_INVENTORY.json", JSON.stringify({
  generatedAt: new Date().toISOString(), method: "Lockfile metadata and installed package notice inventory; not legal clearance or similarity scanning.",
  node: process.version, packageCount: packages.length, groups, packages,
}, null, 2) + "\n");
writeFileSync("docs/evidence/THIRD_PARTY_NOTICES.txt", notices.join("\n"));
console.log(JSON.stringify({ packages: packages.length, installed: packages.filter(entry => entry.installed).length,
  noticeFiles: notices.length, unknown: packages.filter(entry => entry.license === "UNKNOWN").length, groups }, null, 2));
if (packages.some(entry => entry.license === "UNKNOWN")) process.exitCode = 1;