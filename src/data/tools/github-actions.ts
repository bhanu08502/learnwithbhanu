import type { Tool } from '../materials';
import { item } from './item';

export const githubActions: Tool = {
  slug: 'github-actions',
  name: 'GitHub Actions',
  logo: 'githubactions',
  desc: 'CI/CD workflows defined as YAML directly in the repo, triggered by pushes, PRs, schedules, or manual dispatch, with no separate server to run.',
  overview:
    'GitHub Actions runs automation directly inside GitHub. You add YAML workflow files to your repository, and GitHub runs them on its own virtual machines (or on yours) when something happens: a push, a pull request, a release, a schedule or a button click. You can build on thousands of ready-made actions from the Marketplace instead of writing every step yourself.',
  howItWorks: [
    'An event happens in the repository, for example a pull request is opened.',
    'GitHub finds workflow files in .github/workflows whose "on" section matches that event.',
    'Each job gets a fresh runner: a clean VM with common tools pre-installed.',
    'Steps run in order: shell commands or reusable actions such as actions/checkout.',
    'Results appear as checks on the commit or pull request, and can block merging.',
  ],
  concepts: ['Workflow: YAML file in .github/workflows', 'Job: runs on a fresh runner', 'Step: a command or reusable Action', 'Secrets: encrypted repo/org credentials'],
  install: [
    { platform: 'gh CLI (macOS)', command: 'brew install gh' },
    { platform: 'gh CLI (Linux)', command: 'sudo apt install gh' },
    { platform: 'Self-hosted runner', command: './config.sh --url https://github.com/<org>/<repo> --token <token> && ./run.sh' },
  ],
  commands: ['gh workflow list', 'gh workflow run deploy.yml -f env=prod', 'gh run watch', 'gh run view --log-failed'],
  bestPractices: [
    'Pin third-party actions to a full commit SHA, not a moving tag.',
    'Set permissions: to the minimum each workflow needs; the default token should be read-only.',
    'Use OIDC to get short-lived cloud credentials instead of storing access keys as secrets.',
    'Protect production with environments that require reviewers.',
    'Cache dependencies and use concurrency groups to cancel outdated runs.',
    'Move shared logic into reusable workflows or composite actions.',
  ],
  services: [
    {
      label: 'Workflow basics',
      items: [
        item('Workflow', 'A YAML file in .github/workflows that defines when to run and what to do.', 'Any automation: CI, releases, deployments, housekeeping.', 'name: CI\non: [push, pull_request]\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: npm ci && npm test'),
        item('Events (on)', 'Triggers such as push, pull_request, release, schedule and workflow_dispatch.', 'Running the right workflow at the right time.', 'on:\n  push:\n    branches: [main]\n    paths: ["src/**"]\n  pull_request:'),
        item('Jobs', 'Groups of steps that run on one runner; jobs run in parallel by default.', 'Splitting build, test and deploy.', 'jobs:\n  build: { runs-on: ubuntu-latest, steps: [...] }\n  deploy:\n    needs: build'),
        item('Steps', 'Commands (run) or actions (uses) executed in order.', 'The actual work of a job.', '- name: Build\n  run: make build'),
        item('Actions', 'Reusable units published on the Marketplace or in your repos.', 'Checkout, setup-node, docker/build-push and thousands more.', '- uses: actions/setup-node@v4\n  with:\n    node-version: 22\n    cache: npm'),
        item('Expressions and contexts', '${{ }} reads data from github, env, secrets, matrix and step outputs.', 'Conditional steps and dynamic values.', 'if: github.ref == \'refs/heads/main\' && success()'),
        item('Manual runs', 'workflow_dispatch adds a "Run workflow" button with inputs.', 'On-demand deployments or maintenance jobs.', 'on:\n  workflow_dispatch:\n    inputs:\n      env:\n        type: choice\n        options: [dev, prod]'),
        item('Scheduled runs', 'Cron schedules in UTC.', 'Nightly builds, dependency checks and reports.', 'on:\n  schedule:\n    - cron: "0 3 * * 1-5"'),
      ],
    },
    {
      label: 'Runners & performance',
      items: [
        item('GitHub-hosted runners', 'Fresh Linux, Windows or macOS VMs managed by GitHub.', 'Most CI with no infrastructure to manage.', 'runs-on: ubuntu-latest'),
        item('Larger and ARM runners', 'More CPU, memory, GPUs or ARM64 machines.', 'Heavy builds and native ARM images.', 'runs-on: ubuntu-24.04-arm'),
        item('Self-hosted runners', 'Your own machines registered with GitHub.', 'Private network access or special hardware.', 'runs-on: [self-hosted, linux, x64]'),
        item('Actions Runner Controller', 'Runs auto-scaling, ephemeral runners as Pods on Kubernetes.', 'Elastic self-hosted capacity.', 'helm install arc oci://ghcr.io/actions/actions-runner-controller-charts/gha-runner-scale-set-controller -n arc-systems --create-namespace'),
        item('Matrix builds', 'Runs a job for every combination of values.', 'Testing on several OS and language versions.', 'strategy:\n  matrix:\n    os: [ubuntu-latest, windows-latest]\n    node: [20, 22]'),
        item('Caching', 'Restores dependency folders between runs.', 'Faster builds.', '- uses: actions/cache@v4\n  with:\n    path: ~/.m2\n    key: m2-${{ hashFiles(\'**/pom.xml\') }}'),
        item('Artifacts', 'Uploads files from one job for later jobs or download.', 'Passing a build output to the deploy job.', '- uses: actions/upload-artifact@v4\n  with: { name: dist, path: dist/ }'),
        item('Concurrency', 'Ensures only one run per group, cancelling older ones.', 'Avoiding overlapping deploys.', 'concurrency:\n  group: deploy-${{ github.ref }}\n  cancel-in-progress: true'),
      ],
    },
    {
      label: 'Security & deployments',
      items: [
        item('Secrets and variables', 'Encrypted secrets and plain variables at repo, environment or org level.', 'API tokens and configuration values.', 'env:\n  API_TOKEN: ${{ secrets.API_TOKEN }}\n  REGION: ${{ vars.REGION }}'),
        item('GITHUB_TOKEN permissions', 'An automatic, short-lived token; scope it per workflow or job.', 'Least privilege for each workflow.', 'permissions:\n  contents: read\n  pull-requests: write'),
        item('OIDC to clouds', 'Exchanges a GitHub-issued token for short-lived AWS, Azure or Google Cloud credentials.', 'Deploying without storing long-lived cloud keys.', 'permissions: { id-token: write }\nsteps:\n  - uses: aws-actions/configure-aws-credentials@v4\n    with:\n      role-to-assume: arn:aws:iam::123456789012:role/deploy\n      aws-region: us-east-1'),
        item('Environments', 'Named targets (staging, production) with their own secrets and protection rules.', 'Required approvals before production deploys.', 'jobs:\n  deploy:\n    environment: production'),
        item('Pinning actions', 'Reference actions by full commit SHA.', 'Preventing a compromised tag from changing what runs.', '- uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2'),
        item('Artifact attestations', 'Signed build provenance for images and binaries.', 'Proving where and how an artifact was built.', '- uses: actions/attest-build-provenance@v2\n  with: { subject-path: dist/app }'),
        item('Dependabot', 'Opens pull requests to update dependencies and actions.', 'Staying patched automatically.', 'version: 2\nupdates:\n  - package-ecosystem: github-actions\n    directory: /\n    schedule: { interval: weekly }'),
      ],
    },
    {
      label: 'Reuse',
      items: [
        item('Reusable workflows', 'A whole workflow other repositories can call like a function.', 'One standard pipeline for every service.', 'jobs:\n  ci:\n    uses: acme/ci/.github/workflows/node.yml@v3\n    with: { node-version: 22 }\n    secrets: inherit'),
        item('Composite actions', 'Bundle several steps into one action defined in action.yml.', 'Sharing setup steps between workflows.', 'runs:\n  using: composite\n  steps:\n    - run: ./scripts/setup.sh\n      shell: bash'),
        item('Job outputs', 'Pass values from one job to another.', 'Sharing a version number or image tag.', 'outputs:\n  tag: ${{ steps.meta.outputs.tag }}'),
        item('Starter workflows', 'Templates GitHub suggests for your language or organisation.', 'Quick, consistent starts for new repos.', 'Repository > Actions > New workflow'),
      ],
    },
  ],
};
