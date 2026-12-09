import type { Tool } from '../materials';
import { item } from './item';

export const trivy: Tool = {
  slug: 'trivy',
  name: 'Trivy',
  logo: 'trivy',
  desc: 'All-in-one open-source security scanner for container images, file systems, Git repos, IaC and Kubernetes clusters.',
  overview:
    'Trivy, from Aqua Security, finds security problems before they reach production. Point it at a container image, a project folder, a Git repository, Terraform code or a live Kubernetes cluster, and it reports known vulnerabilities (CVEs), misconfigurations, exposed secrets and software licences. It is a single binary, fast enough for every pull request, and easy to add to any CI system.',
  howItWorks: [
    'Trivy downloads a vulnerability database built from many advisory sources (it caches it locally).',
    'It inspects the target: OS packages in an image, lock files for npm, pip, Maven and Go, IaC files, or cluster objects.',
    'Each package and version is matched against known vulnerabilities; config files are checked against built-in policies.',
    'It reports findings by severity, with the fixed version where one exists.',
    'In CI, a non-zero exit code on serious findings fails the build.',
  ],
  concepts: ['Targets: image, fs, repo, config, k8s', 'Scanners: vuln, misconfig, secret, license', 'Severity: CRITICAL to LOW', 'SBOM: CycloneDX and SPDX', '.trivyignore: accepted risks'],
  install: [
    { platform: 'macOS (Homebrew)', command: 'brew install trivy' },
    { platform: 'Linux (script)', command: 'curl -sfL https://raw.githubusercontent.com/aquasecurity/trivy/main/contrib/install.sh | sh -s -- -b /usr/local/bin' },
    { platform: 'Docker', command: 'docker run --rm aquasec/trivy image alpine:3.20' },
  ],
  commands: ['trivy image nginx:1.27', 'trivy fs .', 'trivy config ./terraform', 'trivy k8s --report summary', 'trivy image --format cyclonedx -o sbom.json app:1.0'],
  bestPractices: [
    'Scan in CI on every pull request and fail only on CRITICAL and HIGH with a fix available, to keep the signal useful.',
    'Scan images again on a schedule; new CVEs appear for images that have not changed.',
    'Use --ignore-unfixed while starting out, and document accepted risks in .trivyignore with a reason and expiry.',
    'Cache the vulnerability database in CI, or mirror it, to avoid rate limits and slow runs.',
    'Generate an SBOM for each release and keep it with the artifact.',
    'Pair scanning with small base images; fewer packages means fewer vulnerabilities.',
  ],
  services: [
    {
      label: 'Scan targets',
      items: [
        item('Container images', 'Scans OS packages and app dependencies inside an image.', 'Checking every image before it is pushed or deployed.', 'trivy image --severity HIGH,CRITICAL ghcr.io/acme/shop:2.4.1'),
        item('File system', 'Scans a project folder: lock files, IaC and secrets.', 'Pull-request checks on source code.', 'trivy fs --scanners vuln,secret,misconfig .'),
        item('Git repository', 'Scans a remote repository without cloning it yourself.', 'Auditing repositories you do not build.', 'trivy repo https://github.com/acme/shop'),
        item('IaC configuration', 'Finds misconfigurations in Terraform, CloudFormation, Kubernetes YAML, Helm and Dockerfiles.', 'Catching public buckets and privileged containers in code review.', 'trivy config ./infra'),
        item('Kubernetes cluster', 'Scans workloads, images and cluster configuration.', 'Reporting the security posture of a live cluster.', 'trivy k8s --report summary --include-namespaces shop'),
        item('VM images and root filesystems', 'Scans AMIs, VM disks or an extracted rootfs.', 'Checking golden images.', 'trivy rootfs /mnt/image'),
        item('SBOM files', 'Scans an existing CycloneDX or SPDX SBOM.', 'Re-checking released software for new CVEs.', 'trivy sbom sbom.cdx.json'),
      ],
    },
    {
      label: 'Scanners',
      items: [
        item('Vulnerabilities', 'Known CVEs in OS packages and language libraries.', 'Patching what attackers can exploit.', 'trivy image --scanners vuln --ignore-unfixed app:1.0'),
        item('Misconfigurations', 'Built-in checks for cloud, Kubernetes and Docker best practice.', 'Preventing risky settings.', 'trivy config --severity HIGH,CRITICAL .'),
        item('Secrets', 'Detects keys, tokens and passwords left in code or images.', 'Stopping credential leaks.', 'trivy fs --scanners secret .'),
        item('Licences', 'Lists software licences and flags restricted ones.', 'Legal and compliance reviews.', 'trivy image --scanners license app:1.0'),
        item('Custom policies', 'Write your own checks in Rego.', 'Enforcing company rules, such as required tags.', 'trivy config --config-check ./policies --check-namespaces user .'),
      ],
    },
    {
      label: 'Output & tuning',
      items: [
        item('Severity filter', 'Report only the levels you care about.', 'Reducing noise.', 'trivy image --severity CRITICAL,HIGH app:1.0'),
        item('Exit codes', 'Return a non-zero code when findings match, to fail a pipeline.', 'Blocking risky builds.', 'trivy image --exit-code 1 --severity CRITICAL app:1.0'),
        item('Report formats', 'Table, JSON, SARIF, CycloneDX, SPDX or custom templates.', 'Feeding results into GitHub code scanning, dashboards or tickets.', 'trivy image --format sarif -o trivy.sarif app:1.0'),
        item('SBOM generation', 'Creates a software bill of materials for an image or project.', 'Supply-chain transparency and audits.', 'trivy image --format spdx-json -o sbom.spdx.json app:1.0'),
        item('.trivyignore', 'Lists accepted findings to suppress.', 'Recording risk decisions in Git.', '# accepted until 2027-03-01, not reachable in our usage\nCVE-2024-12345'),
        item('trivy.yaml', 'A config file for default flags.', 'Consistent settings across CI jobs.', 'severity: [HIGH, CRITICAL]\nscan:\n  scanners: [vuln, secret]'),
        item('Database cache', 'The vulnerability DB is downloaded and cached; it can be mirrored.', 'Fast, rate-limit-free CI runs and air-gapped use.', 'trivy image --cache-dir .trivycache app:1.0\ntrivy image --db-repository registry.internal/trivy-db app:1.0'),
      ],
    },
    {
      label: 'Integrations',
      items: [
        item('GitHub Actions', 'Official action for scanning in workflows.', 'PR checks with results in the Security tab.', '- uses: aquasecurity/trivy-action@0.28.0\n  with:\n    image-ref: ghcr.io/acme/shop:${{ github.sha }}\n    format: sarif\n    output: trivy.sarif'),
        item('GitLab CI and Jenkins', 'Run the Trivy binary or image as a job.', 'Scanning in any CI system.', 'trivy:\n  image: aquasec/trivy:latest\n  script:\n    - trivy image --exit-code 1 --severity CRITICAL $CI_REGISTRY_IMAGE:$CI_COMMIT_SHA'),
        item('Trivy Operator', 'Runs inside Kubernetes and continuously scans workloads, saving reports as CRDs.', 'Ongoing visibility of a cluster.', 'helm install trivy-operator aqua/trivy-operator -n trivy-system --create-namespace\nkubectl get vulnerabilityreports -A'),
        item('Registry and IDE use', 'Scan images in private registries, and get findings in VS Code.', 'Shifting security left to developers.', 'TRIVY_USERNAME=user TRIVY_PASSWORD=$TOKEN trivy image registry.example.com/app:1.0'),
      ],
    },
  ],
};
