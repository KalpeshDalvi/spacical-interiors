import { SpanKind, SpanStatusCode, TraceFlags, isSpanContextValid } from "@opentelemetry/api";
import type { ReadableSpan, SpanProcessor } from "@opentelemetry/sdk-trace-base";

export function correlatedErrorProcessor(project: string | undefined): SpanProcessor | undefined {
  if (!project || !/^[a-z][a-z0-9-]{0,62}$/.test(project)) return undefined;

  return {
    onStart() {},
    onEnd(span: ReadableSpan) {
      if (span.kind !== SpanKind.SERVER && span.kind !== SpanKind.CLIENT) return;
      const status = span.attributes["http.response.status_code"] ?? span.attributes["http.status_code"];
      const httpError = typeof status === "number" && Number.isInteger(status) && status >= 500 && status <= 599;
      const trace = span.spanContext();
      if ((!httpError && span.status.code !== SpanStatusCode.ERROR) || !isSpanContextValid(trace)) return;

      // Use a fixed message and bounded metadata. The server may hold request or exception details on the span.
      try {
        console.error(JSON.stringify({
          severity: "ERROR",
          message: span.kind === SpanKind.SERVER ? "Application request failed" : "Application dependency call failed",
          "logging.googleapis.com/trace": `projects/${project}/traces/${trace.traceId}`,
          "logging.googleapis.com/spanId": trace.spanId,
          "logging.googleapis.com/trace_sampled": Boolean(trace.traceFlags & TraceFlags.SAMPLED),
          ...(httpError ? { http_status: status } : {}),
        }));
      } catch {
        // A logging failure must leave the application response and trace export intact.
      }
    },
    async forceFlush() {},
    async shutdown() {},
  };
}
