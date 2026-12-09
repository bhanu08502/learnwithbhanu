import type { Tool } from '../materials';
import { item } from './item';

export const grafana: Tool = {
  slug: 'grafana',
  name: 'Grafana',
  logo: 'grafana',
  desc: 'Visualization layer for metrics, logs, and traces: dashboards that query Prometheus, Loki, Elasticsearch, and other data sources.',
  overview:
    'Grafana turns monitoring data into dashboards people can read. It does not store most data itself; it connects to data sources such as Prometheus, Loki, Tempo, Elasticsearch, CloudWatch, Azure Monitor and SQL databases, and lets you chart them side by side. It also handles alerting, so one tool can show a problem and notify the team about it.',
  howItWorks: [
    'You add data sources: where your metrics, logs and traces live.',
    'A dashboard is a grid of panels; each panel runs a query against a data source.',
    'Grafana renders the results as graphs, stats, tables, heatmaps and more, refreshing on a schedule.',
    'Variables at the top of a dashboard (cluster, namespace, service) change every query at once.',
    'Alert rules run queries in the background and send notifications through contact points.',
  ],
  concepts: ['Dashboard: collection of panels', 'Panel: a single chart/table/stat', 'Data source: Prometheus, Loki, CloudWatch…', 'Alerting: threshold-based notifications', 'Variables: dynamic dashboard filters'],
  install: [
    { platform: 'Docker', command: 'docker run -d -p 3000:3000 grafana/grafana' },
    { platform: 'Kubernetes (Helm)', command: 'helm repo add grafana https://grafana.github.io/helm-charts && helm install grafana grafana/grafana -n monitoring' },
    { platform: 'macOS (Homebrew)', command: 'brew install grafana' },
  ],
  commands: ['grafana cli plugins install <plugin>', 'curl -H "Authorization: Bearer $TOKEN" https://grafana/api/search', 'POST /api/dashboards/db'],
  bestPractices: [
    'Start each service dashboard with the golden signals: traffic, errors, latency and saturation.',
    'Use variables instead of copying a dashboard per cluster or service.',
    'Keep dashboards as code (JSON in Git, provisioning, Terraform or Grafonnet).',
    'Organise dashboards in folders with team permissions.',
    'Link panels to logs and traces so people can drill down from a spike to its cause.',
    'Avoid very short refresh intervals on heavy dashboards; they load your data sources.',
  ],
  services: [
    {
      label: 'Dashboards',
      items: [
        item('Dashboard', 'A page of panels, with a time range and refresh rate.', 'An overview of a service, cluster or business metric.', 'Dashboards > New > New dashboard'),
        item('Panels', 'One visualisation: time series, stat, gauge, table, bar chart, heatmap, logs or traces.', 'Showing each signal in the clearest form.', 'Panel > Visualization > Time series'),
        item('Variables', 'Drop-down filters filled from a query, used inside panel queries.', 'One dashboard for every cluster, namespace or service.', 'label_values(kube_pod_info, namespace)\n\nsum(rate(http_requests_total{namespace="$namespace"}[5m]))'),
        item('Rows and repeating panels', 'Group panels, and repeat a panel or row for each variable value.', 'One latency panel per service automatically.', 'Panel > Repeat options > by variable: service'),
        item('Transformations', 'Reshape query results: join, filter, rename and calculate fields.', 'Combining data from several queries into one table.', 'Transform > Join by field > time'),
        item('Thresholds and units', 'Colour values by level and display proper units.', 'Making good and bad obvious at a glance.', 'Standard options > Unit: seconds (s)\nThresholds: 0.5 orange, 1 red'),
        item('Annotations', 'Mark events such as deploys or incidents on graphs.', 'Seeing whether a spike started with a release.', 'curl -X POST /api/annotations -d \'{"text":"deploy v2.4","tags":["deploy"]}\''),
        item('Library panels', 'Panels shared across many dashboards; edit once, update everywhere.', 'Standard SLO or error-rate panels.', 'Panel menu > More > New library panel'),
      ],
    },
    {
      label: 'Data sources',
      items: [
        item('Prometheus', 'Query metrics with PromQL.', 'Kubernetes and application metrics.', 'sum by (route) (rate(http_requests_total[5m]))'),
        item('Loki', 'Grafana\'s log store, queried with LogQL; indexes labels, not full text.', 'Cheap, label-based log search next to metrics.', '{namespace="shop", app="api"} |= "error" | json | status >= 500'),
        item('Tempo', 'Distributed tracing backend that stores traces cheaply in object storage.', 'Following one request across many services.', '{ resource.service.name = "checkout" && duration > 1s }'),
        item('Mimir', 'Horizontally scalable, long-term storage for Prometheus metrics.', 'Months of metrics from many clusters.', 'remote_write:\n  - url: http://mimir/api/v1/push'),
        item('Cloud data sources', 'CloudWatch, Azure Monitor and Google Cloud Monitoring.', 'Managed-service metrics alongside your own.', 'Connections > Add new connection > Amazon CloudWatch'),
        item('SQL and other sources', 'PostgreSQL, MySQL, Elasticsearch, InfluxDB and many plugins.', 'Business metrics and existing data stores.', 'SELECT $__timeGroup(created_at, 1h), count(*) FROM orders GROUP BY 1'),
        item('Correlations', 'Links between metrics, logs and traces (exemplars, trace IDs in logs).', 'Jumping from a slow request on a graph to its trace.', 'Data source > Derived fields > traceID'),
        item('Explore', 'Ad-hoc query view without building a dashboard.', 'Investigating an incident.', 'Explore > choose data source > run query'),
      ],
    },
    {
      label: 'Alerting',
      items: [
        item('Alert rules', 'Queries plus conditions that are evaluated on a schedule.', 'Notifying when error rate or latency crosses a threshold.', 'Query: error ratio\nCondition: IS ABOVE 0.05\nPending period: 10m'),
        item('Contact points', 'Where notifications go: email, Slack, Teams, PagerDuty, webhooks.', 'Reaching the right on-call channel.', 'Alerting > Contact points > Add contact point'),
        item('Notification policies', 'Route alerts to contact points by labels, with grouping and timing.', 'Team-based routing of alerts.', 'team=payments -> payments-oncall'),
        item('Silences and mute timings', 'Pause notifications temporarily or on a schedule.', 'Maintenance windows.', 'Alerting > Silences > New silence'),
      ],
    },
    {
      label: 'Administration & as code',
      items: [
        item('Folders and permissions', 'Organise dashboards and control who can view or edit them.', 'Team ownership.', 'Dashboards > New folder > Permissions'),
        item('Authentication', 'SSO with OAuth/OIDC, SAML or LDAP, and team sync.', 'Using company identities.', '[auth.generic_oauth]\nenabled = true'),
        item('Provisioning', 'Load data sources and dashboards from files at start-up.', 'Reproducible Grafana installs.', 'apiVersion: 1\ndatasources:\n  - name: Prometheus\n    type: prometheus\n    url: http://prometheus:9090'),
        item('Terraform provider', 'Manage dashboards, folders, alerts and data sources with Terraform.', 'Grafana configuration in the same workflow as infrastructure.', 'resource "grafana_dashboard" "api" {\n  config_json = file("dashboards/api.json")\n}'),
        item('HTTP API', 'Automate everything the UI can do.', 'Scripts and integrations.', 'curl -H "Authorization: Bearer $TOKEN" https://grafana.example.com/api/dashboards/uid/api'),
        item('Plugins', 'Extra panels, data sources and apps.', 'Adding visualisations or connectors.', 'grafana cli plugins install grafana-piechart-panel'),
        item('Grafana Cloud', 'Hosted Grafana, metrics, logs, traces and profiles.', 'Observability without running the stack yourself.', 'Grafana Cloud > Connections > Kubernetes'),
      ],
    },
  ],
};
