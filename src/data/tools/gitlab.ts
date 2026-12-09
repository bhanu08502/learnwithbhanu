import type { Tool } from '../materials';
import { item } from './item';

export const gitlab: Tool = {
  slug: 'gitlab-ci',
  name: 'GitLab CI/CD',
  logo: 'gitlab',
  desc: 'Pipelines built into GitLab, defined in .gitlab-ci.yml and run by GitLab Runners, from build and test through security scans to deployment.',
  overview:
    'GitLab CI/CD is the pipeline engine inside GitLab. A single .gitlab-ci.yml file in your repository describes stages and jobs. Every push or merge request starts a pipeline that GitLab Runners execute, usually inside Docker containers or Kubernetes Pods. Because source code, merge requests, container registry, security scanning and environments are in one product, the whole path from commit to production is visible in one place.',
  howItWorks: [
    'You push a commit or open a merge request.',
    'GitLab reads .gitlab-ci.yml and builds a pipeline of stages (build, test, deploy) and jobs.',
    'Runners pick up jobs; each job starts in a fresh container from the image you choose.',
    'Jobs in the same stage run in parallel; the next stage starts when the previous one passes (or earlier, with needs).',
    'Artifacts, test reports and security findings are attached to the merge request, and deploy jobs update environments.',
  ],
  concepts: ['.gitlab-ci.yml: pipeline definition', 'Stages & jobs', 'Runners: where jobs execute', 'Variables: config and secrets', 'Environments: deployment targets'],
  install: [
    { platform: 'Runner (Linux)', command: 'curl -L "https://packages.gitlab.com/install/repositories/runner/gitlab-runner/script.deb.sh" | sudo bash && sudo apt install gitlab-runner' },
    { platform: 'Runner (Kubernetes)', command: 'helm repo add gitlab https://charts.gitlab.io && helm install gitlab-runner gitlab/gitlab-runner -f values.yaml' },
    { platform: 'glab CLI', command: 'brew install glab' },
  ],
  commands: ['gitlab-runner register', 'glab ci status', 'glab ci view', 'glab ci run --branch main'],
  bestPractices: [
    'Use rules: to control when jobs run, and needs: to build a fast DAG instead of strict stages.',
    'Keep shared templates in a central project and include them by version.',
    'Mark secrets as masked and protected, and use OIDC (id_tokens) for cloud access.',
    'Protect production environments and require approvals for deploy jobs.',
    'Cache dependencies by lock-file key, and expire artifacts you do not need.',
    'Use ephemeral Kubernetes or autoscaling runners, tagged by capability.',
  ],
  services: [
    {
      label: 'Pipeline definition',
      items: [
        item('.gitlab-ci.yml', 'The pipeline file at the root of the repository.', 'Describing every job GitLab should run.', 'stages: [build, test, deploy]\n\nbuild:\n  stage: build\n  image: node:22\n  script:\n    - npm ci\n    - npm run build'),
        item('Stages', 'Ordered phases; jobs in one stage run in parallel.', 'A clear build, test, deploy flow.', 'stages: [build, test, deploy]'),
        item('Jobs', 'The units of work, each with a script and an image.', 'Building, testing, scanning and deploying.', 'unit-tests:\n  stage: test\n  image: python:3.13\n  script: [pip install -r requirements.txt, pytest]'),
        item('rules', 'Decides when a job runs, based on branch, changes, variables or pipeline source.', 'Running deploys only on main, or tests only when code changed.', 'deploy:\n  rules:\n    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH\n      when: manual'),
        item('needs (DAG)', 'Lets a job start as soon as the jobs it needs finish, ignoring stage order.', 'Faster pipelines.', 'test:\n  needs: [build]'),
        item('Predefined variables', 'Built-in values such as CI_COMMIT_SHA, CI_COMMIT_BRANCH and CI_REGISTRY_IMAGE.', 'Tagging images and building URLs.', 'script:\n  - docker build -t $CI_REGISTRY_IMAGE:$CI_COMMIT_SHORT_SHA .'),
        item('Parallel and matrix jobs', 'Runs a job many times, split or with different variables.', 'Splitting long test suites or testing several versions.', 'test:\n  parallel:\n    matrix:\n      - PYTHON: ["3.12", "3.13"]'),
        item('Merge request pipelines', 'Pipelines that run in the context of a merge request.', 'Showing results directly on the MR.', 'workflow:\n  rules:\n    - if: $CI_PIPELINE_SOURCE == "merge_request_event"\n    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH'),
      ],
    },
    {
      label: 'Runners',
      items: [
        item('GitLab Runner', 'The agent that picks up and runs jobs.', 'Executing pipelines on infrastructure you choose.', 'gitlab-runner register --url https://gitlab.com --token <runner-token>'),
        item('Executors', 'How a runner runs jobs: Docker, Kubernetes, shell or VM.', 'Choosing isolation and scaling.', '[[runners]]\n  executor = "kubernetes"'),
        item('Hosted runners', 'Runners managed by GitLab on GitLab.com.', 'CI without managing machines.', 'tags: [saas-linux-medium-amd64]'),
        item('Tags', 'Labels that route jobs to specific runners.', 'GPU, Windows or private-network jobs.', 'build-windows:\n  tags: [windows]'),
        item('Docker-in-Docker and Kaniko', 'Ways to build container images inside CI jobs.', 'Building and pushing images from pipelines.', 'services: [docker:27-dind]\nscript:\n  - docker build -t $CI_REGISTRY_IMAGE .'),
      ],
    },
    {
      label: 'Artifacts, cache & reuse',
      items: [
        item('Artifacts', 'Files saved from a job and passed to later jobs or downloaded.', 'Build outputs, test reports and coverage.', 'artifacts:\n  paths: [dist/]\n  expire_in: 1 week\n  reports:\n    junit: report.xml'),
        item('Cache', 'Reused files between pipelines, such as dependency folders.', 'Faster installs.', 'cache:\n  key:\n    files: [package-lock.json]\n  paths: [node_modules/]'),
        item('include', 'Pulls job definitions from other files, projects or templates.', 'Sharing a standard pipeline across many repos.', 'include:\n  - project: platform/ci-templates\n    ref: v4.2.0\n    file: /node.yml'),
        item('extends and anchors', 'Inherit settings from hidden template jobs.', 'Removing duplication within one file.', '.deploy-base:\n  image: alpine/helm\n\ndeploy-prod:\n  extends: .deploy-base'),
        item('CI/CD components', 'Versioned, reusable pipeline building blocks published in the CI/CD Catalog.', 'Consuming shared jobs with typed inputs.', 'include:\n  - component: $CI_SERVER_FQDN/acme/components/sast@1.2.0\n    inputs:\n      stage: test'),
        item('Parent-child pipelines', 'A job triggers a separate pipeline from another YAML file.', 'Monorepos with per-service pipelines.', 'trigger-api:\n  trigger:\n    include: services/api/.gitlab-ci.yml\n  rules:\n    - changes: [services/api/**/*]'),
      ],
    },
    {
      label: 'Security & deployment',
      items: [
        item('CI/CD variables', 'Project, group or instance settings; can be masked and protected.', 'Secrets and environment-specific config.', 'Settings > CI/CD > Variables'),
        item('OIDC id_tokens', 'Short-lived JWTs that clouds and Vault exchange for credentials.', 'Deploying without long-lived keys.', 'deploy:\n  id_tokens:\n    AWS_TOKEN:\n      aud: sts.amazonaws.com'),
        item('Environments', 'Named deployment targets with history, URLs and rollback.', 'Seeing what version runs where.', 'deploy-prod:\n  environment:\n    name: production\n    url: https://shop.example.com'),
        item('Protected environments and approvals', 'Restrict who can deploy, and require approvals.', 'Change control for production.', 'Settings > CI/CD > Protected environments'),
        item('Review apps', 'Temporary environments created for each merge request.', 'Previewing changes before merging.', 'environment:\n  name: review/$CI_COMMIT_REF_SLUG\n  on_stop: stop-review'),
        item('Security scanning', 'Built-in templates for SAST, secret detection, dependency and container scanning.', 'Finding vulnerabilities in merge requests.', 'include:\n  - template: Jobs/SAST.gitlab-ci.yml\n  - template: Jobs/Secret-Detection.gitlab-ci.yml'),
        item('Container registry', 'A registry built into every project.', 'Storing the images your pipeline builds.', 'docker login -u $CI_REGISTRY_USER -p $CI_REGISTRY_PASSWORD $CI_REGISTRY'),
      ],
    },
  ],
};
