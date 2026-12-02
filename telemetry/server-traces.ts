import { context } from "@opentelemetry/api";
import { ExportResultCode, suppressTracing, type ExportResult } from "@opentelemetry/core";
import { JsonTraceSerializer } from "@opentelemetry/otlp-transformer";
import { resourceFromAttributes } from "@opentelemetry/resources";
import { BatchSpanProcessor, TraceIdRatioBasedSampler, type ReadableSpan, type SpanExporter } from "@opentelemetry/sdk-trace-base";
import { NodeTracerProvider } from "@opentelemetry/sdk-trace-node";
import { GoogleAuth, type IdTokenClient } from "google-auth-library";
import { correlatedErrorProcessor } from "./correlated-errors";

const resource = resourceFromAttributes({ "service.name": "spacical-interiors" });
const methods = new Set(["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS", "CONNECT", "TRACE"]);
let registered = false;

function projectSpan(span: ReadableSpan): ReadableSpan {
  const method = span.attributes["http.request.method"] ?? span.attributes["http.method"];
  const status = span.attributes["http.response.status_code"] ?? span.attributes["http.status_code"];
  return {
    ...span,
    spanContext: () => span.spanContext(),
    name: "Application span",
    resource,
    events: [],
    links: [],
    status: { code: span.status.code },
    attributes: {
      ...(typeof method === "string" && methods.has(method) ? { "http.request.method": method } : {}),
      ...(typeof status === "number" && Number.isInteger(status) && status >= 100 && status <= 599
        ? { "http.response.status_code": status } : {}),
    },
  };
}

class SignalDeckExporter implements SpanExporter {
  private identity?: Promise<IdTokenClient>;
  private closed = false;
  private reportedFailure = false;

  constructor(private readonly receiver: URL, private readonly key: string, private readonly loopback: boolean) {}

  export(spans: ReadableSpan[], callback: (result: ExportResult) => void) {
    context.with(suppressTracing(context.active()), () => {
      void this.post(spans).then(
        () => callback({ code: ExportResultCode.SUCCESS }),
        () => {
          if (!this.reportedFailure) {
            this.reportedFailure = true;
            console.warn("Spacical could not export a trace batch.");
          }
          callback({ code: ExportResultCode.FAILED });
        },
      );
    });
  }

  private async post(spans: ReadableSpan[]) {
    if (this.closed) throw new Error("Trace exporter closed");
    const signal = AbortSignal.timeout(2000);
    const headers: Record<string, string> = {
      Authorization: `Bearer ${this.key}`,
      "Content-Type": "application/json",
    };
    if (!this.loopback) {
      this.identity ??= new GoogleAuth().getIdTokenClient(this.receiver.origin).catch((error) => {
        this.identity = undefined;
        throw error;
      });
      const identity = await this.identity;
      const credentials = await identity.getRequestHeaders();
      const auth = credentials.Authorization;
      if (!auth?.startsWith("Bearer ") || signal.aborted) throw new Error("Cloud Run identity unavailable");
      headers["X-Serverless-Authorization"] = auth;
    }
    const body = JsonTraceSerializer.serializeRequest(spans.map(projectSpan));
    if (!body) throw new Error("Trace serialization failed");
    const response = await fetch(new URL("/v1/traces", this.receiver), {
      method: "POST", headers, body: new TextDecoder().decode(body), redirect: "error", cache: "no-store", signal,
    });
    void response.body?.cancel().catch(() => {});
    if (!response.ok) throw new Error("Trace receiver rejected the batch");
  }

  async shutdown() {
    this.closed = true;
  }
}

export function registerServerTraces() {
  if (registered) return;
  const receiver = new URL(process.env.SIGNALDECK_TRACE_RECEIVER ?? "");
  const key = process.env.SIGNALDECK_TRACE_KEY ?? "";
  const sampleRate = Number(process.env.SIGNALDECK_TRACE_SAMPLE_RATE ?? "0.10");
  const loopback = !process.env.K_SERVICE && process.env.SIGNALDECK_TRACE_TEST_LOOPBACK === "true" &&
    receiver.protocol === "http:" && receiver.hostname === "127.0.0.1";
  const cloudRun = receiver.protocol === "https:" && receiver.hostname.endsWith(".run.app") && !receiver.port;
  if ((!loopback && !cloudRun) || receiver.username || receiver.password || receiver.pathname !== "/" ||
      receiver.search || receiver.hash || !/^[A-Za-z0-9_-]{24,128}$/.test(key) ||
      !Number.isFinite(sampleRate) || sampleRate < 0 || sampleRate > 1) throw new Error("Trace settings are invalid");

  const errorLogs = process.env.SIGNALDECK_STRUCTURED_TRACE_LOGS === "true"
    ? correlatedErrorProcessor(process.env.SIGNALDECK_TRACE_LOG_PROJECT) : undefined;
  const provider = new NodeTracerProvider({
    resource,
    sampler: new TraceIdRatioBasedSampler(sampleRate),
    spanProcessors: [...(errorLogs ? [errorLogs] : []), new BatchSpanProcessor(new SignalDeckExporter(receiver, key, loopback), {
      maxQueueSize: 256, maxExportBatchSize: 32, scheduledDelayMillis: 250, exportTimeoutMillis: 3000,
    })],
  });
  provider.register();
  registered = true;
}
