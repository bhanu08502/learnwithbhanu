import { awsServices } from './cloud/aws';
import { azureServices } from './cloud/azure';
import { gcpServices } from './cloud/gcp';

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
  {
    label: 'Infrastructure as Code',
    tools: [
      {
        slug: 'terraform',
        name: 'Terraform',
        logo: 'terraform',
        desc: 'Declarative, provider-agnostic IaC — write infrastructure in HCL, preview the diff, then apply it. State is tracked so Terraform knows what it owns.',
        concepts: ['Providers — AWS/Azure/GCP plugins', 'Resources & data sources', 'State file — tracks real-world resources', 'Modules — reusable configs', 'Plan / apply workflow'],
        install: [
          { platform: 'macOS (Homebrew)', command: 'brew tap hashicorp/tap && brew install hashicorp/tap/terraform' },
          { platform: 'Linux (apt)', command: 'wget -O- https://apt.releases.hashicorp.com/gpg | gpg --dearmor -o /usr/share/keyrings/hashicorp-archive-keyring.gpg && sudo apt install terraform' },
          { platform: 'Windows', command: 'choco install terraform' },
        ],
        commands: ['terraform init', 'terraform plan', 'terraform apply', 'terraform destroy', 'terraform fmt'],
        services: [
          {
            label: 'Core Concepts',
            items: [
              { name: 'Provider', desc: 'Plugin that talks to a specific API (AWS, Azure, GCP…).', example: 'provider "aws" {\n  region = "us-east-1"\n}\n\nprovider "google" {\n  project = "my-project"\n  region  = "us-central1"\n}' },
              { name: 'Resource', desc: 'A single managed infrastructure object.', example: 'resource "aws_instance" "web" {\n  ami           = "ami-0abcdef"\n  instance_type = "t3.micro"\n}\n\nresource "aws_s3_bucket" "data" {\n  bucket = "my-app-data"\n}' },
              { name: 'Data Source', desc: 'Reads existing, externally managed information.', example: 'data "aws_ami" "latest" {\n  most_recent = true\n  owners      = ["amazon"]\n}\n\ndata "aws_vpc" "default" {\n  default = true\n}' },
              { name: 'Variable', desc: 'Parameterizes configuration for reuse.', example: 'variable "region" {\n  default = "us-east-1"\n}\n\nvariable "instance_count" {\n  type    = number\n  default = 2\n}' },
              { name: 'Output', desc: 'Exposes values from a module after apply.', example: 'output "instance_ip" {\n  value = aws_instance.web.public_ip\n}\n\noutput "bucket_arn" {\n  value     = aws_s3_bucket.data.arn\n  sensitive = false\n}' },
              { name: 'Module', desc: 'Reusable, packaged bundle of resources.', example: 'module "vpc" {\n  source = "./modules/vpc"\n  cidr   = "10.0.0.0/16"\n}\n\nmodule "eks" {\n  source  = "terraform-aws-modules/eks/aws"\n  version = "~> 20.0"\n}' },
              { name: 'State file', desc: 'Maps configuration to real-world resource IDs.', example: 'terraform show terraform.tfstate\n\nterraform state list' },
              { name: 'Backend', desc: 'Where state is stored (S3, Terraform Cloud, local…).', example: 'terraform {\n  backend "s3" {\n    bucket = "my-tf-state"\n    key    = "prod/terraform.tfstate"\n  }\n}\n\nterraform {\n  backend "remote" {\n    organization = "my-org"\n    workspaces { name = "prod" }\n  }\n}' },
              { name: 'Workspace', desc: 'Isolated state for the same config (dev/stage/prod).', example: 'terraform workspace new staging\n\nterraform workspace select staging' },
              { name: 'Provisioner', desc: 'Runs scripts on a resource after creation (escape hatch).', example: 'provisioner "local-exec" {\n  command = "echo done"\n}\n\nprovisioner "remote-exec" {\n  inline = ["sudo apt-get update"]\n}' },
              { name: 'Plan', desc: 'Preview of changes before they\'re applied.', example: 'terraform plan -out=tfplan\n\nterraform plan -destroy' },
              { name: 'Lock file', desc: 'Pins provider versions for reproducible runs.', example: 'terraform providers lock -platform=linux_amd64\n\nterraform init -upgrade  # regenerate .terraform.lock.hcl' },
              { name: 'Import', desc: 'Brings existing infrastructure under Terraform management.', example: 'terraform import aws_instance.web i-0abcdef1234\n\nterraform import \'aws_s3_bucket.data\' my-app-data' },
              { name: 'Taint', desc: 'Marks a resource for forced recreation on next apply.', example: 'terraform taint aws_instance.web\n\nterraform apply -replace="aws_instance.web"  # newer equivalent of taint' },
              { name: 'Local Value', desc: 'Names a repeated expression to avoid duplication.', example: 'locals {\n  name_prefix = "myapp-${var.env}"\n}\n\nresource "aws_instance" "web" {\n  tags = { Name = local.name_prefix }\n}' },
              { name: 'Count / for_each', desc: 'Creates multiple instances of a resource from one block.', example: 'resource "aws_instance" "web" {\n  count = 3\n  ami   = "ami-0abcdef"\n}\n\nresource "aws_s3_bucket" "buckets" {\n  for_each = toset(["logs", "backups"])\n  bucket   = each.key\n}' },
              { name: 'Dynamic Block', desc: 'Generates repeated nested blocks programmatically.', example: 'dynamic "ingress" {\n  for_each = var.ports\n  content {\n    from_port = ingress.value\n  }\n}\n\nresource "aws_security_group" "web" {\n  dynamic "ingress" {\n    for_each = [80, 443]\n    content {\n      from_port = ingress.value\n      to_port   = ingress.value\n      protocol  = "tcp"\n    }\n  }\n}' },
              { name: 'Terraform Registry', desc: 'Public hub for providers and reusable modules.', example: 'terraform init  # pulls from registry.terraform.io automatically\n\nsource = "hashicorp/aws"  # provider pulled from registry.terraform.io' },
              { name: 'Terraform Cloud/Enterprise', desc: 'Hosted runs, remote state, and team collaboration.', example: 'terraform {\n  cloud {\n    organization = "my-org"\n    workspaces { name = "prod" }\n  }\n}\n\nterraform login  # authenticates the CLI against Terraform Cloud' },
              { name: 'Sentinel / OPA', desc: 'Policy-as-code guardrails for what can be applied.', example: 'sentinel apply policy.sentinel\n\nconftest test main.tf.json  # OPA-based policy check' },
              { name: 'Graph', desc: 'Internal dependency graph Terraform builds to order operations.', example: 'terraform graph | dot -Tpng > graph.png\n\nterraform graph -type=plan | dot -Tsvg > plan-graph.svg' },
              { name: 'Refresh', desc: 'Reconciles state with the real infrastructure\'s current status.', example: 'terraform apply -refresh-only\n\nterraform plan -refresh-only' },
              { name: 'Terraform Console', desc: 'Interactive REPL for evaluating expressions.', example: 'terraform console\n> var.region\n\n> aws_instance.web.public_ip' },
            ],
          },
        ],
      },
      {
        slug: 'ansible',
        name: 'Ansible',
        logo: 'ansible',
        desc: 'Agentless configuration management over SSH — push YAML "playbooks" to servers to bring them to a desired, idempotent state.',
        concepts: ['Inventory — hosts to manage', 'Playbooks — YAML task lists', 'Roles — reusable playbook bundles', 'Modules — units of work (copy, apt, service…)', 'Idempotency — safe to re-run'],
        install: [
          { platform: 'macOS (Homebrew)', command: 'brew install ansible' },
          { platform: 'Linux (apt)', command: 'sudo apt update && sudo apt install ansible' },
          { platform: 'pip (any OS)', command: 'python3 -m pip install --user ansible' },
        ],
        commands: ['ansible all -m ping -i inventory', 'ansible-playbook site.yml -i inventory', 'ansible-vault encrypt secrets.yml'],
        services: [
          {
            label: 'Core Concepts',
            items: [
              { name: 'Inventory', desc: 'List of hosts/groups Ansible manages, static or dynamic.', example: '[web]\nweb1.example.com\nweb2.example.com\n\n[web]\nweb[1:3].example.com  # ranges' },
              { name: 'Playbook', desc: 'YAML file defining ordered tasks against hosts.', example: '- hosts: web\n  tasks:\n    - name: install nginx\n      apt: name=nginx state=present\n\nansible-playbook site.yml --limit web1' },
              { name: 'Task', desc: 'A single action, usually one module call.', example: '- name: install nginx\n  apt: name=nginx state=present\n\n- name: ensure service running\n  service: name=nginx state=started enabled=true' },
              { name: 'Module', desc: 'Unit of work — copy, apt, service, template, etc.', example: '- name: copy file\n  copy: src=app.conf dest=/etc/app.conf\n\n- name: template config\n  template: src=app.conf.j2 dest=/etc/app.conf' },
              { name: 'Role', desc: 'Standardized, reusable bundle of tasks/files/handlers.', example: 'roles/webserver/tasks/main.yml\n\nansible-galaxy init roles/webserver' },
              { name: 'Handler', desc: 'Task triggered only when notified (e.g. restart service).', example: 'handlers:\n  - name: restart nginx\n    service: name=nginx state=restarted\n\n- name: install nginx\n  apt: name=nginx state=present\n  notify: restart nginx' },
              { name: 'Template (Jinja2)', desc: 'Generates config files with variable substitution.', example: 'server_name {{ ansible_hostname }};  # inside nginx.conf.j2\n\n{% for user in users %}\n{{ user.name }}\n{% endfor %}' },
              { name: 'Facts', desc: 'Auto-collected system data about each managed host.', example: 'ansible web1 -m setup\n\nansible web1 -m setup -a "filter=ansible_distribution*"' },
              { name: 'Vault', desc: 'Encrypts sensitive variables and files at rest.', example: 'ansible-vault encrypt group_vars/prod/secrets.yml\n\nansible-vault view group_vars/prod/secrets.yml' },
              { name: 'Collection', desc: 'Distributable bundle of roles, modules, and plugins.', example: 'ansible-galaxy collection install community.general\n\nansible-doc -l community.general' },
              { name: 'Ansible Galaxy', desc: 'Public hub for sharing roles and collections.', example: 'ansible-galaxy install geerlingguy.nginx\n\nansible-galaxy collection install amazon.aws' },
              { name: 'AWX / Tower', desc: 'Web UI, scheduling, and RBAC layer over Ansible.', example: 'awx-cli job launch --job-template "Deploy App"\n\nawx-cli job_templates launch "Deploy App" --monitor' },
              { name: 'ansible.cfg', desc: 'Configuration file controlling Ansible\'s default behavior.', example: '[defaults]\ninventory = ./inventory\n\n[privilege_escalation]\nbecome = true\nbecome_method = sudo' },
              { name: 'Variable Precedence', desc: 'Rules for which variable value wins when defined in multiple places.', example: 'ansible-playbook site.yml -e "env=prod"  # extra vars win over all others\n\nansible-playbook site.yml -e @vars.yml  # vars file also overrides defaults' },
              { name: 'Conditionals (when)', desc: 'Runs a task only if a condition evaluates true.', example: 'when: ansible_os_family == "Debian"\n\nwhen: inventory_hostname in groups[\'web\']' },
              { name: 'Loops', desc: 'Repeats a task over a list of items.', example: '- name: install packages\n  apt: name={{ item }}\n  loop: [nginx, git, curl]\n\n- name: create users\n  user: name={{ item.name }} state=present\n  loop: "{{ users }}"' },
              { name: 'Tags', desc: 'Labels tasks so specific subsets can be run selectively.', example: 'ansible-playbook site.yml --tags "web,db"\n\nansible-playbook site.yml --skip-tags "slow"' },
              { name: 'Dynamic Inventory', desc: 'Generates inventory from cloud APIs (AWS, Azure, GCP…).', example: 'ansible-inventory -i aws_ec2.yml --graph\n\nansible-playbook -i aws_ec2.yml site.yml' },
              { name: 'Callback Plugins', desc: 'Customizes how Ansible reports output/events.', example: 'export ANSIBLE_STDOUT_CALLBACK=yaml\n\nexport ANSIBLE_STDOUT_CALLBACK=json' },
              { name: 'Check Mode (--check)', desc: 'Dry-run that reports changes without applying them.', example: 'ansible-playbook site.yml --check --diff\n\nansible-playbook site.yml --check --diff --limit web1' },
            ],
          },
        ],
      },
    ],
  },
  {
    label: 'Containers & Orchestration',
    tools: [
      {
        slug: 'docker',
        name: 'Docker',
        logo: 'docker',
        desc: 'Packages an application and its dependencies into a portable image that runs the same way on any machine.',
        concepts: ['Image — immutable build artifact', 'Container — running instance of an image', 'Dockerfile — build instructions', 'Layers — cached, reusable build steps', 'Registry — image storage (Docker Hub, ECR…)'],
        install: [
          { platform: 'macOS (Homebrew)', command: 'brew install --cask docker' },
          { platform: 'Linux', command: 'curl -fsSL https://get.docker.com | sh' },
          { platform: 'Windows', command: 'winget install Docker.DockerDesktop' },
        ],
        commands: ['docker build -t app .', 'docker run -p 8080:80 app', 'docker ps', 'docker exec -it <id> sh', 'docker compose up -d'],
        services: [
          {
            label: 'Core Objects',
            items: [
              { name: 'Image', desc: 'Immutable, layered filesystem snapshot of an app.', example: 'docker images\n\ndocker build -t myapp:1.0 .' },
              { name: 'Container', desc: 'A running (or stopped) instance of an image.', example: 'docker run -d --name web nginx\n\ndocker stop web && docker rm web' },
              { name: 'Dockerfile', desc: 'Instructions describing how to build an image.', example: 'FROM node:20\nCOPY . .\nRUN npm install\nCMD ["npm", "start"]\n\nFROM python:3.12-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install -r requirements.txt' },
              { name: 'Layer', desc: 'Cached filesystem diff — speeds up rebuilds.', example: 'docker history myimage\n\ndocker inspect myimage --format=\'{{.RootFS.Layers}}\'' },
              { name: 'Volume', desc: 'Persistent storage that outlives a container.', example: 'docker volume create mydata\n\ndocker run -v mydata:/var/lib/mysql mysql' },
              { name: 'Network', desc: 'Virtual network connecting containers to each other.', example: 'docker network create mynet\n\ndocker run --network mynet --name db postgres' },
              { name: 'Registry', desc: 'Stores and distributes images (Docker Hub, ECR, GHCR).', example: 'docker push myrepo/myimage:latest\n\ndocker pull ghcr.io/org/image:latest' },
              { name: 'Compose', desc: 'Defines and runs multi-container apps from one YAML file.', example: 'services:\n  web:\n    image: nginx\n    ports: ["80:80"]\n\ndocker compose up -d && docker compose logs -f' },
              { name: 'Buildx', desc: 'Extended builder supporting multi-platform images.', example: 'docker buildx build --platform linux/amd64,linux/arm64 -t app .\n\ndocker buildx create --use --name mybuilder' },
              { name: 'Swarm', desc: 'Docker\'s native (lightweight) clustering/orchestration.', example: 'docker swarm init\n\ndocker service create --replicas 3 --name web nginx' },
              { name: 'Docker Desktop', desc: 'Local dev environment bundling engine + GUI.', example: 'Open Docker Desktop → Settings (GUI app, no CLI equivalent)\n\nSettings → Resources → adjust CPU/memory allocated to the Docker VM' },
              { name: 'Healthcheck', desc: 'Defines how Docker verifies a container is functioning.', example: 'HEALTHCHECK CMD curl -f http://localhost/ || exit 1\n\ndocker inspect --format=\'{{.State.Health.Status}}\' mycontainer' },
              { name: 'Bind Mount', desc: 'Maps a host filesystem path directly into a container.', example: 'docker run -v $(pwd):/app node:20\n\ndocker run -v /host/logs:/var/log/app:ro myapp' },
              { name: 'Multi-stage Build', desc: 'Uses multiple FROM stages to keep final images small.', example: 'FROM golang AS build\nRUN go build -o app\nFROM alpine\nCOPY --from=build /app /app\n\nFROM node:20 AS build\nRUN npm ci && npm run build\nFROM nginx\nCOPY --from=build /dist /usr/share/nginx/html' },
              { name: '.dockerignore', desc: 'Excludes files from the build context, like .gitignore.', example: 'node_modules\n.git\n\n*.log\n.env' },
              { name: 'Docker Hub', desc: 'Default public registry for pulling and pushing images.', example: 'docker pull nginx:latest\n\ndocker login && docker push myuser/myimage:latest' },
              { name: 'Docker Context', desc: 'Switches the CLI between local and remote Docker engines.', example: 'docker context use remote-server\n\ndocker context create remote-server --docker "host=ssh://user@server"' },
              { name: 'Docker Scout', desc: 'Scans images for known vulnerabilities.', example: 'docker scout cves myimage:latest\n\ndocker scout compare myimage:latest --to myimage:previous' },
              { name: 'Entrypoint / CMD', desc: 'Defines the default process a container runs on start.', example: 'ENTRYPOINT ["./start.sh"]\n\nCMD ["--port", "8080"]  # default args, overridden by `docker run myimage --port 9090`' },
              { name: 'Restart Policy', desc: 'Controls whether Docker auto-restarts a stopped container.', example: 'docker run --restart unless-stopped nginx\n\ndocker update --restart=on-failure:5 mycontainer' },
            ],
          },
        ],
      },
      {
        slug: 'kubernetes',
        name: 'Kubernetes',
        logo: 'kubernetes',
        desc: 'Orchestrates containers across a cluster of machines — scheduling, scaling, self-healing, service discovery, and rolling updates.',
        concepts: ['Pod — smallest deployable unit', 'Deployment — manages replica Pods', 'Service — stable network endpoint', 'ConfigMap / Secret — config & credentials', 'Ingress — external HTTP routing'],
        install: [
          { platform: 'macOS (Homebrew)', command: 'brew install kubectl' },
          { platform: 'Linux', command: 'curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl" && sudo install kubectl /usr/local/bin' },
          { platform: 'Windows', command: 'winget install -e --id Kubernetes.kubectl' },
        ],
        commands: ['kubectl get pods -A', 'kubectl apply -f deployment.yaml', 'kubectl logs <pod> -f', 'kubectl rollout restart deployment/<name>'],
        services: [
          {
            label: 'Workloads',
            items: [
              { name: 'Pod', desc: 'Smallest deployable unit — one or more containers.', example: 'apiVersion: v1\nkind: Pod\nmetadata: { name: nginx }\nspec:\n  containers:\n    - name: nginx\n      image: nginx:latest' },
              { name: 'Deployment', desc: 'Manages replica Pods and rolling updates.', example: 'apiVersion: apps/v1\nkind: Deployment\nmetadata: { name: web }\nspec:\n  replicas: 3\n  selector: { matchLabels: { app: web } }\n  template:\n    metadata: { labels: { app: web } }\n    spec:\n      containers:\n        - name: web\n          image: nginx' },
              { name: 'ReplicaSet', desc: 'Ensures a fixed number of identical Pods are running.', example: 'apiVersion: apps/v1\nkind: ReplicaSet\nmetadata: { name: web-rs }\nspec:\n  replicas: 3\n  selector: { matchLabels: { app: web } }' },
              { name: 'StatefulSet', desc: 'Manages Pods that need stable identity/storage.', example: 'apiVersion: apps/v1\nkind: StatefulSet\nmetadata: { name: db }\nspec:\n  serviceName: db\n  replicas: 3' },
              { name: 'DaemonSet', desc: 'Runs one Pod copy on every (or select) node.', example: 'apiVersion: apps/v1\nkind: DaemonSet\nmetadata: { name: log-agent }\nspec:\n  selector: { matchLabels: { app: log-agent } }' },
              { name: 'Job / CronJob', desc: 'Runs Pods to completion, once or on a schedule.', example: 'apiVersion: batch/v1\nkind: CronJob\nmetadata: { name: backup }\nspec:\n  schedule: "0 2 * * *"\n  jobTemplate:\n    spec:\n      template:\n        spec:\n          containers: [{ name: backup, image: backup-tool }]\n          restartPolicy: OnFailure' },
            ],
          },
          {
            label: 'Networking',
            items: [
              { name: 'Service', desc: 'Stable virtual IP/DNS name in front of a set of Pods.', example: 'apiVersion: v1\nkind: Service\nmetadata: { name: web }\nspec:\n  selector: { app: web }\n  ports: [{ port: 80, targetPort: 8080 }]' },
              { name: 'Ingress', desc: 'Routes external HTTP(S) traffic into the cluster.', example: 'apiVersion: networking.k8s.io/v1\nkind: Ingress\nmetadata: { name: web }\nspec:\n  rules:\n    - host: example.com\n      http:\n        paths:\n          - path: /\n            pathType: Prefix\n            backend: { service: { name: web, port: { number: 80 } } }' },
              { name: 'NetworkPolicy', desc: 'Firewall rules controlling Pod-to-Pod traffic.', example: 'apiVersion: networking.k8s.io/v1\nkind: NetworkPolicy\nmetadata: { name: deny-all }\nspec:\n  podSelector: {}\n  policyTypes: [Ingress]' },
            ],
          },
          {
            label: 'Configuration & Storage',
            items: [
              { name: 'ConfigMap', desc: 'Injects non-secret configuration into Pods.', example: 'apiVersion: v1\nkind: ConfigMap\nmetadata: { name: app-config }\ndata:\n  LOG_LEVEL: "info"' },
              { name: 'Secret', desc: 'Injects sensitive data (tokens, passwords) into Pods.', example: 'apiVersion: v1\nkind: Secret\nmetadata: { name: db-secret }\ntype: Opaque\ndata:\n  password: cGFzc3dvcmQ=' },
              { name: 'PersistentVolume(Claim)', desc: 'Requests and binds durable storage for Pods.', example: 'apiVersion: v1\nkind: PersistentVolumeClaim\nmetadata: { name: data }\nspec:\n  accessModes: [ReadWriteOnce]\n  resources: { requests: { storage: 10Gi } }' },
            ],
          },
          {
            label: 'Scheduling & Scaling',
            items: [
              { name: 'HPA', desc: 'Horizontal Pod Autoscaler — scales replicas by load.', example: 'apiVersion: autoscaling/v2\nkind: HorizontalPodAutoscaler\nmetadata: { name: web }\nspec:\n  scaleTargetRef: { kind: Deployment, name: web }\n  minReplicas: 2\n  maxReplicas: 10' },
              { name: 'Taint & Toleration', desc: 'Repels Pods from nodes unless they explicitly tolerate it.', example: 'kubectl taint nodes node1 key=value:NoSchedule\n\ntolerations:\n  - key: "key"\n    operator: "Equal"\n    value: "value"\n    effect: "NoSchedule"' },
              { name: 'Affinity / Anti-affinity', desc: 'Rules to co-locate or spread Pods across nodes.', example: 'affinity:\n  podAntiAffinity:\n    requiredDuringSchedulingIgnoredDuringExecution:\n      - labelSelector: { matchLabels: { app: web } }\n        topologyKey: "kubernetes.io/hostname"' },
              { name: 'PodDisruptionBudget', desc: 'Limits how many Pods can be down during voluntary disruptions.', example: 'apiVersion: policy/v1\nkind: PodDisruptionBudget\nmetadata: { name: web-pdb }\nspec:\n  minAvailable: 2\n  selector: { matchLabels: { app: web } }' },
            ],
          },
          {
            label: 'Cluster Organization & Security',
            items: [
              { name: 'Namespace', desc: 'Virtual cluster partition for isolating resources.', example: 'apiVersion: v1\nkind: Namespace\nmetadata: { name: staging }' },
              { name: 'ServiceAccount / RBAC', desc: 'Identity and permissions for workloads and users.', example: 'apiVersion: v1\nkind: ServiceAccount\nmetadata: { name: deployer }\n---\napiVersion: rbac.authorization.k8s.io/v1\nkind: RoleBinding\nmetadata: { name: deployer-binding }\nsubjects: [{ kind: ServiceAccount, name: deployer }]\nroleRef: { kind: Role, name: edit, apiGroup: rbac.authorization.k8s.io }' },
              { name: 'Resource Requests/Limits', desc: 'Reserves and caps CPU/memory a container can use.', example: 'resources:\n  requests: { cpu: "250m", memory: "256Mi" }\n  limits:   { cpu: "500m", memory: "512Mi" }' },
            ],
          },
          {
            label: 'Control Plane Internals',
            items: [
              { name: 'Node', desc: 'A worker machine (VM or bare metal) running Pods.', example: 'kubectl get nodes -o wide' },
              { name: 'kube-scheduler', desc: 'Assigns Pods to nodes based on resources and constraints.', example: 'kubectl get pods -n kube-system -l component=kube-scheduler' },
              { name: 'kube-apiserver', desc: 'Front door to the cluster — validates and processes API requests.', example: 'kubectl get --raw /healthz' },
              { name: 'etcd', desc: 'Consistent key-value store holding all cluster state.', example: 'etcdctl endpoint health' },
              { name: 'kubelet', desc: 'Node agent that ensures containers described in PodSpecs are running.', example: 'systemctl status kubelet' },
              { name: 'Controller Manager', desc: 'Runs core control loops (nodes, replication, endpoints…).', example: 'kubectl get pods -n kube-system -l component=kube-controller-manager' },
            ],
          },
          {
            label: 'Extensibility',
            items: [
              { name: 'CRD', desc: 'Custom Resource Definition — extends the Kubernetes API.', example: 'apiVersion: apiextensions.k8s.io/v1\nkind: CustomResourceDefinition\nmetadata: { name: widgets.example.com }' },
              { name: 'Helm Chart / Operator', desc: 'Packaging and automation layers built on the Kubernetes API.', example: 'helm install my-operator ./operator-chart' },
            ],
          },
        ],
      },
      {
        slug: 'helm',
        name: 'Helm',
        logo: 'helm',
        desc: 'Package manager for Kubernetes — bundles manifests into versioned, templated "charts" so deployments are repeatable across environments.',
        concepts: ['Chart — packaged app template', 'Release — a deployed chart instance', 'values.yaml — environment-specific overrides', 'Repository — chart storage', 'Rollback — revert to a prior release'],
        install: [
          { platform: 'macOS (Homebrew)', command: 'brew install helm' },
          { platform: 'Linux', command: 'curl https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3 | bash' },
          { platform: 'Windows', command: 'winget install Helm.Helm' },
        ],
        commands: ['helm install myapp ./chart', 'helm upgrade myapp ./chart -f values.yaml', 'helm rollback myapp 1', 'helm list'],
        services: [
          {
            label: 'Core Concepts',
            items: [
              { name: 'Chart', desc: 'Packaged bundle of Kubernetes manifest templates.', example: 'helm create mychart\n\nhelm package ./mychart' },
              { name: 'Release', desc: 'A specific deployed instance of a chart.', example: 'helm list\n\nhelm install myapp ./mychart --namespace prod --create-namespace' },
              { name: 'values.yaml', desc: 'Default configuration values a chart is templated with.', example: 'replicaCount: 3\nimage:\n  repository: nginx\n  tag: latest\n\nhelm install myapp ./mychart -f values-prod.yaml' },
              { name: 'Template', desc: 'Go-templated Kubernetes YAML inside a chart.', example: '{{- range .Values.items }}\nname: {{ . }}\n{{- end }}\n\nhelm template myapp ./mychart  # renders manifests locally without installing' },
              { name: 'Repository', desc: 'Index of charts that can be installed by name.', example: 'helm repo add bitnami https://charts.bitnami.com/bitnami\n\nhelm repo update' },
              { name: 'Hook', desc: 'Runs jobs at points in a release lifecycle (pre/post-install).', example: 'annotations:\n  "helm.sh/hook": pre-install\n\nannotations:\n  "helm.sh/hook-weight": "1"' },
              { name: 'Dependency', desc: 'Sub-charts a chart relies on.', example: 'dependencies:\n  - name: redis\n    version: "17.x"\n    repository: "https://charts.bitnami.com/bitnami"\n\nhelm dependency update ./mychart' },
              { name: 'Rollback', desc: 'Reverts a release to a previous revision.', example: 'helm rollback myapp 2\n\nhelm history myapp  # see revisions to roll back to' },
              { name: 'Helm Hub / Artifact Hub', desc: 'Searchable index of publicly published charts.', example: 'helm search hub wordpress\n\nhelm repo add stable https://charts.helm.sh/stable' },
              { name: 'helmfile', desc: 'Declarative spec for managing many Helm releases at once.', example: 'releases:\n  - name: myapp\n    chart: ./mychart\n\nhelmfile apply' },
              { name: 'Chart.yaml', desc: 'Metadata file describing a chart\'s name, version, and dependencies.', example: 'apiVersion: v2\nname: mychart\nversion: 0.1.0\n\ndependencies:\n  - name: postgresql\n    version: "12.x"' },
              { name: 'Lint', desc: 'Validates a chart\'s templates and structure before install.', example: 'helm lint ./mychart\n\nhelm lint ./mychart --values values-prod.yaml' },
            ],
          },
        ],
      },
    ],
  },
  {
    label: 'CI/CD & GitOps',
    tools: [
      {
        slug: 'jenkins',
        name: 'Jenkins',
        logo: 'jenkins',
        desc: 'Self-hosted, plugin-driven automation server. Pipelines are defined as code in a Jenkinsfile and run across master/agent nodes.',
        concepts: ['Pipeline — declarative or scripted', 'Stages & steps', 'Agents/nodes — where builds run', 'Shared libraries — reusable pipeline code', 'Plugins — huge ecosystem'],
        install: [
          { platform: 'Docker', command: 'docker run -p 8080:8080 -v jenkins_home:/var/jenkins_home jenkins/jenkins:lts' },
          { platform: 'macOS (Homebrew)', command: 'brew install jenkins-lts' },
          { platform: 'Linux (apt)', command: 'sudo apt update && sudo apt install jenkins' },
        ],
        commands: [
          "pipeline {",
          "  agent any",
          "  stages {",
          "    stage('Build') { steps { sh 'make build' } }",
          "    stage('Deploy') { steps { sh 'make deploy' } }",
          "  }",
          "}",
        ],
        services: [
          {
            label: 'Core Concepts',
            items: [
              { name: 'Pipeline', desc: 'Code-defined sequence of build/test/deploy stages.', example: "pipeline { agent any; stages { stage('Build') { steps { sh 'make build' } } } }\n\npipeline {\n  agent any\n  stages {\n    stage('Test') { steps { sh 'make test' } }\n  }\n}" },
              { name: 'Stage / Step', desc: 'A labeled phase of a pipeline / a single action within it.', example: "stage('Test') { steps { sh 'make test' } }\n\nstage('Deploy') { steps { sh 'make deploy' } }" },
              { name: 'Agent / Node', desc: 'A machine (or container) that executes pipeline work.', example: "agent { label 'linux' }\n\nagent { docker { image 'node:20' } }" },
              { name: 'Executor', desc: 'A slot on an agent that can run one job at a time.', example: 'Manage Jenkins → Nodes → set "# of executors"\n\nManage Jenkins → Nodes → New Node → set executor count for that agent' },
              { name: 'Jenkinsfile', desc: 'Pipeline definition checked into source control.', example: 'Jenkinsfile at repo root — auto-detected by Multibranch Pipeline\n\ngit log -- Jenkinsfile  # pipeline changes reviewed like any code change' },
              { name: 'Plugin', desc: 'Extends Jenkins — SCM, notifications, cloud integrations.', example: 'Manage Jenkins → Plugins → Install "Slack Notification"\n\njenkins-plugin-cli --plugins blueocean:1.27.0' },
              { name: 'Shared Library', desc: 'Reusable Groovy code shared across pipelines.', example: "@Library('my-shared-lib') _\nmyLibFunction()\n\n// vars/myLibFunction.groovy\ndef call() { echo 'shared step' }" },
              { name: 'Multibranch Pipeline', desc: 'Auto-creates a pipeline per branch/PR in a repo.', example: 'New Item → Multibranch Pipeline → point at repo URL\n\nJenkinsfile checked into every branch — Jenkins auto-builds each one on push' },
              { name: 'Credentials Store', desc: 'Securely stores tokens, keys, and passwords.', example: "withCredentials([usernamePassword(credentialsId: 'db-creds', usernameVariable: 'U', passwordVariable: 'P')]) { sh 'deploy.sh' }\n\nManage Jenkins → Credentials → add \"Secret text\" for an API token" },
              { name: 'Blue Ocean', desc: 'Visual pipeline editor and run visualization UI.', example: 'Open "Blue Ocean" from the Jenkins sidebar to view a pipeline visually\n\nBlue Ocean → New Pipeline → visually pick a Git repo and branch' },
              { name: 'Trigger (webhook/poll/cron)', desc: 'What starts a build — push, PR, schedule, or manual.', example: "triggers { cron('H 2 * * *') }\n\ntriggers { pollSCM('H/5 * * * *') }" },
              { name: 'Artifact Archiving', desc: 'Saves build outputs for later stages or download.', example: "archiveArtifacts artifacts: 'build/*.jar'\n\narchiveArtifacts artifacts: 'reports/**', allowEmptyArchive: true" },
              { name: 'Post Actions', desc: 'Steps that always run after a stage/pipeline (success/failure).', example: "post { failure { mail to: 'team@x.com', subject: 'Build failed' } }\n\npost { always { junit 'reports/**/*.xml' } }" },
              { name: 'Parameters', desc: 'User-supplied inputs when manually triggering a build.', example: "parameters { string(name: 'VERSION', defaultValue: '1.0') }\n\nparameters { choice(name: 'ENV', choices: ['dev', 'staging', 'prod']) }" },
              { name: 'Distributed Builds', desc: 'Master delegates work to multiple agent nodes in parallel.', example: "agent { label 'docker-agent' }\n\nagent { label 'windows && docker' }" },
            ],
          },
        ],
      },
      {
        slug: 'github-actions',
        name: 'GitHub Actions',
        logo: 'githubactions',
        desc: 'CI/CD workflows defined as YAML directly in the repo, triggered by pushes, PRs, schedules, or manual dispatch — no separate server to run.',
        concepts: ['Workflow — YAML file in .github/workflows', 'Job — runs on a fresh runner', 'Step — a command or reusable Action', 'Secrets — encrypted repo/org credentials'],
        install: [
          { platform: 'gh CLI (macOS)', command: 'brew install gh' },
          { platform: 'gh CLI (Linux)', command: 'sudo apt install gh' },
          { platform: 'Self-hosted runner', command: './config.sh --url https://github.com/<org>/<repo> --token <token> && ./run.sh' },
        ],
        commands: [
          'name: CI',
          'on: [push]',
          'jobs:',
          '  build:',
          '    runs-on: ubuntu-latest',
          '    steps:',
          '      - uses: actions/checkout@v4',
          "      - run: make build",
        ],
        services: [
          {
            label: 'Core Concepts',
            items: [
              { name: 'Workflow', desc: 'YAML file in .github/workflows defining automation.', example: '.github/workflows/ci.yml\n\n.github/workflows/deploy.yml' },
              { name: 'Job', desc: 'A set of steps that run together on one runner.', example: 'jobs:\n  build:\n    runs-on: ubuntu-latest\n\njobs:\n  test:\n    needs: build\n    runs-on: ubuntu-latest' },
              { name: 'Step', desc: 'A single command or reusable Action inside a job.', example: '- run: npm test\n\n- name: Build\n  run: npm run build' },
              { name: 'Action', desc: 'Reusable packaged unit of automation logic.', example: '- uses: actions/setup-node@v4\n\n- uses: actions/checkout@v4\n  with: { fetch-depth: 0 }' },
              { name: 'Runner', desc: 'The VM/container that executes a job (hosted or self-hosted).', example: 'runs-on: ubuntu-latest\n\nruns-on: [self-hosted, linux, gpu]' },
              { name: 'Trigger (on:)', desc: 'Event that starts a workflow — push, PR, schedule…', example: 'on:\n  push: { branches: [main] }\n  pull_request: {}\n\non:\n  schedule:\n    - cron: \'0 2 * * *\'' },
              { name: 'Secrets', desc: 'Encrypted values injected into workflows at runtime.', example: '${{ secrets.NPM_TOKEN }}\n\n${{ secrets.AWS_ACCESS_KEY_ID }}' },
              { name: 'Matrix', desc: 'Runs a job across multiple OS/version combinations.', example: 'strategy:\n  matrix:\n    node: [18, 20, 22]\n\nstrategy:\n  matrix:\n    os: [ubuntu-latest, macos-latest, windows-latest]' },
              { name: 'Artifact', desc: 'Files persisted between jobs or after a run.', example: '- uses: actions/upload-artifact@v4\n  with: { name: build, path: dist/ }\n\n- uses: actions/download-artifact@v4\n  with: { name: build }' },
              { name: 'Environment', desc: 'Deployment target with its own secrets/protection rules.', example: 'environment: production\n\nenvironment:\n  name: production\n  url: https://example.com' },
              { name: 'Reusable Workflow', desc: 'A workflow called from other workflows to avoid duplication.', example: 'uses: ./.github/workflows/build.yml\n\njobs:\n  call-build:\n    uses: org/repo/.github/workflows/build.yml@main' },
              { name: 'Composite Action', desc: 'Bundles multiple steps into a single reusable Action.', example: 'runs:\n  using: "composite"\n  steps: [...]\n\ninputs:\n  node-version:\n    default: \'20\'' },
              { name: 'Cache', desc: 'Speeds up runs by reusing dependencies between builds.', example: "- uses: actions/cache@v4\n  with: { path: ~/.npm, key: npm-${{ hashFiles('package-lock.json') }} }\n\n- uses: actions/cache/restore@v4\n  with: { key: deps-${{ github.sha }} }" },
              { name: 'Marketplace', desc: 'Public catalog of prebuilt community/official Actions.', example: '- uses: docker/build-push-action@v5\n\n- uses: aws-actions/configure-aws-credentials@v4' },
              { name: 'Dependabot', desc: 'Automated dependency update PRs, integrates with workflows.', example: 'version: 2\nupdates:\n  - package-ecosystem: "npm"\n    directory: "/"\n    schedule: { interval: "weekly" }\n\nupdates:\n  - package-ecosystem: "github-actions"\n    directory: "/"\n    schedule: { interval: "monthly" }' },
              { name: 'GITHUB_TOKEN', desc: 'Auto-generated token scoped to the repo for a workflow run.', example: '${{ secrets.GITHUB_TOKEN }}\n\npermissions:\n  contents: read\n  pull-requests: write  # scope GITHUB_TOKEN down explicitly' },
            ],
          },
        ],
      },
    ],
  },
  {
    label: 'Observability',
    tools: [
      {
        slug: 'prometheus',
        name: 'Prometheus',
        logo: 'prometheus',
        desc: 'Pull-based metrics collection and time-series database, with PromQL for querying and Alertmanager for routing alerts.',
        concepts: ['Scrape targets — endpoints exposing /metrics', 'Exporters — expose metrics for 3rd-party systems', 'PromQL — query language', 'Alerting rules', 'Service discovery'],
        install: [
          { platform: 'Docker', command: 'docker run -p 9090:9090 prom/prometheus' },
          { platform: 'macOS (Homebrew)', command: 'brew install prometheus' },
          { platform: 'Linux', command: 'tar xvfz prometheus-*.tar.gz && cd prometheus-* && ./prometheus --config.file=prometheus.yml' },
        ],
        commands: ['promtool check config prometheus.yml', 'rate(http_requests_total[5m])', 'sum by (job) (up)'],
        services: [
          {
            label: 'Core Concepts',
            items: [
              { name: 'Scrape Target', desc: 'An endpoint Prometheus polls for /metrics.', example: "scrape_configs:\n  - job_name: 'app'\n    static_configs: [{ targets: ['localhost:9100'] }]\n\nscrape_configs:\n  - job_name: 'node'\n    static_configs: [{ targets: ['10.0.0.5:9100'] }]" },
              { name: 'Exporter', desc: 'Translates a system\'s stats into Prometheus format.', example: './node_exporter --web.listen-address=:9100\n\n./postgres_exporter --web.listen-address=:9187' },
              { name: 'PromQL', desc: 'Query language for slicing and aggregating metrics.', example: 'rate(http_requests_total[5m])\n\nhistogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m]))' },
              { name: 'Recording Rule', desc: 'Precomputes expensive queries into new time series.', example: 'groups:\n  - name: example\n    rules:\n      - record: job:http_requests:rate5m\n        expr: rate(http_requests_total[5m])\n\n- record: instance:node_cpu:avg_rate5m\n  expr: avg(rate(node_cpu_seconds_total[5m])) by (instance)' },
              { name: 'Alerting Rule', desc: 'Defines conditions that fire alerts.', example: '- alert: HighErrorRate\n  expr: rate(http_errors_total[5m]) > 0.05\n  for: 10m\n\n- alert: InstanceDown\n  expr: up == 0\n  for: 5m' },
              { name: 'Alertmanager', desc: 'Dedupes, groups, and routes alerts to Slack/email/PagerDuty.', example: "route:\n  receiver: 'slack'\nreceivers:\n  - name: 'slack'\n    slack_configs: [{ channel: '#alerts' }]\n\nroute:\n  group_by: ['alertname']\n  repeat_interval: 4h" },
              { name: 'Service Discovery', desc: 'Auto-finds scrape targets (Kubernetes, EC2, Consul…).', example: 'kubernetes_sd_configs:\n  - role: pod\n\nec2_sd_configs:\n  - region: us-east-1' },
              { name: 'Remote Write', desc: 'Ships samples to long-term/external storage.', example: 'remote_write:\n  - url: "https://remote-storage/api/v1/write"\n\nremote_write:\n  - url: "https://cortex.example.com/api/v1/push"\n    basic_auth: { username: prom, password: secret }' },
              { name: 'TSDB', desc: 'Prometheus\' built-in time-series storage engine.', example: 'promtool tsdb list-block /data\n\npromtool tsdb create-blocks-from openmetrics data.txt ./data' },
              { name: 'Node Exporter', desc: 'Exposes host-level metrics — CPU, memory, disk, network.', example: 'curl localhost:9100/metrics\n\ndocker run -d -p 9100:9100 prom/node-exporter' },
              { name: 'Federation', desc: 'One Prometheus server scrapes summarized data from another.', example: "/federate?match[]={job=\"prometheus\"}\n\nscrape_configs:\n  - job_name: 'federate'\n    honor_labels: true\n    metrics_path: /federate" },
              { name: 'Pushgateway', desc: 'Accepts metrics from short-lived batch jobs that can\'t be scraped.', example: 'echo "my_metric 42" | curl --data-binary @- http://pushgateway:9091/metrics/job/my_job\n\ndocker run -d -p 9091:9091 prom/pushgateway' },
              { name: 'Labels', desc: 'Key-value pairs that identify and filter time series.', example: 'http_requests_total{method="GET", status="200"}\n\nsum by (status) (rate(http_requests_total[5m]))' },
              { name: 'Blackbox Exporter', desc: 'Probes endpoints over HTTP/TCP/ICMP for uptime checks.', example: "- job_name: 'blackbox'\n  metrics_path: /probe\n  params: { module: [http_2xx] }\n\ncurl \"localhost:9115/probe?target=example.com&module=http_2xx\"" },
            ],
          },
        ],
      },
      {
        slug: 'grafana',
        name: 'Grafana',
        logo: 'grafana',
        desc: 'Visualization layer for metrics, logs, and traces — dashboards that query Prometheus, Loki, Elasticsearch, and other data sources.',
        concepts: ['Dashboard — collection of panels', 'Panel — a single chart/table/stat', 'Data source — Prometheus, Loki, CloudWatch…', 'Alerting — threshold-based notifications', 'Variables — dynamic dashboard filters'],
        install: [
          { platform: 'Docker', command: 'docker run -d -p 3000:3000 grafana/grafana' },
          { platform: 'macOS (Homebrew)', command: 'brew install grafana' },
          { platform: 'Linux (apt)', command: 'sudo apt-get install grafana' },
        ],
        commands: ['grafana-cli plugins install <plugin>', 'GET /api/dashboards/uid/:uid', 'POST /api/datasources'],
        services: [
          {
            label: 'Core Concepts',
            items: [
              { name: 'Dashboard', desc: 'A collection of panels visualizing related data.', example: 'POST /api/dashboards/db  { "dashboard": { "title": "Ops" } }\n\nGET /api/dashboards/uid/abc123  # fetch dashboard JSON' },
              { name: 'Panel', desc: 'A single chart, table, or stat visualization.', example: '{ "type": "timeseries", "title": "CPU", "targets": [{ "expr": "rate(cpu[5m])" }] }\n\n{ "type": "stat", "title": "Uptime", "targets": [{ "expr": "up" }] }' },
              { name: 'Data Source', desc: 'Connection to a backend — Prometheus, Loki, SQL, etc.', example: 'POST /api/datasources  { "name": "Prometheus", "type": "prometheus", "url": "http://prom:9090" }\n\nPOST /api/datasources  { "name": "Loki", "type": "loki", "url": "http://loki:3100" }' },
              { name: 'Alert Rule', desc: 'Threshold-based condition that triggers a notification.', example: '{ "condition": "B", "data": [{ "refId": "A", "expr": "up == 0" }] }\n\nPOST /api/v1/provisioning/alert-rules  { "title": "High CPU", "condition": "B" }' },
              { name: 'Variable', desc: 'Dropdown filter that dynamically changes dashboard queries.', example: 'label_values(node_exporter_build_info, instance)\n\nlabel_values(kube_pod_info, namespace)' },
              { name: 'Annotation', desc: 'Marks events (deploys, incidents) directly on graphs.', example: 'POST /api/annotations  { "text": "Deploy v1.2", "time": 1717000000000 }\n\nGET /api/annotations?dashboardId=1&limit=10' },
              { name: 'Plugin', desc: 'Adds new panels, data sources, or apps to Grafana.', example: 'grafana-cli plugins install grafana-piechart-panel\n\ngrafana-cli plugins list-remote' },
              { name: 'Playlist', desc: 'Cycles through a set of dashboards automatically.', example: 'POST /api/playlists  { "name": "Ops", "interval": "1m" }\n\nGET /api/playlists' },
              { name: 'Folder', desc: 'Organizes dashboards and controls access permissions.', example: 'POST /api/folders  { "title": "Production" }\n\nGET /api/folders' },
              { name: 'Explore', desc: 'Ad-hoc query and log exploration outside of dashboards.', example: 'Explore tab → pick data source → run ad-hoc query\n\nExplore → Prometheus → query: rate(http_requests_total[5m])' },
              { name: 'Loki', desc: 'Grafana Labs\' log aggregation system, queried like Prometheus.', example: '{app="web"} |= "error"\n\n{app="web", env="prod"} |= "timeout" | json' },
              { name: 'Tempo', desc: 'Grafana Labs\' distributed tracing backend.', example: 'Search by traceID=abc123 in the Tempo data source\n\n{ service.name="checkout" && duration > 500ms }' },
              { name: 'Notification Channel', desc: 'Where alerts are sent — Slack, email, PagerDuty, webhook.', example: 'POST /api/alert-notifications  { "type": "slack", "settings": { "url": "..." } }\n\nPOST /api/v1/provisioning/contact-points  { "type": "email", "settings": { "addresses": "team@x.com" } }' },
              { name: 'Team & RBAC', desc: 'Controls who can view/edit dashboards and data sources.', example: 'POST /api/teams  { "name": "sre-team" }\n\nPOST /api/access-control/teams/1/roles  { "roleUid": "editor" }' },
            ],
          },
        ],
      },
    ],
  },
  {
    label: 'Security',
    tools: [
      {
        slug: 'vault',
        name: 'Vault',
        logo: 'vault',
        desc: 'Centralizes secrets management, encryption as a service, and identity-based access — issuing short-lived, dynamic credentials instead of static ones.',
        concepts: ['Secrets engines — KV, database, PKI…', 'Auth methods — how clients authenticate', 'Policies — fine-grained access control', 'Dynamic secrets — generated on demand', 'Leases — automatic credential expiry'],
        install: [
          { platform: 'macOS (Homebrew)', command: 'brew tap hashicorp/tap && brew install hashicorp/tap/vault' },
          { platform: 'Linux (apt)', command: 'wget -O- https://apt.releases.hashicorp.com/gpg | gpg --dearmor -o /usr/share/keyrings/hashicorp-archive-keyring.gpg && sudo apt install vault' },
          { platform: 'Docker', command: 'docker run --cap-add=IPC_LOCK -d --name=vault vault' },
        ],
        commands: ['vault login', 'vault kv put secret/myapp key=value', 'vault kv get secret/myapp', 'vault policy write my-policy policy.hcl'],
        services: [
          {
            label: 'Core Concepts',
            items: [
              { name: 'KV Secrets Engine', desc: 'Simple key-value storage for static secrets.', example: 'vault kv put secret/myapp key=value\n\nvault kv get -field=key secret/myapp' },
              { name: 'Database Secrets Engine', desc: 'Generates short-lived database credentials on demand.', example: 'vault write database/roles/my-role db_name=mydb creation_statements="CREATE ROLE..."\n\nvault read database/creds/my-role' },
              { name: 'PKI Secrets Engine', desc: 'Issues and manages dynamic TLS certificates.', example: 'vault write pki/issue/my-role common_name=example.com\n\nvault write pki/roles/my-role allowed_domains="example.com" allow_subdomains=true' },
              { name: 'Transit Engine', desc: 'Encryption-as-a-service without storing the data itself.', example: 'vault write transit/encrypt/my-key plaintext=$(base64 <<< "secret")\n\nvault write transit/decrypt/my-key ciphertext=<ciphertext>' },
              { name: 'Auth Method', desc: 'How a client proves identity — token, AppRole, Kubernetes…', example: 'vault auth enable approle\n\nvault login -method=kubernetes role=my-role' },
              { name: 'Policy', desc: 'HCL rules defining what an identity can access.', example: 'path "secret/data/myapp" {\n  capabilities = ["read"]\n}\n\nvault policy read my-policy' },
              { name: 'Lease', desc: 'Time-bound validity attached to a dynamic secret.', example: 'vault lease renew <lease_id>\n\nvault lease revoke <lease_id>' },
              { name: 'Seal / Unseal', desc: 'Encrypts Vault\'s storage; unsealing is required to operate.', example: 'vault operator unseal <key>\n\nvault operator seal  # re-seal Vault in an emergency' },
              { name: 'Namespace', desc: 'Isolated, multi-tenant Vault environment (Enterprise).', example: 'vault namespace create my-team\n\nvault namespace list' },
              { name: 'AppRole', desc: 'Machine-to-machine auth method using role/secret IDs.', example: 'vault write auth/approle/role/my-role token_policies="my-policy"\n\nvault write auth/approle/role/my-role/secret-id' },
              { name: 'Kubernetes Auth', desc: 'Lets Pods authenticate to Vault using their service account token.', example: 'vault write auth/kubernetes/role/my-role bound_service_account_names=my-sa\n\nvault read auth/kubernetes/role/my-role' },
              { name: 'Audit Device', desc: 'Logs every request/response to Vault for compliance.', example: 'vault audit enable file file_path=/var/log/vault_audit.log\n\nvault audit list' },
              { name: 'Unwrap / Response Wrapping', desc: 'One-time-use tokens for securely delivering secrets.', example: 'vault unwrap <wrapping_token>\n\nvault write -wrap-ttl=60s auth/approle/login role_id=<id> secret_id=<secret>' },
              { name: 'Vault Agent', desc: 'Auto-authenticates and caches/renews secrets for an app.', example: 'vault {\n  address = "https://vault:8200"\n}\n\nvault agent -config=agent-config.hcl' },
            ],
          },
        ],
      },
    ],
  },
];
