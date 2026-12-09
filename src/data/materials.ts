import { awsServices } from './cloud/aws';
import { azureServices } from './cloud/azure';
import { gcpServices } from './cloud/gcp';
import { terraform } from './tools/terraform';
import { ansible } from './tools/ansible';
import { docker } from './tools/docker';
import { kubernetes } from './tools/kubernetes';
import { helm } from './tools/helm';
import { jenkins } from './tools/jenkins';
import { githubActions } from './tools/github-actions';
import { gitlab } from './tools/gitlab';
import { argocd } from './tools/argocd';
import { prometheus } from './tools/prometheus';
import { grafana } from './tools/grafana';
import { opentelemetry } from './tools/opentelemetry';
import { vault } from './tools/vault';
import { trivy } from './tools/trivy';

export type CloudId = 'aws' | 'azure' | 'gcp';

export interface ServiceItem {
  name: string;
  desc: string;
  /** Example command; may be empty for services without a CLI. */
  example: string;
  /** Cloud services only: what to use it for. */
  use?: string;
  /** Cloud services only: equivalent services on other clouds. */
  eq?: Partial<Record<CloudId, string>>;
}

export interface ServiceGroup {
  label: string;
  items: ServiceItem[];
}

export interface InstallStep {
  platform: string;
  command: string;
}

export interface Tool {
  slug: string;
  name: string;
  logo: string;
  desc: string;
  concepts: string[];
  install: InstallStep[];
  commands: string[];
  services: ServiceGroup[];
  /** Tools only: plain-language explanation of what the tool is and why teams use it. */
  overview?: string;
  /** Tools only: the workflow, step by step. */
  howItWorks?: string[];
  /** Tools only: practical advice for using it well. */
  bestPractices?: string[];
}

export interface Category {
  label: string;
  tools: Tool[];
}

export const categories: Category[] = [
  {
    label: 'Cloud Platforms',
    tools: [
      {
        slug: 'aws',
        name: 'AWS',
        logo: 'aws',
        desc: 'Amazon\'s cloud platform — the broadest set of compute, storage, networking, and managed services, including MSK (Kafka) and EKS (Kubernetes).',
        concepts: ['EC2 — virtual machines', 'S3 — object storage', 'IAM — identity & permissions', 'VPC — networking', 'Lambda — serverless functions', 'EKS / MSK — managed Kubernetes & Kafka'],
        install: [
          { platform: 'macOS (Homebrew)', command: 'brew install awscli' },
          { platform: 'Linux', command: 'curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip" && unzip awscliv2.zip && sudo ./aws/install' },
          { platform: 'Windows', command: 'winget install Amazon.AWSCLI' },
        ],
        commands: ['aws configure', 'aws s3 ls', 'aws ec2 describe-instances', 'aws eks update-kubeconfig --name <cluster>'],
        services: awsServices,
      },
      {
        slug: 'azure',
        name: 'Azure',
        logo: 'azure',
        desc: 'Microsoft\'s cloud platform, strong in enterprise identity (Entra ID), hybrid cloud, and .NET-centric workloads.',
        concepts: ['Resource Groups — logical containers', 'Virtual Machines', 'Entra ID (Azure AD) — identity', 'AKS — managed Kubernetes', 'ARM templates / Bicep — IaC'],
        install: [
          { platform: 'macOS (Homebrew)', command: 'brew install azure-cli' },
          { platform: 'Linux', command: 'curl -sL https://aka.ms/InstallAzureCLIDeb | sudo bash' },
          { platform: 'Windows', command: 'winget install -e --id Microsoft.AzureCLI' },
        ],
        commands: ['az login', 'az group create -n <rg> -l <region>', 'az vm list', 'az aks get-credentials --name <cluster> --resource-group <rg>'],
        services: azureServices,
      },
      {
        slug: 'google-cloud',
        name: 'Google Cloud',
        logo: 'googlecloud',
        desc: 'Data- and analytics-first cloud platform; GKE is widely considered the most mature managed Kubernetes offering.',
        concepts: ['Compute Engine — VMs', 'Cloud Storage', 'GKE — managed Kubernetes', 'BigQuery — data warehouse', 'IAM — identity & permissions'],
        install: [
          { platform: 'macOS (Homebrew)', command: 'brew install --cask google-cloud-sdk' },
          { platform: 'Linux', command: 'curl https://sdk.cloud.google.com | bash' },
          { platform: 'Windows', command: 'winget install Google.CloudSDK' },
        ],
        commands: ['gcloud auth login', 'gcloud config set project <id>', 'gcloud compute instances list', 'gcloud container clusters get-credentials <cluster>'],
        services: gcpServices,
      },
    ],
  },
  { label: 'Infrastructure as Code', tools: [terraform, ansible] },
  { label: 'Containers & Orchestration', tools: [docker, kubernetes, helm] },
  { label: 'CI/CD & GitOps', tools: [jenkins, githubActions, gitlab, argocd] },
  { label: 'Observability', tools: [prometheus, grafana, opentelemetry] },
  { label: 'Security', tools: [vault, trivy] },
];
