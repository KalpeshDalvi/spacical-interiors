export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    if (process.env.SIGNALDECK_TRACING_ENABLED !== "true") return;
    try {
      const { registerServerTraces } = await import("./telemetry/server-traces");
      registerServerTraces();
    } catch {
      console.warn("Spacical tracing was disabled because its configuration could not be initialized.");
    }
  }
}
