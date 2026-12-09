import type { Tool } from '../materials';
import { item } from './item';

export const opentelemetry: Tool = {
  slug: 'opentelemetry',
  name: 'OpenTelemetry',
  logo: 'opentelemetry',
  desc: 'The open standard for collecting traces, metrics and logs from your apps, and sending them to any observability backend.',
  overview:
    'OpenTelemetry (OTel) is a vendor-neutral way to instrument applications. You add its SDK or auto-instrumentation once, and your app produces traces, metrics and logs in one standard format (OTLP). The OpenTelemetry Collector then processes that data and sends it wherever you like: Prometheus, Grafana Tempo, Jaeger, Datadog, New Relic, CloudWatch, Azure Monitor or Google Cloud. Switching vendors no longer means re-instrumenting your code.',
  howItWorks: [
    'Your app uses an OTel SDK, or an auto-instrumentation agent that hooks into common libraries without code changes.',
    'Each incoming request starts a trace; each operation inside it becomes a span with timing and attributes.',
    'Trace context is passed to downstream services in HTTP headers, so one trace spans every hop.',
    'The SDK exports spans, metrics and logs over OTLP to an OpenTelemetry Collector.',
    'The Collector batches, filters and enriches the data, then exports it to one or more backends.',
  ],
  concepts: ['Signals: traces, metrics, logs', 'Spans and context propagation', 'OTLP: the wire protocol', 'Collector: receive, process, export', 'Semantic conventions: standard attribute names'],
  install: [
    { platform: 'Collector (Docker)', command: 'docker run -p 4317:4317 -p 4318:4318 -v ./otel.yaml:/etc/otelcol-contrib/config.yaml otel/opentelemetry-collector-contrib' },
    { platform: 'Collector (Kubernetes)', command: 'helm repo add open-telemetry https://open-telemetry.github.io/opentelemetry-helm-charts && helm install otel-collector open-telemetry/opentelemetry-collector --set mode=daemonset' },
    { platform: 'Operator (Kubernetes)', command: 'helm install otel-operator open-telemetry/opentelemetry-operator -n opentelemetry --create-namespace' },
  ],
  commands: ['opentelemetry-instrument python app.py', 'java -javaagent:opentelemetry-javaagent.jar -jar app.jar', 'node --require @opentelemetry/auto-instrumentations-node/register app.js', 'otelcol-contrib validate --config otel.yaml'],
  bestPractices: [
    'Start with auto-instrumentation, then add manual spans only around important business logic.',
    'Set service.name, service.version and deployment.environment on every service.',
    'Send telemetry to a Collector rather than straight to a vendor, so you can change backends later.',
    'Use tail sampling in the Collector to keep all errors and slow traces while dropping routine ones.',
    'Follow semantic conventions so dashboards and queries work across services.',
    'Never put secrets or personal data in span attributes or logs.',
  ],
  services: [
    {
      label: 'Signals',
      items: [
        item('Traces', 'The path of one request through your system, made of spans.', 'Finding which service or query made a request slow.', 'trace_id=4bf92f35... \n  span: GET /checkout       820ms\n    span: SELECT orders      40ms\n    span: POST /payments    700ms'),
        item('Spans', 'One timed operation with a name, attributes, events and status.', 'Measuring and describing a unit of work.', 'with tracer.start_as_current_span("charge-card") as span:\n    span.set_attribute("payment.provider", "stripe")'),
        item('Metrics', 'Counters, gauges and histograms recorded by the SDK.', 'Request rates, latency and business counts.', 'orders = meter.create_counter("orders.placed")\norders.add(1, {"country": "IN"})'),
        item('Logs', 'Structured log records that carry the current trace and span IDs.', 'Jumping from a log line straight to its trace.', 'logger.info("payment failed", extra={"order_id": 42})  # trace_id added automatically'),
        item('Baggage', 'Key-value pairs passed along with the trace context to every downstream service.', 'Propagating tenant or experiment IDs.', 'baggage.set_baggage("tenant.id", "acme")'),
        item('Resource attributes', 'Describe the thing producing telemetry: service, version, host, Pod, cloud.', 'Filtering and grouping by service and environment.', 'OTEL_RESOURCE_ATTRIBUTES=service.name=checkout,deployment.environment=prod'),
      ],
    },
    {
      label: 'Instrumentation',
      items: [
        item('Auto-instrumentation', 'Agents that instrument common frameworks and libraries with no code changes.', 'Getting traces from Java, .NET, Python, Node.js and Go apps quickly.', 'OTEL_SERVICE_NAME=checkout java -javaagent:opentelemetry-javaagent.jar -jar app.jar'),
        item('SDK configuration', 'Environment variables configure exporters, sampling and resources in every language.', 'Changing behaviour without code changes.', 'OTEL_EXPORTER_OTLP_ENDPOINT=http://otel-collector:4317\nOTEL_TRACES_SAMPLER=parentbased_traceidratio\nOTEL_TRACES_SAMPLER_ARG=0.1'),
        item('Manual instrumentation', 'Create your own spans and metrics through the API.', 'Business steps that libraries cannot see.', 'const span = tracer.startSpan("reserve-stock");\ntry { await reserve() } finally { span.end() }'),
        item('Context propagation', 'W3C traceparent headers carry trace IDs between services.', 'Connecting spans from different services into one trace.', 'traceparent: 00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01'),
        item('Operator injection', 'The Kubernetes Operator injects auto-instrumentation into Pods via an annotation.', 'Instrumenting many services on a cluster centrally.', 'metadata:\n  annotations:\n    instrumentation.opentelemetry.io/inject-java: "true"'),
        item('Semantic conventions', 'Standard attribute names such as http.request.method and db.system.', 'Consistent queries and dashboards across services.', 'span.set_attribute("http.response.status_code", 503)'),
        item('eBPF instrumentation', 'Kernel-level capture of HTTP and gRPC calls without touching the app.', 'Legacy or third-party services you cannot change.'),
      ],
    },
    {
      label: 'Collector',
      items: [
        item('Collector', 'A standalone service that receives, processes and exports telemetry.', 'Decoupling apps from backends.', 'service:\n  pipelines:\n    traces:\n      receivers: [otlp]\n      processors: [batch]\n      exporters: [otlp/tempo]'),
        item('Receivers', 'How data gets in: OTLP, Prometheus scraping, host metrics, Kafka, file logs and more.', 'Collecting from apps, hosts and existing systems.', 'receivers:\n  otlp:\n    protocols:\n      grpc: { endpoint: 0.0.0.0:4317 }\n      http: { endpoint: 0.0.0.0:4318 }'),
        item('Processors', 'Transform data in flight: batch, memory_limiter, attributes, filter, k8sattributes.', 'Adding Pod metadata, dropping noise and protecting the Collector.', 'processors:\n  memory_limiter: { limit_percentage: 80, check_interval: 1s }\n  batch: {}\n  k8sattributes: {}'),
        item('Exporters', 'Where data goes: OTLP, Prometheus remote write, Loki, vendors and clouds.', 'Sending to one or several backends.', 'exporters:\n  prometheusremotewrite:\n    endpoint: http://mimir/api/v1/push'),
        item('Tail sampling', 'Decides which traces to keep after seeing the whole trace.', 'Keeping all errors and slow requests while cutting volume.', 'tail_sampling:\n  policies:\n    - { name: errors, type: status_code, status_code: { status_codes: [ERROR] } }\n    - { name: slow, type: latency, latency: { threshold_ms: 1000 } }'),
        item('Agent vs gateway', 'Agents run next to apps (DaemonSet or sidecar); gateways are a central, scalable tier.', 'Designing a Collector deployment.', 'helm install otel-gateway open-telemetry/opentelemetry-collector --set mode=deployment --set replicaCount=3'),
        item('Distributions', 'Core, contrib, Kubernetes and vendor builds of the Collector.', 'Choosing which components are available.', 'ocb --config builder-config.yaml  # build a custom Collector'),
      ],
    },
    {
      label: 'Backends',
      items: [
        item('Open-source backends', 'Jaeger and Grafana Tempo for traces, Prometheus or Mimir for metrics, Loki for logs.', 'Self-hosted observability.', 'docker run -p 16686:16686 -p 4317:4317 jaegertracing/jaeger:latest'),
        item('Cloud backends', 'AWS X-Ray and CloudWatch, Azure Monitor Application Insights, Google Cloud Trace.', 'Managed observability in your cloud.', 'exporters:\n  awsxray: { region: us-east-1 }'),
        item('Commercial vendors', 'Datadog, New Relic, Dynatrace, Honeycomb, Elastic, Splunk and others accept OTLP.', 'Keeping the option to switch vendors.', 'exporters:\n  otlphttp:\n    endpoint: https://otlp.vendor.example\n    headers: { api-key: ${env:VENDOR_KEY} }'),
      ],
    },
  ],
};
