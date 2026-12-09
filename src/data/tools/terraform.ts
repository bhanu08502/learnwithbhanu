import type { Tool } from '../materials';
import { item } from './item';

export const terraform: Tool = {
  slug: 'terraform',
  name: 'Terraform',
  logo: 'terraform',
  desc: 'Declarative, provider-agnostic IaC: write infrastructure in HCL, preview the diff, then apply it. State is tracked so Terraform knows what it owns.',
  overview:
    'Terraform lets you describe servers, networks, databases and DNS records in text files instead of clicking through a console. You say what you want to exist, Terraform works out what has to change, shows you the plan, and makes those changes through each provider\'s API. The same workflow covers AWS, Azure, Google Cloud, Kubernetes, GitHub and hundreds of other platforms.',
  howItWorks: [
    'You write .tf files that describe the resources you want, such as a VPC, a subnet and a VM.',
    'terraform init downloads the providers (plugins) that know how to talk to each platform\'s API.',
    'terraform plan compares your files with the state file and the real infrastructure, then lists what it will create, change or destroy.',
    'terraform apply makes those API calls in dependency order and records the result in the state file.',
    'Next time you change the files, Terraform only touches what is different.',
  ],
  concepts: ['Providers: AWS/Azure/GCP plugins', 'Resources & data sources', 'State file: tracks real-world resources', 'Modules: reusable configs', 'Plan / apply workflow'],
  install: [
    { platform: 'macOS (Homebrew)', command: 'brew tap hashicorp/tap && brew install hashicorp/tap/terraform' },
    { platform: 'Linux (apt)', command: 'wget -O- https://apt.releases.hashicorp.com/gpg | gpg --dearmor -o /usr/share/keyrings/hashicorp-archive-keyring.gpg && sudo apt install terraform' },
    { platform: 'Windows', command: 'choco install terraform' },
  ],
  commands: ['terraform init', 'terraform plan', 'terraform apply', 'terraform destroy', 'terraform fmt'],
  bestPractices: [
    'Store state in a remote backend (S3, Azure Storage, GCS or HCP Terraform) with locking, never in Git.',
    'Pin provider and module versions, and commit .terraform.lock.hcl.',
    'Split environments (dev, stage, prod) into separate state files so a mistake in one cannot touch another.',
    'Always review terraform plan in CI before apply; save the plan with -out and apply exactly that file.',
    'Keep modules small and focused, with clear inputs and outputs.',
    'Mark secrets as sensitive and pull them from a secret manager instead of hard-coding them.',
  ],
  services: [
    {
      label: 'Language building blocks',
      items: [
        item('Provider', 'A plugin that talks to one platform\'s API, such as AWS, Azure, Google Cloud or Kubernetes.', 'Telling Terraform which platform and region to manage.', 'provider "aws" {\n  region = "us-east-1"\n}'),
        item('Resource', 'One piece of infrastructure Terraform creates and owns, such as a VM, bucket or DNS record.', 'Anything you want Terraform to create, update and delete.', 'resource "aws_s3_bucket" "data" {\n  bucket = "my-app-data"\n}'),
        item('Data source', 'Reads information about something that already exists, without managing it.', 'Looking up the latest AMI, an existing VPC or a secret.', 'data "aws_ami" "ubuntu" {\n  most_recent = true\n  owners      = ["099720109477"]\n}'),
        item('Variable', 'An input to your configuration, with an optional type, default and validation.', 'Reusing one config for different regions, sizes or environments.', 'variable "env" {\n  type    = string\n  default = "dev"\n}'),
        item('Output', 'A value Terraform prints after apply and exposes to other modules.', 'Sharing an IP address, URL or ID with people or other stacks.', 'output "bucket_arn" {\n  value = aws_s3_bucket.data.arn\n}'),
        item('Local value', 'A named expression used inside one module to avoid repetition.', 'Building consistent names and tags in one place.', 'locals {\n  name = "shop-${var.env}"\n}'),
        item('Expressions & functions', 'Built-in functions for strings, lists, maps, files and networking.', 'Calculating CIDRs, merging tags or reading files.', 'cidrsubnet("10.0.0.0/16", 8, 1)\nmerge(local.tags, { Role = "web" })'),
        item('count and for_each', 'Creates several copies of a resource from one block.', 'One subnet per availability zone, or one bucket per name.', 'resource "aws_s3_bucket" "b" {\n  for_each = toset(["logs", "backups"])\n  bucket   = "shop-${each.key}"\n}'),
        item('Dynamic block', 'Generates repeated nested blocks from a list.', 'Security group rules built from a list of ports.', 'dynamic "ingress" {\n  for_each = [80, 443]\n  content {\n    from_port = ingress.value\n    to_port   = ingress.value\n    protocol  = "tcp"\n  }\n}'),
        item('Lifecycle rules', 'Changes how Terraform replaces or protects a resource.', 'Protecting a production database from accidental deletion.', 'lifecycle {\n  prevent_destroy       = true\n  create_before_destroy = true\n}'),
        item('depends_on', 'Adds an explicit ordering when Terraform cannot infer it from references.', 'Waiting for an IAM policy before starting an app that needs it.', 'depends_on = [aws_iam_role_policy.app]'),
      ],
    },
    {
      label: 'State',
      items: [
        item('State file', 'A JSON record that maps each resource in your code to the real object\'s ID.', 'How Terraform knows what it already created.', 'terraform state list\nterraform state show aws_s3_bucket.data'),
        item('Remote backend', 'Stores state in shared, durable storage instead of on your laptop.', 'Teams working on the same infrastructure.', 'terraform {\n  backend "s3" {\n    bucket       = "acme-tf-state"\n    key          = "prod/network.tfstate"\n    region       = "us-east-1"\n    use_lockfile = true\n  }\n}'),
        item('State locking', 'Stops two people running apply on the same state at once.', 'Preventing corrupted state and conflicting changes.', 'terraform force-unlock <LOCK_ID>  # only if a lock is stuck'),
        item('Workspaces', 'Several separate states for the same configuration.', 'Short-lived copies, such as one stack per feature branch.', 'terraform workspace new feature-x\nterraform workspace select feature-x'),
        item('Import', 'Brings an existing, hand-made resource under Terraform management.', 'Adopting infrastructure that was created in the console.', 'import {\n  to = aws_s3_bucket.data\n  id = "my-app-data"\n}'),
        item('moved block', 'Tells Terraform a resource was renamed or moved into a module, so it is not recreated.', 'Refactoring code without destroying anything.', 'moved {\n  from = aws_instance.web\n  to   = module.web.aws_instance.this\n}'),
        item('Drift and refresh', 'Detects changes made outside Terraform, without changing anything.', 'Finding manual changes someone made in the console.', 'terraform plan -refresh-only'),
        item('Sensitive values', 'Hides secrets from plan output and logs (they are still stored in state).', 'Passwords, tokens and keys.', 'variable "db_password" {\n  type      = string\n  sensitive = true\n}'),
      ],
    },
    {
      label: 'Modules & reuse',
      items: [
        item('Module', 'A folder of .tf files you call like a function, with inputs and outputs.', 'Packaging a standard VPC or EKS cluster for every team.', 'module "vpc" {\n  source = "./modules/vpc"\n  cidr   = "10.0.0.0/16"\n}'),
        item('Terraform Registry', 'Public catalogue of providers and community modules.', 'Starting from a well-tested module instead of writing your own.', 'module "eks" {\n  source  = "terraform-aws-modules/eks/aws"\n  version = "~> 20.0"\n}'),
        item('Version constraints', 'Pins Terraform, provider and module versions.', 'Reproducible runs that do not break when a new version ships.', 'terraform {\n  required_version = ">= 1.9"\n  required_providers {\n    aws = { source = "hashicorp/aws", version = "~> 5.0" }\n  }\n}'),
        item('Lock file', '.terraform.lock.hcl records the exact provider versions and checksums used.', 'Making every machine and pipeline use the same provider build.', 'terraform providers lock -platform=linux_amd64 -platform=darwin_arm64'),
        item('Stacks and layers', 'Splitting infrastructure into separate root modules: network, data, apps.', 'Smaller blast radius and faster plans.', 'live/prod/network/\nlive/prod/database/\nlive/prod/apps/'),
      ],
    },
    {
      label: 'Workflow & CLI',
      items: [
        item('init', 'Downloads providers and modules and configures the backend.', 'First run in a folder, or after adding a provider or module.', 'terraform init -upgrade'),
        item('plan', 'Shows what would change, without changing anything.', 'Reviewing every change before it happens, especially in pull requests.', 'terraform plan -out=tfplan'),
        item('apply', 'Makes the changes. With a saved plan, applies exactly that plan.', 'Rolling out reviewed changes.', 'terraform apply tfplan'),
        item('destroy', 'Deletes everything the configuration manages.', 'Tearing down test or temporary environments.', 'terraform destroy -target=module.preview'),
        item('fmt and validate', 'Formats code to the standard style and checks it for errors.', 'Pre-commit hooks and the first step of CI.', 'terraform fmt -recursive\nterraform validate'),
        item('-replace', 'Forces one resource to be recreated on the next apply.', 'Replacing a broken VM without touching anything else.', 'terraform apply -replace="aws_instance.web"'),
        item('console', 'An interactive prompt for testing expressions.', 'Checking what a function or variable evaluates to.', 'terraform console\n> cidrsubnet("10.0.0.0/16", 8, 2)'),
        item('graph', 'Prints the dependency graph Terraform uses to order operations.', 'Understanding why resources are created in a certain order.', 'terraform graph | dot -Tsvg > graph.svg'),
        item('terraform test', 'Runs .tftest.hcl files that plan or apply a module and check assertions.', 'Testing modules before publishing them.', 'run "bucket_name" {\n  command = plan\n  assert {\n    condition     = aws_s3_bucket.data.bucket == "my-app-data"\n    error_message = "wrong bucket name"\n  }\n}'),
      ],
    },
    {
      label: 'Ecosystem',
      items: [
        item('HCP Terraform', 'HashiCorp\'s hosted service for remote runs, state, policies and team access.', 'Centralised, audited Terraform runs for an organisation.', 'terraform login\nterraform {\n  cloud {\n    organization = "acme"\n    workspaces { name = "prod-network" }\n  }\n}'),
        item('OpenTofu', 'An open-source fork of Terraform, managed by the Linux Foundation, with the same language.', 'Teams that want a community-governed, MPL-licensed alternative.', 'brew install opentofu\ntofu init && tofu plan'),
        item('Policy as code', 'Sentinel, OPA or Checkov rules that block unsafe plans.', 'Stopping public buckets or untagged resources before apply.', 'terraform show -json tfplan > plan.json\nconftest test plan.json'),
        item('tflint', 'A linter that catches provider-specific mistakes, such as invalid instance types.', 'Fast feedback in pre-commit and CI.', 'tflint --init && tflint --recursive'),
        item('Terragrunt', 'A wrapper that keeps backend and input settings DRY across many stacks.', 'Large estates with many accounts, regions and environments.', 'terragrunt run-all plan'),
      ],
    },
  ],
};
