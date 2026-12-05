const diagnosticCodes = new Set(["ERR_SQLITE_ERROR", "SQLITE_BUSY", "SQLITE_CANTOPEN", "ENOENT", "EACCES"]);

export function logReadFailure(route: string, error: unknown): void {
  const code = error instanceof Error && "code" in error && typeof error.code === "string"
    && diagnosticCodes.has(error.code) ? error.code : "UNCLASSIFIED";
  console.error(JSON.stringify({ event: "catalog_read_failed", route, status: 503, code }));
}