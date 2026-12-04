import assert from "node:assert/strict";
import { test } from "node:test";
import { SpanKind, SpanStatusCode } from "@opentelemetry/api";
import { InMemorySpanExporter, SimpleSpanProcessor } from "@opentelemetry/sdk-trace-base";
import { NodeTracerProvider } from "@opentelemetry/sdk-trace-node";
import { correlatedErrorProcessor } from "../correlated-errors.ts";

test("a failed request and child dependency emit error records with the exported trace and span identities", async t => {
  const output = [];
  const originalError = console.error;
  t.mock.method(console, "error", (...args) => {
    const [line] = args;
    if (typeof line === "string" && line.startsWith("{")) output.push(line);
    else originalError(...args);
  });
  const exporter = new InMemorySpanExporter();
  const provider = new NodeTracerProvider({ spanProcessors: [
    correlatedErrorProcessor("fixture-project"), new SimpleSpanProcessor(exporter),
  ] });
  t.after(() => provider.shutdown());
  provider.register();
  const tracer = provider.getTracer("test");
  tracer.startActiveSpan("/private?token=fixture-secret", { kind: SpanKind.SERVER }, server => {
    const dependency = tracer.startSpan("private database credential", { kind: SpanKind.CLIENT });
    dependency.recordException(new Error("private database exception"));
    dependency.setStatus({ code: SpanStatusCode.ERROR, message: "private status" });
    dependency.end();
    server.setAttribute("http.response.status_code", 503);
    server.end();
  });
  const healthy = tracer.startSpan("healthy request", { kind: SpanKind.SERVER });
  healthy.setAttribute("http.response.status_code", 200);
  healthy.end();
  const internal = tracer.startSpan("duplicate internal signal");
  internal.setStatus({ code: SpanStatusCode.ERROR });
  internal.end();
  await provider.forceFlush();

  assert.equal(output.length, 2);
  assert.ok(output.every(line => !line.includes("private") && !line.includes("fixture-secret")));
  const logs = output.map(line => JSON.parse(line));
  const [dependency, request] = exporter.getFinishedSpans();
  assert.equal(dependency.parentSpanContext.spanId, request.spanContext().spanId);
  assert.equal(logs[0]["logging.googleapis.com/trace"], `projects/fixture-project/traces/${request.spanContext().traceId}`);
  assert.equal(logs[1]["logging.googleapis.com/trace"], logs[0]["logging.googleapis.com/trace"]);
  assert.equal(logs[0]["logging.googleapis.com/spanId"], dependency.spanContext().spanId);
  assert.equal(logs[1]["logging.googleapis.com/spanId"], request.spanContext().spanId);
  assert.equal(logs[1].http_status, 503);
  assert.equal(correlatedErrorProcessor("projects/not-a-project-id"), undefined);
});
