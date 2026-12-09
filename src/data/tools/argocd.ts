import type { Tool } from '../materials';
import { item } from './item';

export const argocd: Tool = {
  slug: 'argo-cd',
  name: 'Argo CD',
  logo: 'argocd',
  desc: 'GitOps continuous delivery for Kubernetes: Git holds the desired state and Argo CD keeps clusters in sync with it.',
  overview:
    'Argo CD makes Git the single source of truth for what runs in your Kubernetes clusters. Instead of a pipeline pushing changes into the cluster, Argo CD runs inside the cluster, watches a Git repository and pulls changes in. If someone edits the cluster by hand, Argo CD notices the drift and can put it back. Rolling back is just reverting a commit.',
  howItWorks: [
    'You store Kubernetes manifests, Helm charts or Kustomize overlays in a Git repository.',
    'An Application object tells Argo CD which repo path to deploy to which cluster and namespace.',
    'Argo CD renders the manifests and compares them with what is live in the cluster.',
    'If they differ, the app is "OutOfSync"; Argo CD syncs it manually or automatically.',
    'It keeps watching: new commits are rolled out, and manual changes in the cluster are reported or reverted.',
  ],
  concepts: ['Application: what to deploy where', 'Sync: make the cluster match Git', 'Health: is the app actually working', 'Project: guardrails for teams', 'ApplicationSet: generate many apps'],
  install: [
    { platform: 'Kubernetes (manifests)', command: 'kubectl create namespace argocd && kubectl apply -n argocd -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml' },
    { platform: 'Kubernetes (Helm)', command: 'helm repo add argo https://argoproj.github.io/argo-helm && helm install argocd argo/argo-cd -n argocd --create-namespace' },
    { platform: 'CLI (macOS)', command: 'brew install argocd' },
  ],
  commands: ['argocd login argocd.example.com --sso', 'argocd app list', 'argocd app sync shop', 'argocd app diff shop', 'argocd app rollback shop'],
  bestPractices: [
    'Keep application source code and deployment manifests in separate repositories.',
    'Have CI update the image tag in the config repo (by commit or Image Updater) instead of running kubectl.',
    'Enable automated sync with selfHeal and prune once a team trusts the setup.',
    'Use AppProjects to limit which repos, clusters and namespaces each team can deploy to.',
    'Use SSO with RBAC; disable the local admin account after setup.',
    'Manage Argo CD itself with Argo CD (app of apps) so its config is in Git too.',
  ],
  services: [
    {
      label: 'Core objects',
      items: [
        item('Application', 'Links a source (repo, path, revision) to a destination (cluster, namespace).', 'Deploying one app or component.', 'apiVersion: argoproj.io/v1alpha1\nkind: Application\nmetadata: { name: shop, namespace: argocd }\nspec:\n  project: default\n  source:\n    repoURL: https://github.com/acme/deploy\n    path: apps/shop/overlays/prod\n    targetRevision: main\n  destination:\n    server: https://kubernetes.default.svc\n    namespace: shop'),
        item('AppProject', 'Groups applications and restricts their sources, destinations and resource types.', 'Multi-team clusters with guardrails.', 'kind: AppProject\nspec:\n  sourceRepos: ["https://github.com/acme/*"]\n  destinations:\n    - { server: "*", namespace: "team-a-*" }'),
        item('ApplicationSet', 'Generates many Applications from a template and a generator.', 'One app per cluster, per environment or per folder.', 'kind: ApplicationSet\nspec:\n  generators:\n    - clusters: {}\n  template:\n    metadata: { name: "{{name}}-monitoring" }\n    spec:\n      destination: { server: "{{server}}", namespace: monitoring }'),
        item('App of apps', 'A parent Application whose manifests are other Applications.', 'Bootstrapping a whole cluster from one entry point.', 'argocd app create root --repo https://github.com/acme/deploy --path bootstrap --dest-server https://kubernetes.default.svc --dest-namespace argocd'),
      ],
    },
    {
      label: 'Sync & health',
      items: [
        item('Sync status', 'Synced means the cluster matches Git; OutOfSync means it does not.', 'Spotting pending changes and drift.', 'argocd app get shop'),
        item('Health status', 'Healthy, Progressing, Degraded or Missing, based on each resource\'s real state.', 'Knowing whether a deploy actually worked.', 'argocd app wait shop --health --timeout 300'),
        item('Automated sync', 'Applies new commits automatically.', 'Hands-off continuous delivery.', 'syncPolicy:\n  automated:\n    prune: true\n    selfHeal: true'),
        item('Self-heal', 'Reverts manual changes made directly in the cluster.', 'Keeping Git the only way to change production.', 'syncPolicy:\n  automated: { selfHeal: true }'),
        item('Prune', 'Deletes resources that were removed from Git.', 'Avoiding orphaned objects.', 'argocd app sync shop --prune'),
        item('Sync waves and hooks', 'Order resources during a sync, and run jobs before or after it.', 'Running migrations before the new version starts.', 'metadata:\n  annotations:\n    argocd.argoproj.io/hook: PreSync\n    argocd.argoproj.io/sync-wave: "-1"'),
        item('Sync options', 'Per-app or per-resource behaviour, such as server-side apply or creating namespaces.', 'Large CRDs and new namespaces.', 'syncOptions:\n  - CreateNamespace=true\n  - ServerSideApply=true'),
        item('Diff and rollback', 'See exactly what would change, and return to an earlier synced revision.', 'Safe reviews and quick recovery.', 'argocd app diff shop\nargocd app history shop\nargocd app rollback shop 12'),
        item('Ignore differences', 'Tells Argo CD to ignore fields changed by other controllers.', 'Replicas managed by an HPA.', 'ignoreDifferences:\n  - group: apps\n    kind: Deployment\n    jsonPointers: [/spec/replicas]'),
      ],
    },
    {
      label: 'Sources & clusters',
      items: [
        item('Supported sources', 'Plain YAML, Kustomize, Helm charts and Jsonnet, from Git or OCI registries.', 'Using whatever format your team already has.', 'source:\n  chart: ingress-nginx\n  repoURL: https://kubernetes.github.io/ingress-nginx\n  targetRevision: 4.11.3\n  helm:\n    valueFiles: [values-prod.yaml]'),
        item('Multiple sources', 'One Application can combine a chart from one repo with values from another.', 'Third-party charts with your own values files.', 'sources:\n  - repoURL: https://charts.example.com\n    chart: app\n    targetRevision: 2.1.0\n    helm: { valueFiles: [$values/prod/app.yaml] }\n  - repoURL: https://github.com/acme/deploy\n    ref: values'),
        item('Repository credentials', 'Access to private Git repos and Helm registries.', 'Pulling from private sources.', 'argocd repo add https://github.com/acme/deploy --username git --password <token>'),
        item('Multi-cluster', 'One Argo CD can deploy to many registered clusters.', 'Managing dev, stage and prod clusters from one place.', 'argocd cluster add prod-context'),
        item('Image Updater', 'Watches registries and updates image tags in Git when new versions appear.', 'Automating tag bumps without a CI commit step.', 'metadata:\n  annotations:\n    argocd-image-updater.argoproj.io/image-list: app=ghcr.io/acme/shop'),
      ],
    },
    {
      label: 'Security & operations',
      items: [
        item('SSO', 'Log in through OIDC providers such as Entra ID, Okta, Google or GitHub (via Dex).', 'Using company identities instead of local accounts.', 'argocd login argocd.example.com --sso'),
        item('RBAC', 'Policies in argocd-rbac-cm that grant roles per project and action.', 'Letting teams sync only their own apps.', 'p, role:team-a, applications, sync, team-a/*, allow\ng, acme:team-a, role:team-a'),
        item('Notifications', 'Sends messages on sync success, failure or degraded health.', 'Slack, Teams or email alerts for deployments.', 'metadata:\n  annotations:\n    notifications.argoproj.io/subscribe.on-sync-failed.slack: deploys'),
        item('Secrets in GitOps', 'Argo CD does not encrypt secrets; pair it with External Secrets, Sealed Secrets or SOPS.', 'Keeping secrets out of plain Git.', 'kubeseal < secret.yaml > sealed-secret.yaml'),
        item('Argo Rollouts', 'A sister project adding canary and blue-green deployments with automated analysis.', 'Progressive delivery on top of GitOps.', 'kubectl argo rollouts get rollout shop --watch'),
        item('Flux', 'The other CNCF GitOps tool, CLI- and controller-based, with no built-in UI.', 'Comparing GitOps options.', 'flux bootstrap github --owner=acme --repository=fleet --path=clusters/prod'),
      ],
    },
  ],
};
