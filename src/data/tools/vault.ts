import type { Tool } from '../materials';
import { item } from './item';

export const vault: Tool = {
  slug: 'vault',
  name: 'Vault',
  logo: 'vault',
  desc: 'Centralizes secrets management, encryption as a service, and identity-based access, issuing short-lived, dynamic credentials instead of static ones.',
  overview:
    'HashiCorp Vault is a central, audited place for secrets: database passwords, API keys, certificates and encryption keys. Apps and people prove who they are (with a Kubernetes service account, cloud identity, OIDC login and so on), and Vault hands out only what their policy allows. It can also create credentials on demand that expire automatically, so there are no long-lived passwords to leak.',
  howItWorks: [
    'Vault starts sealed; it must be unsealed (usually automatically with a cloud KMS) before it can decrypt anything.',
    'A client logs in through an auth method, such as Kubernetes, AWS IAM, OIDC or AppRole.',
    'Vault checks the identity and returns a token with policies attached.',
    'The client uses the token to read secrets or ask a secrets engine for fresh credentials.',
    'Dynamic credentials have a lease; Vault revokes them when it expires. Every request is written to the audit log.',
  ],
  concepts: ['Secrets engines: KV, database, PKI…', 'Auth methods: how clients authenticate', 'Policies: fine-grained access control', 'Dynamic secrets: generated on demand', 'Leases: automatic credential expiry'],
  install: [
    { platform: 'macOS (Homebrew)', command: 'brew tap hashicorp/tap && brew install hashicorp/tap/vault' },
    { platform: 'Kubernetes (Helm)', command: 'helm repo add hashicorp https://helm.releases.hashicorp.com && helm install vault hashicorp/vault -n vault --create-namespace' },
    { platform: 'Dev server (local only)', command: 'vault server -dev' },
  ],
  commands: ['vault status', 'vault login -method=oidc', 'vault kv put secret/myapp password=s3cr3t', 'vault kv get secret/myapp', 'vault policy write myapp policy.hcl'],
  bestPractices: [
    'Prefer dynamic, short-lived secrets over static ones wherever an engine exists.',
    'Use platform identity (Kubernetes, AWS IAM, Azure, GCP, OIDC) instead of shared tokens.',
    'Write narrow policies per app and per path; deny by default.',
    'Enable audit devices from day one and ship the logs to your SIEM.',
    'Use auto-unseal with a cloud KMS or HSM, and run an HA cluster with integrated storage (Raft).',
    'Never use the root token for daily work; revoke it after initial setup.',
  ],
  services: [
    {
      label: 'Secrets engines',
      items: [
        item('KV (key-value) v2', 'Stores static secrets with versioning and soft delete.', 'App config secrets and API keys you cannot rotate automatically.', 'vault kv put secret/shop/db password=s3cr3t\nvault kv get -version=2 secret/shop/db'),
        item('Database', 'Creates a unique database user per request, then deletes it when the lease ends.', 'Apps that need PostgreSQL, MySQL or MongoDB credentials.', 'vault read database/creds/shop-readonly'),
        item('AWS, Azure and GCP', 'Issue short-lived cloud credentials or tokens on demand.', 'CI jobs and engineers who need temporary cloud access.', 'vault read aws/creds/deploy-role'),
        item('PKI', 'Acts as a certificate authority and issues short-lived TLS certificates.', 'Internal mTLS and service certificates.', 'vault write pki_int/issue/web common_name=api.internal ttl=72h'),
        item('Transit', 'Encryption as a service: Vault encrypts and decrypts, apps never see the key.', 'Encrypting sensitive fields before storing them.', 'vault write transit/encrypt/orders plaintext=$(base64 <<< "4111-1111")'),
        item('SSH', 'Signs SSH keys or issues one-time passwords.', 'Short-lived server access without managing authorized_keys.', 'vault write ssh/sign/ops public_key=@$HOME/.ssh/id_ed25519.pub'),
        item('Enabling engines', 'Each engine is mounted at a path.', 'Separating teams or environments.', 'vault secrets enable -path=secret kv-v2\nvault secrets list'),
      ],
    },
    {
      label: 'Authentication',
      items: [
        item('Kubernetes auth', 'Pods log in with their service account token.', 'Apps on Kubernetes getting secrets without static tokens.', 'vault write auth/kubernetes/role/shop bound_service_account_names=shop bound_service_account_namespaces=shop policies=shop ttl=1h'),
        item('Cloud auth (AWS, Azure, GCP)', 'Workloads log in with their cloud identity.', 'EC2, Lambda, Azure VMs and GCE without secrets.', 'vault login -method=aws role=shop'),
        item('OIDC and JWT', 'People log in through SSO; CI systems log in with their OIDC tokens.', 'Engineers via Entra ID or Okta; GitHub Actions and GitLab jobs.', 'vault login -method=oidc role=engineers'),
        item('AppRole', 'A role ID plus a secret ID for machines without a platform identity.', 'Legacy servers and some CI systems.', 'vault write auth/approle/login role_id=<id> secret_id=<secret>'),
        item('Tokens', 'Every login returns a token with policies, a TTL and renewal rules.', 'Understanding what a client can do and for how long.', 'vault token lookup\nvault token renew'),
      ],
    },
    {
      label: 'Access control',
      items: [
        item('Policies', 'HCL rules that grant capabilities (read, create, update, delete, list) on paths.', 'Least-privilege access per app.', 'path "secret/data/shop/*" {\n  capabilities = ["read"]\n}'),
        item('Leases', 'Every dynamic secret has a TTL; renew it or let Vault revoke it.', 'Limiting how long a leaked credential is useful.', 'vault lease renew database/creds/shop/abc123\nvault lease revoke -prefix database/creds/shop'),
        item('Response wrapping', 'Wraps a secret in a single-use token.', 'Handing a secret to another system safely.', 'vault kv get -wrap-ttl=60s secret/shop/db'),
        item('Namespaces (Enterprise)', 'Isolated "Vaults within Vault" for tenants.', 'Delegating administration to teams.', 'vault namespace create team-a'),
      ],
    },
    {
      label: 'Operations & integrations',
      items: [
        item('Seal and unseal', 'Vault encrypts its storage; unsealing loads the key into memory.', 'Understanding why Vault is unavailable after a restart.', 'vault operator unseal\nvault status'),
        item('Auto-unseal', 'Uses AWS KMS, Azure Key Vault, Cloud KMS or an HSM to unseal automatically.', 'Production clusters that restart without manual steps.', 'seal "awskms" {\n  region     = "us-east-1"\n  kms_key_id = "alias/vault-unseal"\n}'),
        item('Integrated storage (Raft)', 'Built-in replicated storage for HA clusters.', 'Running Vault without an external database.', 'vault operator raft list-peers\nvault operator raft snapshot save backup.snap'),
        item('Audit devices', 'Log every request and response (with secrets hashed).', 'Compliance and investigations.', 'vault audit enable file file_path=/var/log/vault_audit.log'),
        item('Vault Agent', 'A helper that logs in, caches tokens and renders secrets into files.', 'Apps that read secrets from files without Vault code.', 'template {\n  source      = "db.ctmpl"\n  destination = "/etc/app/db.env"\n}'),
        item('Kubernetes integrations', 'Agent Injector, the Secrets Store CSI driver, and the Vault Secrets Operator.', 'Delivering Vault secrets to Pods.', 'metadata:\n  annotations:\n    vault.hashicorp.com/agent-inject: "true"\n    vault.hashicorp.com/role: "shop"\n    vault.hashicorp.com/agent-inject-secret-db: "secret/data/shop/db"'),
        item('OpenBao', 'An open-source fork of Vault under the Linux Foundation.', 'Teams that want a community-governed alternative.', 'bao server -dev'),
      ],
    },
  ],
};
