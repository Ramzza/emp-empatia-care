export async function register() {
  // Keep this check inline so webpack drops the Node-only import from the Edge bundle.
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const productionServer = process.env.NODE_ENV === "production" &&
      process.env.NEXT_PHASE !== "phase-production-build";
    if (productionServer) {
      const { assertProductionConfig } = await import("./lib/server/config");
      assertProductionConfig();
    }
  }
}
