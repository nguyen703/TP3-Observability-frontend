import { trace } from "@opentelemetry/api";
import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http";
import { registerInstrumentations } from "@opentelemetry/instrumentation";
import { FetchInstrumentation } from "@opentelemetry/instrumentation-fetch";
import { resourceFromAttributes } from "@opentelemetry/resources";
import {
  BatchSpanProcessor,
  WebTracerProvider,
} from "@opentelemetry/sdk-trace-web";
import { ATTR_SERVICE_NAME } from "@opentelemetry/semantic-conventions";

const collectorOptions = {
  url: "http://localhost:4318/v1/traces",
  concurrencyLimit: 100,
};

const exporter = new OTLPTraceExporter(collectorOptions);

const provider = new WebTracerProvider({
  resource: resourceFromAttributes({
    [ATTR_SERVICE_NAME]: "tp3-frontend",
  }),
  spanProcessors: [
    new BatchSpanProcessor(exporter, {
      maxQueueSize: 100,
      maxExportBatchSize: 1, // Changed to 1 for immediate export
      scheduledDelayMillis: 1000,
      exportTimeoutMillis: 30000,
    }),
  ],
});

provider.register();

registerInstrumentations({
  instrumentations: [
    new FetchInstrumentation({
      propagateTraceHeaderCorsUrls: [/.+/g],
      ignoreUrls: [/localhost:4318/], // Don't trace the trace exporter itself
    }),
  ],
});

console.log("OpenTelemetry initialized for Frontend!");

// Create a test span to verify everything works
const tracer = trace.getTracer("test-tracer");
const span = tracer.startSpan("test-span");
span.end();
console.log("Test span created and ended");
