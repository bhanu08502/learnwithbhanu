import type { Tool } from '../materials';
import { item } from './item';

export const prometheus: Tool = {
  slug: 'prometheus',
  name: 'Prometheus',
  logo: 'prometheus',
  desc: 'Pull-based metrics collection and time-series database, with PromQL for querying and Alertmanager for routing alerts.',
  overview:
    'Prometheus collects numbers about your systems over time: request rates, error counts, latency, CPU, memory, queue length. Every few seconds it scrapes a /metrics page from each target and stores the values as time series. You query them with PromQL to build dashboards, and you write alert rules that fire when something looks wrong. It is the standard for monitoring Kubernetes.',
  howItWorks: [
    'Apps and exporters expose metrics as plain text on an HTTP endpoint, usually /metrics.',
    'Prometheus discovers targets (for example from the Kubernetes API) and scrapes each one on an interval.',
    'Each sample is stored as a time series identified by a metric name and labels.',
    'PromQL queries power Grafana dashboards and recording rules.',
    'Alerting rules are evaluated continuously; firing alerts go to Alertmanager, which groups them and notifies people.',
  ],
  concepts: ['Scrape targets: endpoints exposing /metrics', 'Exporters: expose metrics for 3rd-party systems', 'PromQL: query language', 'Alerting rules', 'Service discovery'],
  install: [
    { platform: 'Kubernetes (kube-prometheus-stack)', command: 'helm repo add prometheus-community https://prometheus-community.github.io/helm-charts && helm install monitoring prometheus-community/kube-prometheus-stack -n monitoring --create-namespace' },
    { platform: 'Docker', command: 'docker run -p 9090:9090 prom/prometheus' },
    { platform: 'macOS (Homebrew)', command: 'brew install prometheus' },
  ],
  commands: ['promtool check config prometheus.yml', 'promtool check rules alerts.yml', 'rate(http_requests_total[5m])', 'sum by (job) (up)'],
  bestPractices: [
    'Keep label cardinality low: never use user IDs, request IDs or full URLs as label values.',
    'Alert on symptoms users feel (errors, latency, saturation), not on every cause.',
    'Use recording rules for expensive queries that dashboards run often.',
    'Follow naming conventions: base units and suffixes like _seconds, _bytes and _total.',
    'Run Prometheus in pairs for HA and send data to long-term storage (Thanos, Mimir or a managed service).',
    'Give every alert a runbook link and a clear severity.',
  ],
  services: [
    {
      label: 'Metrics',
      items: [
        item('Counter', 'A number that only goes up, such as requests served or errors.', 'Counting events; always query it with rate() or increase().', 'rate(http_requests_total{status=~"5.."}[5m])'),
        item('Gauge', 'A value that goes up and down, such as memory in use or queue length.', 'Current levels and sizes.', 'node_memory_MemAvailable_bytes'),
        item('Histogram', 'Counts observations in buckets so you can calculate percentiles.', 'Request latency and response sizes.', 'histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))'),
        item('Summary', 'Client-side calculated quantiles; cannot be aggregated across instances.', 'Rarely; prefer histograms.', 'rpc_duration_seconds{quantile="0.99"}'),
        item('Labels', 'Key-value pairs that make each series unique, such as method and status.', 'Slicing metrics by service, route or status code.', 'http_requests_total{method="GET", status="200"}'),
        item('Exposition format', 'The plain-text format targets serve on /metrics.', 'Checking what an app exposes.', 'curl -s localhost:8080/metrics | head'),
        item('Client libraries', 'Libraries for Go, Java, Python, Node.js and more to instrument your code.', 'Adding custom business and app metrics.', 'from prometheus_client import Counter\norders = Counter("orders_total", "Orders placed")\norders.inc()'),
      ],
    },
    {
      label: 'Collection',
      items: [
        item('Scrape config', 'Tells Prometheus which targets to scrape and how often.', 'Adding a new service to monitoring.', 'scrape_configs:\n  - job_name: api\n    scrape_interval: 15s\n    static_configs:\n      - targets: ["api:8080"]'),
        item('Service discovery', 'Finds targets automatically in Kubernetes, EC2, Azure, GCE, Consul and more.', 'Dynamic environments where IPs change.', 'kubernetes_sd_configs:\n  - role: pod'),
        item('Relabeling', 'Rewrites or filters targets and labels before or after scraping.', 'Keeping only annotated Pods; dropping noisy labels.', 'relabel_configs:\n  - source_labels: [__meta_kubernetes_pod_annotation_prometheus_io_scrape]\n    action: keep\n    regex: "true"'),
        item('Exporters', 'Small programs that translate other systems\' stats into Prometheus metrics.', 'node_exporter for hosts, blackbox for probes, and exporters for databases.', 'docker run -d -p 9100:9100 prom/node-exporter'),
        item('Blackbox exporter', 'Probes endpoints from outside over HTTP, TCP, ICMP or DNS.', 'Uptime checks and certificate expiry.', 'probe_ssl_earliest_cert_expiry - time() < 86400 * 14'),
        item('Pushgateway', 'Holds metrics pushed by short-lived jobs until Prometheus scrapes them.', 'Batch jobs that finish before they can be scraped.', 'echo "backup_last_success $(date +%s)" | curl --data-binary @- http://pushgateway:9091/metrics/job/backup'),
        item('Prometheus Operator', 'Kubernetes CRDs (ServiceMonitor, PodMonitor, PrometheusRule) that configure Prometheus.', 'Teams adding monitoring for their own apps.', 'kind: ServiceMonitor\nspec:\n  selector: { matchLabels: { app: api } }\n  endpoints:\n    - port: metrics\n      interval: 30s'),
      ],
    },
    {
      label: 'PromQL',
      items: [
        item('Selectors', 'Pick series by name and label matchers (=, !=, =~, !~).', 'Narrowing a query to one service or status.', 'http_requests_total{job="api", status=~"5.."}'),
        item('rate and increase', 'Per-second rate, or total increase, of a counter over a window.', 'Request rates and error counts.', 'sum(rate(http_requests_total[5m]))'),
        item('Aggregation', 'sum, avg, max, count and topk, grouped with by or without.', 'Totals per service, top 5 Pods by CPU.', 'topk(5, sum by (pod) (rate(container_cpu_usage_seconds_total[5m])))'),
        item('Error ratio', 'Divide error rate by total rate.', 'SLOs and error-rate alerts.', 'sum(rate(http_requests_total{status=~"5.."}[5m]))\n/ sum(rate(http_requests_total[5m]))'),
        item('Percentiles', 'histogram_quantile over bucket rates.', 'p95 and p99 latency.', 'histogram_quantile(0.99, sum by (le, route) (rate(http_request_duration_seconds_bucket[5m])))'),
        item('Prediction', 'predict_linear projects a trend forward.', 'Warning before a disk fills.', 'predict_linear(node_filesystem_avail_bytes[6h], 4 * 3600) < 0'),
        item('up and absent', 'up shows whether a scrape worked; absent fires when a series is missing.', 'Detecting dead targets and missing data.', 'up == 0\nabsent(up{job="api"})'),
      ],
    },
    {
      label: 'Alerting & scale',
      items: [
        item('Alerting rules', 'PromQL conditions that fire alerts after holding for a duration.', 'Paging on high error rates or saturation.', 'groups:\n  - name: api\n    rules:\n      - alert: HighErrorRate\n        expr: job:errors:ratio5m > 0.05\n        for: 10m\n        labels: { severity: page }\n        annotations:\n          runbook_url: https://runbooks/api-errors'),
        item('Recording rules', 'Pre-compute expensive queries into new series.', 'Fast dashboards and simpler alerts.', '- record: job:errors:ratio5m\n  expr: sum by (job) (rate(http_requests_total{status=~"5.."}[5m])) / sum by (job) (rate(http_requests_total[5m]))'),
        item('Alertmanager', 'Groups, deduplicates, silences and routes alerts to receivers.', 'Sending the right alert to the right team.', 'route:\n  group_by: [alertname, service]\n  receiver: slack\n  routes:\n    - matchers: [severity="page"]\n      receiver: pagerduty'),
        item('Silences and inhibition', 'Mute alerts during maintenance; suppress child alerts when a parent fires.', 'Avoiding alert storms.', 'amtool silence add alertname=HighErrorRate --duration=2h --comment="deploy"'),
        item('Retention and storage', 'Local TSDB keeps data for a set time (15 days by default).', 'Sizing disks and deciding what to keep.', '--storage.tsdb.retention.time=30d'),
        item('Remote write', 'Streams samples to long-term storage.', 'Thanos, Grafana Mimir, Amazon Managed Prometheus, Azure Monitor, Google Managed Prometheus.', 'remote_write:\n  - url: https://mimir.example.com/api/v1/push'),
        item('Federation and HA', 'Run two identical Prometheus servers; aggregate across clusters with Thanos or federation.', 'Monitoring that survives failures and spans clusters.', 'thanos query --endpoint=prom-a:10901 --endpoint=prom-b:10901'),
      ],
    },
  ],
};
