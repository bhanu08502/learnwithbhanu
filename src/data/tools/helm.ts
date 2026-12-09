import type { Tool } from '../materials';
import { item } from './item';

export const helm: Tool = {
  slug: 'helm',
  name: 'Helm',
  logo: 'helm',
  desc: 'Package manager for Kubernetes: bundles manifests into versioned, templated "charts" so deployments are repeatable across environments.',
  overview:
    'Deploying an app to Kubernetes usually takes many YAML files: a Deployment, Service, Ingress, ConfigMap and more. Helm bundles them into a chart, with placeholders for anything that changes between environments. You install the chart with a values file for dev, stage or prod, Helm keeps a history of every release, and you can roll back with one command.',
  howItWorks: [
    'A chart holds templates (Kubernetes YAML with Go template placeholders) and a values.yaml with defaults.',
    'helm install or upgrade merges the defaults with your values files and --set flags.',
    'Helm renders the templates into plain Kubernetes manifests and applies them to the cluster.',
    'Each install or upgrade is saved as a numbered release revision, stored as a Secret in the namespace.',
    'helm rollback re-applies an earlier revision if the new one misbehaves.',
  ],
  concepts: ['Chart: packaged app template', 'Release: a deployed chart instance', 'values.yaml: environment-specific overrides', 'Repository: chart storage', 'Rollback: revert to a prior release'],
  install: [
    { platform: 'macOS (Homebrew)', command: 'brew install helm' },
    { platform: 'Linux', command: 'curl https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3 | bash' },
    { platform: 'Windows', command: 'winget install Helm.Helm' },
  ],
  commands: ['helm install myapp ./chart', 'helm upgrade --install myapp ./chart -f values-prod.yaml', 'helm rollback myapp 1', 'helm list -A'],
  bestPractices: [
    'Use helm upgrade --install with --atomic so failed upgrades roll back automatically.',
    'Keep one values file per environment and commit them to Git.',
    'Pin chart versions; never deploy "latest" of a third-party chart.',
    'Run helm lint and helm template in CI, and validate the output against the cluster schema.',
    'Do not put secrets in values files in Git; use External Secrets, Sealed Secrets or a secret manager.',
    'Let a GitOps tool such as Argo CD or Flux apply charts in production.',
  ],
  services: [
    {
      label: 'Charts',
      items: [
        item('Chart', 'A folder with Chart.yaml, values.yaml and templates/, packaged as a .tgz.', 'Shipping an app so others can install it with one command.', 'helm create myapp\nhelm package myapp'),
        item('Chart.yaml', 'Chart metadata: name, chart version, app version and dependencies.', 'Versioning the chart separately from the app it deploys.', 'apiVersion: v2\nname: myapp\nversion: 1.3.0\nappVersion: "2.4.1"'),
        item('values.yaml', 'Default settings the templates read; users override them per environment.', 'Image tags, replica counts, resources and feature flags.', 'replicaCount: 2\nimage:\n  repository: ghcr.io/acme/myapp\n  tag: "2.4.1"'),
        item('Templates', 'Kubernetes YAML with Go template placeholders.', 'Producing different manifests from the same chart.', 'replicas: {{ .Values.replicaCount }}\nimage: "{{ .Values.image.repository }}:{{ .Values.image.tag }}"'),
        item('Helpers (_helpers.tpl)', 'Named template snippets reused across files.', 'Consistent names and labels everywhere.', '{{- define "myapp.labels" -}}\napp.kubernetes.io/name: {{ .Chart.Name }}\n{{- end }}'),
        item('Template functions', 'Sprig and Helm functions: default, quote, toYaml, include, required.', 'Safe defaults and readable templates.', 'resources:\n  {{- toYaml .Values.resources | nindent 2 }}\nhost: {{ required "host is required" .Values.host }}'),
        item('Dependencies (subcharts)', 'Charts your chart pulls in, such as a database.', 'Bundling Redis or PostgreSQL with an app for dev environments.', 'dependencies:\n  - name: redis\n    version: 20.x.x\n    repository: oci://registry-1.docker.io/bitnamicharts\n    condition: redis.enabled'),
        item('values.schema.json', 'A JSON Schema that validates user-supplied values.', 'Catching typos and wrong types before deploying.', 'helm lint ./myapp --values values-prod.yaml'),
        item('Library charts', 'Charts that only provide shared templates and are never installed alone.', 'A standard way to build Deployments across many services.', 'type: library  # in Chart.yaml'),
      ],
    },
    {
      label: 'Releases',
      items: [
        item('Release', 'One installed copy of a chart, with a name, a namespace and a revision history.', 'Running the same chart several times, such as one per tenant.', 'helm install shop ./myapp -n shop --create-namespace'),
        item('upgrade --install', 'Installs the release if missing, otherwise upgrades it.', 'One idempotent command for CI pipelines.', 'helm upgrade --install shop ./myapp -f values-prod.yaml --atomic --timeout 5m'),
        item('Rollback', 'Returns a release to an earlier revision.', 'Undoing a bad deployment quickly.', 'helm history shop\nhelm rollback shop 3'),
        item('Overriding values', 'Values files and --set flags are merged, later ones winning.', 'Environment-specific settings.', 'helm upgrade shop ./myapp -f values.yaml -f values-prod.yaml --set image.tag=2.4.2'),
        item('Inspecting a release', 'Shows the values and manifests Helm applied.', 'Debugging what is actually running.', 'helm get values shop\nhelm get manifest shop'),
        item('Uninstall', 'Removes all resources the release created.', 'Cleaning up environments.', 'helm uninstall shop -n shop'),
        item('Hooks', 'Templates that run at points in the release, such as pre-upgrade.', 'Database migrations before a new version starts.', 'annotations:\n  "helm.sh/hook": pre-upgrade\n  "helm.sh/hook-delete-policy": hook-succeeded'),
        item('Chart tests', 'Pods that run after install to check the release works.', 'Smoke tests in a pipeline.', 'helm test shop'),
      ],
    },
    {
      label: 'Repositories & tooling',
      items: [
        item('Chart repository', 'An HTTP server that hosts packaged charts and an index.', 'Installing community charts.', 'helm repo add prometheus-community https://prometheus-community.github.io/helm-charts\nhelm repo update'),
        item('OCI registries', 'Store charts in the same registry as your images.', 'One place for images and charts (ECR, ACR, GHCR, Artifact Registry).', 'helm push myapp-1.3.0.tgz oci://ghcr.io/acme/charts\nhelm install shop oci://ghcr.io/acme/charts/myapp --version 1.3.0'),
        item('Artifact Hub', 'A public search engine for Helm charts and other packages.', 'Finding a chart for common software.', 'helm search hub ingress-nginx'),
        item('helm template', 'Renders manifests locally without touching a cluster.', 'Reviewing output, or feeding it to other tools.', 'helm template shop ./myapp -f values-prod.yaml > out.yaml'),
        item('helm lint', 'Checks a chart for errors and bad practice.', 'The first step in chart CI.', 'helm lint ./myapp --strict'),
        item('helm diff plugin', 'Shows what an upgrade would change before applying it.', 'Reviewing upgrades like a terraform plan.', 'helm plugin install https://github.com/databus23/helm-diff\nhelm diff upgrade shop ./myapp -f values-prod.yaml'),
        item('Helmfile', 'Declares many releases and their values in one file.', 'Managing a whole cluster\'s add-ons together.', 'helmfile apply'),
      ],
    },
  ],
};
