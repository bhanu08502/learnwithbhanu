/**
 * Career paths: one per job role, written from what the role actually needs
 * on the job, not from what the site happens to cover today.
 *
 * Each lesson either links to existing content on the site (a topic, a topic
 * category, an architecture or a tool guide), or is marked "coming soon".
 * The coming-soon lessons double as the content roadmap.
 *
 * A ready lesson is identified by its href, so finishing it in one path also
 * counts in every other path that uses it.
 */
import { topicCategories } from './topics';
import { architectureBySlug } from './architectures';
import { categories } from './materials';
import { slugify } from '../utils/slug';

export type LessonKind = 'concept' | 'concepts' | 'architecture' | 'hands-on' | 'soon';
export type Pillar = 'cloud' | 'devops' | 'devsecops' | 'ai';

export interface Lesson {
  title: string;
  summary: string;
  kind: LessonKind;
  /** Where the lesson lives on the site; missing while it's coming soon. */
  href?: string;
}

export interface PathModule {
  title: string;
  lessons: Lesson[];
}

export interface CareerPath {
  slug: string;
  /** The job title. */
  role: string;
  pillar: Pillar;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  icon: string;
  /** One line for cards. */
  tagline: string;
  /** What someone in this role does day to day. */
  responsibilities: string[];
  skills: string[];
  tools: string[];
  /** Certifications that fit the role (vendors change exams: check their sites). */
  certifications: string[];
  /** Roles worth growing into first, and roles this one leads to. */
  from?: string[];
  next?: string[];
  modules: PathModule[];
  lessonCount: number;
  readyCount: number;
}

export const pillars: { id: Pillar; name: string; blurb: string }[] = [
  { id: 'cloud', name: 'Cloud', blurb: 'Build and design systems on AWS, Azure and Google Cloud.' },
  { id: 'devops', name: 'DevOps', blurb: 'Automate delivery and keep production healthy.' },
  { id: 'devsecops', name: 'DevSecOps', blurb: 'Build security into every step, from commit to cluster.' },
  { id: 'ai', name: 'AI', blurb: 'Ship ML models and LLM apps to production.' },
];

/* ---------- lesson helpers ---------- */

const tools = categories.flatMap((c) => c.tools);
const firstSentence = (s: string) => s.split(/(?<=\.)\s/)[0];

/** One concept, as a lesson page. */
const topic = (cat: string, name: string, title = name): Lesson => {
  const c = topicCategories.find((x) => x.slug === cat);
  const item = c?.items.find((i) => i.name === name);
  if (!c || !item) throw new Error(`paths: no topic "${name}" in "${cat}"`);
  return { title, summary: item.desc, kind: 'concept', href: `/learn/${cat}/${slugify(name)}` };
};

/** A whole topic category, as one lesson page. */
const concepts = (cat: string, title?: string): Lesson => {
  const c = topicCategories.find((x) => x.slug === cat);
  if (!c) throw new Error(`paths: no topic category "${cat}"`);
  const names = c.items.slice(0, 4).map((i) => i.name.replace(/\s*\(.*\)$/, ''));
  return {
    title: title ?? c.label,
    summary: `${c.items.length} concepts with videos: ${names.join(', ')} and more.`,
    kind: 'concepts',
    href: `/learn/${cat}`,
  };
};

const arch = (slug: string): Lesson => {
  const a = architectureBySlug.get(slug);
  if (!a) throw new Error(`paths: no architecture "${slug}"`);
  return { title: a.name, summary: a.tagline, kind: 'architecture', href: `/architectures/${slug}` };
};

const tool = (slug: string): Lesson => {
  const t = tools.find((x) => x.slug === slug);
  if (!t) throw new Error(`paths: no tool "${slug}"`);
  return { title: t.name, summary: firstSentence(t.desc), kind: 'hands-on', href: `/materials/${slug}` };
};

/** A lesson the role needs that the site doesn't cover yet. */
const soon = (title: string, summary: string): Lesson => ({ title, summary, kind: 'soon' });

type PathInput = Omit<CareerPath, 'lessonCount' | 'readyCount'>;

const define = (p: PathInput): CareerPath => {
  const lessons = p.modules.flatMap((m) => m.lessons);
  return { ...p, lessonCount: lessons.length, readyCount: lessons.filter((l) => l.href).length };
};

/* ---------- shared foundations ---------- */

const linux = concepts('linux', 'Linux & the command line');
const networking = concepts('networking', 'Networking basics: IP, subnets & CIDR');
const git = concepts('git', 'Git & branching');
const scripting = soon('Scripting with Bash & Python', 'Automating repetitive work: loops, arguments, calling APIs and handling errors in small scripts.');

/* ---------- the roles ---------- */

export const careerPaths: CareerPath[] = [
  define({
    slug: 'cloud-engineer',
    role: 'Cloud Engineer',
    pillar: 'cloud',
    level: 'Beginner',
    icon: 'cloud',
    tagline: 'Build and run the networks, compute, storage and identity that applications live on.',
    responsibilities: [
      'Build cloud networks, servers, databases and storage, mostly as code',
      'Manage who can access what, with roles and least privilege',
      'Keep systems patched, backed up, monitored and within budget',
      'Help development teams deploy and troubleshoot their apps',
    ],
    skills: ['Linux', 'Networking', 'Core AWS, Azure & GCP services', 'IAM', 'Terraform', 'Monitoring & backups'],
    tools: ['AWS / Azure / GCP', 'Terraform', 'Ansible', 'Git', 'Prometheus'],
    certifications: ['AWS Certified Solutions Architect – Associate', 'Microsoft Azure Administrator (AZ-104)', 'Google Associate Cloud Engineer', 'HashiCorp Terraform Associate'],
    next: ['cloud-architect', 'devops-engineer'],
    modules: [
      {
        title: 'IT foundations',
        lessons: [linux, networking, topic('protocols', 'DNS'), topic('protocols', 'HTTP / HTTPS'), topic('protocols', 'SSH'), topic('protocols', 'TLS / SSL')],
      },
      {
        title: 'Cloud fundamentals',
        lessons: [concepts('cloud-fundamentals'), tool('aws'), tool('azure'), tool('google-cloud')],
      },
      {
        title: 'Core services',
        lessons: [
          concepts('iam', 'Identity & access management (IAM)'),
          topic('devsecops', 'Least Privilege'),
          concepts('cloud-networking', 'Virtual networks: VPC & VNet'),
          concepts('cloud-compute', 'Compute: VMs, containers & serverless'),
          concepts('cloud-storage', 'Storage & managed databases'),
          arch('static-website'),
          arch('ha-web-app'),
        ],
      },
      { title: 'Infrastructure as code', lessons: [git, tool('terraform'), tool('ansible')] },
      {
        title: 'Operate it',
        lessons: [
          concepts('observability', 'Monitoring & logging'),
          topic('capacity-planning', 'Autoscaling'),
          topic('disaster-recovery', 'Backups & the 3-2-1 Rule'),
          topic('capacity-planning', 'Right-sizing'),
          concepts('finops', 'Cost management (FinOps)'),
        ],
      },
    ],
  }),

  define({
    slug: 'cloud-architect',
    role: 'Cloud Architect',
    pillar: 'cloud',
    level: 'Advanced',
    icon: 'layers',
    tagline: 'Design secure, scalable, cost-effective systems and the cloud foundations teams build on.',
    responsibilities: [
      'Turn business needs into architectures, and explain the trade-offs',
      'Design landing zones, networking and identity for the whole organisation',
      'Set standards for security, reliability and cost, and review designs against them',
      'Plan migrations and modernisation of existing systems',
    ],
    skills: ['Architecture trade-offs', 'Application patterns', 'Landing zones', 'Hybrid networking', 'Resilience & DR', 'FinOps'],
    tools: ['AWS / Azure / GCP', 'Terraform', 'Diagrams & ADRs', 'Well-Architected reviews'],
    certifications: ['AWS Certified Solutions Architect – Professional', 'Microsoft Azure Solutions Architect Expert (AZ-305)', 'Google Professional Cloud Architect'],
    from: ['cloud-engineer'],
    modules: [
      {
        title: 'Architecture thinking',
        lessons: [
          soon('Well-Architected frameworks', 'The pillars AWS, Azure and Google use to review designs: security, reliability, performance, cost and operations.'),
          soon('Requirements & trade-offs', 'Turning “fast, cheap and always up” into numbers, and choosing what to give up.'),
          soon('Architecture decision records', 'Writing down decisions and their reasons, so the next team knows why.'),
        ],
      },
      {
        title: 'Application architecture',
        lessons: [arch('three-tier'), arch('microservices'), arch('serverless'), arch('event-driven'), concepts('messaging'), arch('api-gateway')],
      },
      {
        title: 'Enterprise foundations',
        lessons: [
          arch('landing-zone'),
          arch('hub-and-spoke'),
          arch('hybrid-connectivity'),
          topic('auth-models', 'SAML', 'Identity federation with SAML'),
          topic('auth-models', 'OpenID Connect'),
          topic('devsecops', 'Policy as Code', 'Governance with policy as code'),
        ],
      },
      {
        title: 'Reliability & scale',
        lessons: [concepts('capacity-planning'), concepts('caching'), concepts('disaster-recovery'), arch('multi-region-active-active'), arch('circuit-breaker')],
      },
      { title: 'Data & AI platforms', lessons: [arch('data-lake'), arch('lakehouse'), arch('rag')] },
      {
        title: 'Cost & migration',
        lessons: [
          concepts('finops', 'FinOps & cost optimisation'),
          topic('capacity-planning', 'Reserved Capacity & Commitments'),
          soon('Migration strategies: the 7 Rs', 'Rehost, replatform, refactor and the rest, and how to pick one per application.'),
          arch('strangler-fig'),
        ],
      },
    ],
  }),

  define({
    slug: 'devops-engineer',
    role: 'DevOps Engineer',
    pillar: 'devops',
    level: 'Beginner',
    icon: 'refresh',
    tagline: 'Automate the road from a commit to production: containers, pipelines, infrastructure and monitoring.',
    responsibilities: [
      'Build and maintain CI/CD pipelines that test and deploy every change',
      'Package apps in containers and run them on Kubernetes',
      'Manage infrastructure and configuration as code',
      'Set up monitoring and help teams fix problems in production',
    ],
    skills: ['Linux & scripting', 'Git', 'Docker', 'Kubernetes', 'Terraform', 'CI/CD & GitOps', 'Observability'],
    tools: ['Docker', 'Kubernetes', 'Helm', 'Terraform', 'GitHub Actions / GitLab CI / Jenkins', 'Argo CD', 'Prometheus & Grafana'],
    certifications: ['Certified Kubernetes Administrator (CKA)', 'Certified Kubernetes Application Developer (CKAD)', 'HashiCorp Terraform Associate', 'AWS Certified DevOps Engineer – Professional', 'Microsoft Azure DevOps Engineer Expert (AZ-400)'],
    next: ['site-reliability-engineer', 'devsecops-engineer'],
    modules: [
      {
        title: 'Foundations',
        lessons: [linux, scripting, git, topic('protocols', 'DNS'), topic('protocols', 'HTTP / HTTPS'), topic('protocols', 'TCP')],
      },
      {
        title: 'Containers',
        lessons: [
          tool('docker'),
          soon('Writing good Dockerfiles', 'Small, fast, secure images: multi-stage builds, layer caching, non-root users and pinned base images.'),
        ],
      },
      { title: 'Kubernetes', lessons: [tool('kubernetes'), tool('helm'), arch('kubernetes-platform')] },
      { title: 'Infrastructure & configuration as code', lessons: [tool('terraform'), tool('ansible')] },
      {
        title: 'CI/CD & GitOps',
        lessons: [
          soon('CI/CD fundamentals', 'What continuous integration and delivery mean, and the stages of a good pipeline: build, test, scan, deploy.'),
          tool('github-actions'),
          tool('gitlab-ci'),
          tool('jenkins'),
          tool('argo-cd'),
          soon('Deployment strategies', 'Rolling, blue-green and canary deployments, feature flags, and how to roll back fast.'),
        ],
      },
      { title: 'Observability', lessons: [tool('prometheus'), tool('grafana'), tool('opentelemetry')] },
    ],
  }),

  define({
    slug: 'site-reliability-engineer',
    role: 'Site Reliability Engineer',
    pillar: 'devops',
    level: 'Intermediate',
    icon: 'chart',
    tagline: 'Keep production fast and reliable with SLOs, observability, incident response and automation.',
    responsibilities: [
      'Define SLOs with product teams and track error budgets',
      'Build monitoring and alerting that catches real problems, not noise',
      'Lead incident response and blameless postmortems',
      'Remove toil with automation, and plan capacity ahead of demand',
    ],
    skills: ['SLIs, SLOs & error budgets', 'Observability', 'Incident response', 'Capacity planning', 'Resilience patterns', 'Automation'],
    tools: ['Prometheus', 'Grafana', 'OpenTelemetry', 'Kubernetes', 'PagerDuty / Opsgenie', 'k6 / Locust'],
    certifications: ['Certified Kubernetes Administrator (CKA)', 'Google Professional Cloud DevOps Engineer'],
    from: ['devops-engineer'],
    modules: [
      {
        title: 'SRE principles',
        lessons: [
          soon('SLIs, SLOs & error budgets', 'Measuring reliability from the user’s side, setting targets, and using the budget to balance speed and stability.'),
          soon('Toil & automation', 'Spotting repetitive manual work and automating it away, safely.'),
          topic('aiops', 'Automated Remediation'),
        ],
      },
      {
        title: 'Observability',
        lessons: [
          tool('prometheus'),
          tool('grafana'),
          tool('opentelemetry'),
          topic('observability', 'The Four Golden Signals'),
          topic('observability', 'Alerts', 'Alerting that matters'),
          topic('aiops', 'Alert Correlation & Noise Reduction'),
        ],
      },
      {
        title: 'Incident management',
        lessons: [
          soon('On-call & incident response', 'Roles, severity levels, communication and the first 15 minutes of an incident.'),
          topic('aiops', 'Root Cause Analysis'),
          topic('disaster-recovery', 'Runbook'),
          soon('Blameless postmortems', 'Writing up what happened and what will change, without blaming people.'),
        ],
      },
      {
        title: 'Capacity & performance',
        lessons: [concepts('capacity-planning'), topic('capacity-planning', 'Load Testing'), concepts('caching')],
      },
      {
        title: 'Resilience',
        lessons: [
          arch('circuit-breaker'),
          arch('retry-backoff'),
          arch('bulkhead'),
          concepts('disaster-recovery'),
          topic('disaster-recovery', 'DR Testing'),
          soon('Chaos engineering', 'Breaking things on purpose, in a controlled way, to prove the system survives.'),
        ],
      },
    ],
  }),

  define({
    slug: 'devsecops-engineer',
    role: 'DevSecOps Engineer',
    pillar: 'devsecops',
    level: 'Intermediate',
    icon: 'shield',
    tagline: 'Build security into pipelines and platforms, so teams ship fast without shipping holes.',
    responsibilities: [
      'Add code, dependency, secret and image scanning to every pipeline',
      'Secure the software supply chain with SBOMs and signed artifacts',
      'Manage secrets and identity for people, pipelines and workloads',
      'Enforce policies on cloud and Kubernetes, and watch for threats at runtime',
    ],
    skills: ['Security fundamentals', 'Secure SDLC', 'Supply chain security', 'Secrets & identity', 'Kubernetes security', 'Policy as code'],
    tools: ['Trivy', 'Semgrep', 'gitleaks', 'Vault', 'Cosign', 'OPA / Kyverno', 'Falco'],
    certifications: ['Certified Kubernetes Security Specialist (CKS)', 'AWS Certified Security – Specialty', 'Microsoft Azure Security Engineer Associate (AZ-500)', 'CompTIA Security+'],
    from: ['devops-engineer'],
    modules: [
      {
        title: 'Security foundations',
        lessons: [
          soon('Security basics: threats, vulnerabilities & risk', 'The CIA triad, attack surfaces, CVEs and CVSS scores, and how to think about risk.'),
          concepts('auth-models'),
          concepts('certificates'),
          topic('devsecops', 'Least Privilege'),
        ],
      },
      {
        title: 'Secure development',
        lessons: [
          topic('devsecops', 'Shift Left'),
          topic('devsecops', 'Threat Modeling'),
          soon('OWASP Top 10', 'The most common web application risks, with an example and a fix for each.'),
          topic('devsecops', 'SAST (Static Code Scanning)'),
          topic('devsecops', 'Dependency Scanning (SCA)'),
          topic('devsecops', 'Secrets Scanning'),
          topic('devsecops', 'DAST (Dynamic Testing)'),
        ],
      },
      {
        title: 'Supply chain & containers',
        lessons: [
          topic('devsecops', 'Container Image Scanning'),
          tool('trivy'),
          topic('devsecops', 'SBOM (Software Bill of Materials)'),
          topic('devsecops', 'Image Signing & Provenance'),
          soon('Kubernetes security', 'RBAC, pod security standards, network policies and admission control, layer by layer.'),
        ],
      },
      {
        title: 'Secrets & identity',
        lessons: [
          tool('vault'),
          topic('iam', 'Workload Identity', 'Workload identity for pipelines'),
          topic('auth-models', 'Mutual TLS (mTLS)'),
          arch('service-mesh'),
        ],
      },
      {
        title: 'Cloud security & policy',
        lessons: [
          topic('devsecops', 'Policy as Code'),
          arch('landing-zone'),
          soon('Cloud security posture management', 'Finding misconfigurations across accounts with tools like Security Hub, Defender for Cloud and Security Command Center.'),
          topic('devsecops', 'Runtime Security'),
        ],
      },
      {
        title: 'Compliance & response',
        lessons: [
          soon('Compliance as code', 'Mapping CIS benchmarks, SOC 2 and ISO 27001 controls to automated checks and evidence.'),
          soon('Security incident response', 'Detect, contain, eradicate, recover: what to do in the first hours after a breach.'),
        ],
      },
    ],
  }),

  define({
    slug: 'mlops-engineer',
    role: 'MLOps Engineer',
    pillar: 'ai',
    level: 'Advanced',
    icon: 'sparkle',
    tagline: 'Take machine learning models from a notebook to production, and keep them accurate.',
    responsibilities: [
      'Build data and training pipelines that are versioned and repeatable',
      'Package, deploy and scale models for real-time and batch use',
      'Monitor models for drift and retrain them automatically',
      'Run the ML platform: GPUs, registries, feature stores and tracking',
    ],
    skills: ['ML basics', 'Python', 'Data pipelines', 'Training pipelines', 'Model serving', 'Monitoring & drift'],
    tools: ['MLflow', 'Kubeflow / SageMaker / Vertex AI', 'Feast', 'DVC', 'Kubernetes', 'Docker'],
    certifications: ['AWS Certified Machine Learning Engineer – Associate', 'Google Professional Machine Learning Engineer'],
    from: ['devops-engineer', 'cloud-engineer'],
    modules: [
      {
        title: 'ML basics for engineers',
        lessons: [
          soon('How machine learning works', 'Training versus inference, features and labels, and how a model is judged good enough.'),
          soon('Python for ML engineering', 'Environments, packaging, pandas and the libraries ML code depends on.'),
          topic('mlops', 'ML Lifecycle'),
        ],
      },
      {
        title: 'Data',
        lessons: [arch('data-lake'), arch('lakehouse'), arch('streaming-pipeline'), topic('mlops', 'Data Versioning'), topic('mlops', 'Feature Store')],
      },
      {
        title: 'Training',
        lessons: [topic('mlops', 'Experiment Tracking'), topic('mlops', 'Training Pipeline'), topic('mlops', 'GPUs on Kubernetes')],
      },
      {
        title: 'Deploy & serve',
        lessons: [tool('docker'), tool('kubernetes'), topic('mlops', 'Model Registry'), topic('mlops', 'Model Serving'), topic('mlops', 'Safe Model Rollout'), arch('mlops')],
      },
      {
        title: 'Monitor & improve',
        lessons: [topic('mlops', 'Model Monitoring & Drift'), topic('mlops', 'Continuous Training (CT)'), tool('opentelemetry')],
      },
    ],
  }),

  define({
    slug: 'ai-engineer',
    role: 'AI Engineer',
    pillar: 'ai',
    level: 'Intermediate',
    icon: 'zap',
    tagline: 'Build reliable products on large language models: RAG, agents, evaluation and guardrails.',
    responsibilities: [
      'Build features on LLM APIs: prompts, structured output and tool calling',
      'Ground answers in company data with retrieval (RAG)',
      'Evaluate quality, and guard against prompt injection and data leaks',
      'Run LLM apps in production within cost and latency budgets',
    ],
    skills: ['How LLMs work', 'Prompting', 'Embeddings & vector search', 'RAG', 'Agents & tool calling', 'Evaluation & guardrails'],
    tools: ['LLM APIs', 'Vector databases', 'MCP', 'Evaluation frameworks', 'OpenTelemetry'],
    certifications: ['AWS Certified AI Practitioner', 'Microsoft Azure AI Engineer Associate (AI-102)'],
    from: ['cloud-engineer', 'devops-engineer'],
    next: ['mlops-engineer'],
    modules: [
      {
        title: 'LLM fundamentals',
        lessons: [
          soon('How LLMs work', 'Tokens, context windows, temperature and embeddings, explained without the maths.'),
          soon('Prompt engineering', 'Clear instructions, examples, structured output, and prompts you can test and version.'),
          soon('Calling model APIs', 'Requests, streaming, tool calling, rate limits and handling errors in production code.'),
        ],
      },
      {
        title: 'Retrieval (RAG)',
        lessons: [
          soon('Embeddings & vector databases', 'Turning text into vectors and finding similar meaning fast.'),
          arch('rag'),
          soon('Chunking & retrieval quality', 'Splitting documents, hybrid search and re-ranking, so the right passages come back.'),
        ],
      },
      {
        title: 'Agents',
        lessons: [
          arch('ai-agents'),
          soon('Tool calling & MCP', 'Giving models safe access to your APIs and data through the Model Context Protocol.'),
        ],
      },
      {
        title: 'Production',
        lessons: [
          soon('Evaluating LLM apps', 'Test sets, automatic graders and human review, so you know a change made things better.'),
          soon('Guardrails & AI security', 'Prompt injection, data leakage and output filtering, and how to defend against each.'),
          topic('mlops', 'LLMOps'),
          concepts('caching', 'Caching for cost & latency'),
        ],
      },
      { title: 'AI for operations', lessons: [concepts('aiops'), topic('aiops', 'AI Ops Assistants')] },
    ],
  }),
];

export const pathBySlug = new Map(careerPaths.map((p) => [p.slug, p]));

/** Compact form for client-side scripts: path slug → ordered ready lessons. */
export const pathIndex = careerPaths.map((p) => ({
  slug: p.slug,
  name: p.role,
  pillar: p.pillar,
  lessons: p.modules.flatMap((m, i) =>
    m.lessons.filter((l) => l.href).map((l) => ({ href: l.href!, title: l.title, module: `Module ${i + 1}: ${m.title}` }))
  ),
}));
