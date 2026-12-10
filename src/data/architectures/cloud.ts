import type { ArchitectureCategory } from './types';

export const cloudReference: ArchitectureCategory = {
  slug: 'cloud',
  label: 'Cloud reference',
  intro:
    'Concrete, proven designs for common workloads. Each one has a generic diagram plus a version built on AWS, Azure, and Google Cloud, with real services and official icons. Use them as a starting point and adapt to your own requirements.',
  items: [
    {
      slug: 'static-website',
      name: 'Static Website on a CDN',
      tagline: 'HTML, CSS, and JavaScript served from object storage through a global CDN.',
      overview:
        'The cheapest, fastest, and most robust way to host a website or single-page app that does not need a server per request. Files are built once and stored in object storage; a CDN caches them at edge locations worldwide and serves them over HTTPS. Dynamic features, if any, call separate APIs.',
      diagram: {
        cols: [
          ['Users', ['user', 'Browser', 'user']],
          ['DNS & edge', ['dns', 'DNS', 'network'], ['cdn', 'CDN', 'edge', 'TLS + cache + WAF']],
          ['Origin', ['bucket', 'Object storage', 'storage', 'private bucket']],
          ['Build', ['ci', 'CI/CD pipeline', 'ops', 'build + upload']],
        ],
        edges: [
          ['user', 'dns', 'www.example.com?', 1],
          ['user', 'cdn', 'GET /index.html', 2],
          ['cdn', 'bucket', 'cache miss only', 3],
          ['ci', 'bucket', '~upload new build', 4],
          ['ci', 'cdn', '~invalidate', 4],
        ],
      },
      flow: [
        'DNS resolves the domain to the CDN.',
        'The browser requests files over HTTPS; the nearest edge location serves them from cache.',
        'Only on a cache miss does the CDN fetch from the private storage bucket, which nobody else can read.',
        'On each release, the pipeline uploads the new build and invalidates changed paths (or uses versioned file names).',
      ],
      components: [
        ['DNS', 'Points the domain at the CDN', 'Route 53', 'Azure DNS', 'Cloud DNS'],
        ['CDN', 'Caching, HTTPS, compression, WAF', 'CloudFront (+ WAF)', 'Front Door', 'Cloud CDN / Media CDN'],
        ['Certificate', 'Free managed TLS certificate', 'ACM', 'Front Door managed certificate', 'Certificate Manager'],
        ['Object storage', 'Stores the built files, private', 'S3 (Origin Access Control)', 'Blob Storage (Private Link origin)', 'Cloud Storage'],
        ['CI/CD', 'Build, upload, invalidate', 'CodePipeline / GitHub Actions', 'Azure Pipelines / GitHub Actions', 'Cloud Build / GitHub Actions'],
        ['All-in-one alternative', 'Hosting with Git deploys and previews', 'Amplify Hosting', 'Static Web Apps', 'Firebase Hosting'],
      ],
      useWhen: [
        'Marketing sites, documentation, blogs, and portfolios.',
        'Single-page apps whose data comes from separate APIs.',
      ],
      avoidWhen: [
        'Every page must be rendered per user on the server.',
      ],
      pros: [
        'Costs a few dollars a month for most sites.',
        'Fast worldwide and handles traffic spikes easily.',
        'No servers to patch, almost nothing to break.',
      ],
      cons: [
        'No server-side logic without adding functions or APIs.',
        'Caching mistakes can serve stale content after a release.',
      ],
      related: ['three-tier', 'serverless-api', 'micro-frontends'],
    },
    {
      slug: 'ha-web-app',
      name: 'Highly Available Web App',
      tagline: 'A web application spread across availability zones, so one data center can fail.',
      overview:
        'The standard production setup inside one region. Every layer runs in at least two availability zones: load balancer, app servers in an auto-scaling group, and a database with a synchronous standby in another zone. If a server or a whole zone fails, traffic shifts automatically and users barely notice.',
      diagram: {
        cols: [
          ['Users', ['user', 'Users', 'user']],
          ['Edge', ['cdn', 'CDN + WAF', 'edge'], ['lb', 'Load balancer', 'network', 'spans zones']],
          ['Zone A / Zone B', ['appA', 'App servers', 'compute', 'zone A'], ['appB', 'App servers', 'compute', 'zone B']],
          ['Data', ['cache', 'Cache cluster', 'cache', 'multi-zone'], ['dbA', 'DB primary', 'data', 'zone A'], ['dbB', 'DB standby', 'data', 'zone B']],
        ],
        edges: [
          ['user', 'cdn', 'HTTPS', 1],
          ['cdn', 'lb', 'dynamic requests', 2],
          ['lb', 'appA', 'healthy targets', 3],
          ['lb', 'appB', '', 3],
          ['appA', 'cache', 'sessions, hot data', 4],
          ['appA', 'dbA', 'read / write', 5],
          ['appB', 'dbA', '', 0],
          ['dbA', 'dbB', '~sync replication', 6],
        ],
      },
      flow: [
        'Users reach the CDN and WAF, which serve static content and block bad traffic.',
        'Dynamic requests go to the load balancer, which has a presence in every zone.',
        'It sends each request only to healthy app servers, in either zone; auto scaling replaces failed ones.',
        'Sessions and hot data live in a multi-zone cache, so any server can handle any user.',
        'Writes go to the database primary.',
        'Each write is copied synchronously to a standby in the other zone; if the primary fails, the standby takes over in about a minute.',
      ],
      components: [
        ['CDN + WAF', 'Static content, DDoS and attack protection', 'CloudFront + WAF + Shield', 'Front Door + WAF', 'Cloud CDN + Cloud Armor'],
        ['Load balancer', 'Spreads traffic across zones, health checks', 'Application Load Balancer', 'Application Gateway (zone-redundant)', 'Cloud Load Balancing'],
        ['App servers', 'Stateless, auto-scaling, in 2+ zones', 'EC2 Auto Scaling / ECS on Fargate', 'VM Scale Sets / App Service zone-redundant', 'Regional MIGs / Cloud Run'],
        ['Cache', 'Sessions and hot data, replicated', 'ElastiCache (Multi-AZ)', 'Azure Managed Redis (zone-redundant)', 'Memorystore (HA)'],
        ['Database', 'Primary + synchronous standby', 'RDS Multi-AZ / Aurora', 'Azure SQL zone-redundant / PostgreSQL HA', 'Cloud SQL HA / AlloyDB'],
        ['Monitoring', 'Health, alarms, dashboards', 'CloudWatch', 'Azure Monitor', 'Cloud Monitoring'],
      ],
      useWhen: [
        'Any production workload that needs to survive a server or zone failure.',
        'Targets of about 99.9% to 99.99% availability.',
      ],
      avoidWhen: [
        'You must survive the loss of a whole region: add multi-region on top.',
        'Dev and test environments, where a single zone is cheaper.',
      ],
      pros: [
        'Survives instance and zone failures automatically.',
        'Scales out and in with demand.',
        'Uses standard, well-supported managed services.',
      ],
      cons: [
        'Costs more than a single-zone setup (standby database, extra capacity).',
        'App servers must be stateless.',
        'Does not protect against a full region outage.',
      ],
      related: ['three-tier', 'multi-region-active-active', 'bulkhead'],
    },
    {
      slug: 'multi-region-active-active',
      name: 'Multi-Region Active/Active',
      tagline: 'The full application running in two or more regions, all serving users.',
      overview:
        'For the highest availability and lowest latency worldwide. Each region runs the complete stack and serves the users closest to it. Data is replicated between regions, and global routing sends users to a healthy region. If a region goes down, its traffic moves to the others within seconds to minutes.',
      diagram: {
        cols: [
          ['Users', ['eu', 'Users in Europe', 'user'], ['us', 'Users in America', 'user']],
          ['Global routing', ['gdns', 'Global load balancing', 'network', 'latency + health']],
          ['Regions', ['r1', 'Region EU', 'compute', 'full stack'], ['r2', 'Region US', 'compute', 'full stack']],
          ['Data', ['db1', 'Database EU', 'data'], ['db2', 'Database US', 'data']],
        ],
        edges: [
          ['eu', 'gdns', 'request', 1],
          ['us', 'gdns', '', 0],
          ['gdns', 'r1', 'nearest healthy', 2],
          ['gdns', 'r2', '', 0],
          ['r1', 'db1', 'local read / write', 3],
          ['r2', 'db2', '', 0],
          ['db1', 'db2', '~replicate both ways', 4],
        ],
      },
      flow: [
        'A user\'s request reaches the global routing layer.',
        'It sends the user to the closest healthy region, based on latency and health checks.',
        'That region serves the request completely, reading and writing its local database.',
        'The databases replicate to each other continuously, so either region can serve any user. If a region fails, routing simply stops sending traffic there.',
      ],
      components: [
        ['Global routing', 'Latency- and health-based routing', 'Route 53 / Global Accelerator / CloudFront', 'Front Door / Traffic Manager', 'Global external Application Load Balancer'],
        ['Regional stack', 'Identical app deployment per region', 'EKS / ECS per region', 'AKS / Container Apps per region', 'GKE / Cloud Run per region'],
        ['Multi-region database', 'Writes in several regions', 'DynamoDB global tables / Aurora DSQL', 'Cosmos DB multi-region writes', 'Spanner (multi-region)'],
        ['Object replication', 'Files available everywhere', 'S3 Cross-Region Replication', 'Blob object replication / GRS', 'Cloud Storage dual/multi-region'],
        ['Deployment', 'Same release to all regions, one at a time', 'CodePipeline / GitHub Actions', 'Azure Pipelines', 'Cloud Deploy'],
      ],
      useWhen: [
        'Downtime is extremely costly (payments, major consumer apps).',
        'Users are spread across continents and need low latency.',
        'Regulations require continued service during a regional disaster.',
      ],
      avoidWhen: [
        'A recovery time of minutes to hours is acceptable: warm standby is far cheaper.',
        'The data model cannot tolerate concurrent writes in two places.',
      ],
      pros: [
        'Near-zero downtime even if a whole region fails.',
        'Low latency for users worldwide.',
        'The failover path is used every day, so it is always tested.',
      ],
      cons: [
        'Roughly double (or more) the infrastructure cost.',
        'Data conflicts and replication lag must be designed for.',
        'Complex deployments, testing, and operations.',
      ],
      related: ['ha-web-app', 'hub-and-spoke', 'circuit-breaker'],
    },
    {
      slug: 'hub-and-spoke',
      name: 'Hub-and-Spoke Network',
      tagline: 'A central hub network for shared services, with workloads in isolated spokes.',
      overview:
        'The common enterprise network design. A hub virtual network holds shared services: the firewall, VPN or private connection to on-premises, DNS, and bastion access. Each application or environment gets its own spoke network, connected to the hub. All traffic between spokes, to the internet, and to on-premises passes through the hub, where it is inspected and controlled.',
      diagram: {
        cols: [
          ['On-premises', ['onprem', 'Data center', 'external']],
          ['Connectivity', ['link', 'VPN / private link', 'network']],
          ['Hub', ['fw', 'Firewall', 'security', 'inspects all traffic'], ['shared', 'Shared services', 'ops', 'DNS, bastion, AD']],
          ['Spokes', ['prod', 'Prod spoke', 'compute'], ['dev', 'Dev spoke', 'compute'], ['data', 'Data spoke', 'data']],
          ['Internet', ['net', 'Internet', 'external']],
        ],
        edges: [
          ['onprem', 'link', 'private traffic', 1],
          ['link', 'fw', '', 1],
          ['fw', 'prod', 'allowed only', 2],
          ['prod', 'fw', '~to data spoke', 3],
          ['fw', 'data', '', 3],
          ['dev', 'fw', 'egress', 4],
          ['fw', 'net', 'filtered', 4],
          ['shared', 'prod', '~DNS', 0],
        ],
      },
      flow: [
        'On-premises users and systems connect to the hub over VPN or a private connection.',
        'The hub firewall decides what may reach each spoke.',
        'Spoke-to-spoke traffic, for example prod to data, also goes through the hub firewall: spokes are never connected directly.',
        'Outbound internet traffic from spokes leaves through the hub, where it is filtered and logged.',
      ],
      components: [
        ['Hub network', 'Shared connectivity and security', 'Transit Gateway + inspection VPC', 'Hub VNet / Virtual WAN hub', 'Hub VPC / Network Connectivity Center'],
        ['Firewall', 'Inspect and filter traffic', 'Network Firewall', 'Azure Firewall', 'Cloud NGFW'],
        ['Hybrid connectivity', 'Link to on-premises', 'Direct Connect / Site-to-Site VPN', 'ExpressRoute / VPN Gateway', 'Cloud Interconnect / Cloud VPN'],
        ['Spokes', 'One network per workload or environment', 'VPCs attached to Transit Gateway', 'Peered spoke VNets', 'Spoke VPCs (or Shared VPC service projects)'],
        ['Shared services', 'DNS, bastion, identity', 'Route 53 Resolver / SSM Session Manager', 'Private DNS Resolver / Azure Bastion', 'Cloud DNS / IAP'],
      ],
      useWhen: [
        'Many teams or applications share connectivity and security controls.',
        'All traffic must be inspected and logged centrally.',
        'You connect cloud networks to on-premises.',
      ],
      avoidWhen: [
        'A single small application, where one network is enough.',
      ],
      pros: [
        'Central security and connectivity, managed once.',
        'Workloads isolated from each other by default.',
        'Easy to add new spokes as teams onboard.',
      ],
      cons: [
        'The hub firewall adds cost and some latency.',
        'The hub is critical: design it for high availability.',
        'IP address planning must be done carefully up front.',
      ],
      related: ['landing-zone', 'hybrid-connectivity'],
    },
    {
      slug: 'landing-zone',
      name: 'Multi-Account Landing Zone',
      tagline: 'A secure, governed foundation of accounts or subscriptions for every workload.',
      overview:
        'Before workloads move in, a landing zone sets up the organization: separate accounts (or subscriptions or projects) for each team and environment, central identity, logging and security accounts, shared networking, and guardrail policies applied from the top. New accounts come pre-configured, so teams get freedom inside safe boundaries.',
      diagram: {
        cols: [
          ['Identity', ['idp', 'Identity provider', 'security', 'SSO + MFA']],
          ['Organization', ['org', 'Organization root', 'ops', 'guardrail policies']],
          ['Platform accounts', ['log', 'Log archive', 'storage'], ['sec', 'Security tooling', 'security'], ['net', 'Shared network', 'network']],
          ['Workload accounts', ['prod', 'App A – prod', 'compute'], ['nonprod', 'App A – dev/test', 'compute'], ['sandbox', 'Sandboxes', 'user']],
        ],
        edges: [
          ['idp', 'org', 'single sign-on', 1],
          ['org', 'prod', 'policies + baseline', 2],
          ['org', 'nonprod', '', 2],
          ['org', 'sandbox', '', 2],
          ['prod', 'log', '~audit logs', 3],
          ['prod', 'sec', '~findings', 3],
          ['net', 'prod', 'shared subnets', 4],
        ],
      },
      flow: [
        'People sign in once through the central identity provider and get role-based access to the accounts they need.',
        'Every new account inherits guardrail policies (allowed regions, no public buckets, mandatory encryption) and a security baseline.',
        'Audit logs and security findings from every account flow to dedicated log and security accounts that workload teams cannot change.',
        'Workloads connect through the shared network account (often a hub-and-spoke).',
      ],
      components: [
        ['Organization + guardrails', 'Account hierarchy and preventive policies', 'Organizations + SCPs', 'Management groups + Azure Policy', 'Resource Manager folders + Organization Policy'],
        ['Landing zone automation', 'Builds and baselines accounts', 'Control Tower / Account Factory', 'Azure Landing Zones (ALZ) accelerator', 'Cloud Foundation Toolkit / Fabric FAST'],
        ['Central identity', 'SSO with your identity provider', 'IAM Identity Center', 'Microsoft Entra ID', 'Cloud Identity / Workforce Identity Federation'],
        ['Central logging', 'Immutable audit trail', 'CloudTrail org trail → log archive account', 'Activity logs → central Log Analytics', 'Aggregated log sinks → logging project'],
        ['Security tooling', 'Org-wide threat detection', 'Security Hub + GuardDuty', 'Defender for Cloud + Sentinel', 'Security Command Center'],
      ],
      useWhen: [
        'Any organization running more than a handful of workloads in the cloud.',
        'Before a large migration, so workloads land somewhere governed.',
        'Compliance requires separation of duties and central audit.',
      ],
      avoidWhen: [
        'A single experiment or personal project.',
      ],
      pros: [
        'Strong isolation: a mistake in one account stays there.',
        'Consistent security and governance from day one.',
        'Teams get self-service accounts without central bottlenecks.',
      ],
      cons: [
        'Upfront design and setup effort.',
        'Policies that are too strict slow teams down.',
        'Many accounts need good automation to manage.',
      ],
      related: ['hub-and-spoke', 'kubernetes-platform'],
    },
    {
      slug: 'kubernetes-platform',
      name: 'Kubernetes Platform',
      tagline: 'A shared, managed Kubernetes platform that many teams deploy to through GitOps.',
      overview:
        'A platform team runs managed Kubernetes clusters with everything apps need built in: ingress, autoscaling, secrets, certificates, monitoring, and policies. Application teams deploy by committing to Git; a GitOps controller syncs the cluster to match. Teams get a fast, consistent path to production without each building their own infrastructure.',
      diagram: {
        cols: [
          ['Developers', ['dev', 'App team', 'user'], ['git', 'Git repo', 'ops', 'manifests / Helm']],
          ['Delivery', ['ci', 'CI pipeline', 'ops', 'build, scan, push'], ['reg', 'Container registry', 'storage']],
          ['Cluster', ['gitops', 'GitOps controller', 'ops', 'Argo CD / Flux'], ['ingress', 'Ingress', 'edge'], ['pods', 'App pods', 'container', 'autoscaled']],
          ['Platform services', ['secrets', 'Secrets', 'security'], ['obs', 'Monitoring', 'ops'], ['data', 'Managed databases', 'data']],
        ],
        edges: [
          ['dev', 'git', 'pull request', 1],
          ['git', 'ci', 'build', 2],
          ['ci', 'reg', 'push image', 2],
          ['gitops', 'git', '~watch for changes', 3],
          ['gitops', 'pods', 'sync deployment', 3],
          ['reg', 'pods', 'pull image', 0],
          ['ingress', 'pods', 'user traffic', 4],
          ['pods', 'secrets', 'workload identity', 5],
          ['pods', 'obs', '~metrics, logs', 5],
          ['pods', 'data', '', 0],
        ],
      },
      flow: [
        'A developer changes code or configuration and opens a pull request.',
        'CI builds the container image, scans it for vulnerabilities, and pushes it to the registry.',
        'The GitOps controller notices the change in Git and updates the cluster to match.',
        'Ingress routes user traffic to the app\'s pods, which scale with load.',
        'Pods use workload identity to read secrets and reach cloud services; metrics and logs flow to monitoring.',
      ],
      components: [
        ['Managed Kubernetes', 'Control plane run by the provider', 'EKS (Auto Mode / Karpenter)', 'AKS (Automatic)', 'GKE (Autopilot)'],
        ['Registry', 'Stores and scans images', 'ECR', 'Azure Container Registry', 'Artifact Registry'],
        ['GitOps', 'Syncs cluster state from Git', 'Argo CD / Flux on EKS', 'Flux (AKS GitOps extension) / Argo CD', 'Config Sync / Argo CD'],
        ['Ingress', 'HTTP routing into the cluster', 'AWS Load Balancer Controller', 'Application Gateway for Containers', 'GKE Gateway'],
        ['Workload identity', 'Pods access cloud APIs without keys', 'EKS Pod Identity', 'Entra Workload ID', 'Workload Identity Federation for GKE'],
        ['Observability', 'Metrics, logs, dashboards', 'Managed Prometheus + Managed Grafana', 'Azure Monitor Prometheus + Managed Grafana', 'Managed Service for Prometheus'],
      ],
      useWhen: [
        'Many teams run containerized services and want one consistent platform.',
        'Portability across clouds or on-premises matters.',
        'You have, or can build, a platform team.',
      ],
      avoidWhen: [
        'A few simple services: Cloud Run, Container Apps, or App Runner are much simpler.',
        'No one is available to own upgrades and platform operations.',
      ],
      pros: [
        'Consistent, self-service deployments for all teams.',
        'Huge ecosystem of tools; portable across clouds.',
        'Efficient packing of workloads onto shared nodes.',
      ],
      cons: [
        'Real operational complexity: upgrades every few months, add-on maintenance.',
        'Steep learning curve for teams.',
        'Multi-tenancy and security need careful design.',
      ],
      related: ['microservices', 'service-mesh', 'landing-zone'],
    },
    {
      slug: 'serverless-api',
      name: 'Serverless REST API',
      tagline: 'A managed API, functions, and a NoSQL table: no servers, pay per request.',
      overview:
        'A concrete serverless back end for web and mobile apps. A managed API endpoint handles HTTPS, authentication, and throttling; each route invokes a function; data lives in a serverless NoSQL table. Everything scales from zero to thousands of requests per second without capacity planning.',
      diagram: {
        cols: [
          ['Clients', ['app', 'Mobile / SPA', 'user']],
          ['Identity & edge', ['idp', 'User pool', 'security', 'JWT'], ['api', 'API endpoint', 'edge', 'auth, throttling']],
          ['Functions', ['get', 'GET /items', 'function'], ['post', 'POST /items', 'function']],
          ['Data', ['table', 'NoSQL table', 'data', 'on-demand capacity'], ['events', 'Change stream', 'queue']],
        ],
        edges: [
          ['app', 'idp', 'sign in', 1],
          ['app', 'api', 'Bearer JWT', 2],
          ['api', 'post', 'invoke', 3],
          ['post', 'table', 'put item', 4],
          ['api', 'get', '', 0],
          ['get', 'table', 'query', 0],
          ['table', 'events', '~item changed', 5],
        ],
      },
      flow: [
        'The user signs in and the app receives a JWT from the user pool.',
        'The app calls the API with the token; the API checks it before anything else runs.',
        'The API invokes the function for that route.',
        'The function writes to the NoSQL table, which scales automatically.',
        'Changes are streamed out so other functions can react (send email, update search), without slowing the API.',
      ],
      components: [
        ['API endpoint', 'HTTPS, JWT auth, throttling', 'API Gateway (HTTP API)', 'API Management (Consumption) / Functions HTTP', 'API Gateway / Cloud Run'],
        ['User pool', 'Sign-up, sign-in, tokens', 'Cognito', 'Entra External ID', 'Identity Platform / Firebase Auth'],
        ['Functions', 'One per route or per resource', 'Lambda', 'Azure Functions (Flex Consumption)', 'Cloud Run functions'],
        ['NoSQL table', 'Serverless key-value / document data', 'DynamoDB (on-demand)', 'Cosmos DB (serverless)', 'Firestore'],
        ['Change stream', 'React to data changes', 'DynamoDB Streams', 'Cosmos DB change feed', 'Firestore triggers / Eventarc'],
        ['Infrastructure as code', 'Defines it all', 'SAM / CDK', 'Bicep', 'Terraform'],
      ],
      useWhen: [
        'Back ends for web and mobile apps with variable traffic.',
        'Startups and internal tools that want minimal operations.',
      ],
      avoidWhen: [
        'Heavy relational queries and joins: use a relational database instead.',
        'Sustained high traffic where containers would be cheaper.',
      ],
      pros: [
        'Zero servers and near-zero idle cost.',
        'Scales automatically and handles spikes.',
        'Security built in at the API layer.',
      ],
      cons: [
        'NoSQL data modeling needs up-front access-pattern design.',
        'Cold starts and per-request limits.',
        'Tied closely to one provider\'s services.',
      ],
      related: ['serverless', 'api-gateway', 'static-website'],
    },
    {
      slug: 'hybrid-connectivity',
      name: 'Hybrid Cloud Connectivity',
      tagline: 'On-premises data centers and the cloud working as one private network.',
      overview:
        'Most enterprises run in both places for years. A private, dedicated connection links the data center to the cloud, with an encrypted VPN as backup. Routing is exchanged automatically with BGP, DNS resolves names in both directions, and applications in the cloud can reach on-premises systems (and the reverse) without crossing the public internet.',
      diagram: {
        cols: [
          ['On-premises', ['users', 'Office users', 'user'], ['dc', 'Data center apps', 'external'], ['dns1', 'On-prem DNS', 'network']],
          ['Edge routers', ['router', 'Customer router', 'network', 'BGP']],
          ['Connections', ['dx', 'Dedicated link', 'network', 'primary'], ['vpn', 'IPsec VPN', 'network', 'backup']],
          ['Cloud', ['gw', 'Cloud gateway', 'network', 'hub'], ['dns2', 'DNS resolver', 'network'], ['app', 'Cloud workloads', 'compute']],
        ],
        edges: [
          ['users', 'router', '', 0],
          ['router', 'dx', 'BGP routes', 1],
          ['router', 'vpn', '~failover', 1],
          ['dx', 'gw', '', 1],
          ['vpn', 'gw', '', 0],
          ['dns1', 'dns2', 'forward cloud names', 2],
          ['gw', 'app', 'private IPs', 3],
          ['app', 'dc', 'call on-prem API', 4],
        ],
      },
      flow: [
        'The on-premises router exchanges routes with the cloud over BGP; the dedicated link is preferred and the VPN takes over if it fails.',
        'DNS forwarding rules let each side resolve the other\'s private names.',
        'Office users reach cloud workloads on private IP addresses, never over the internet.',
        'Cloud applications call on-premises systems the same way.',
      ],
      components: [
        ['Dedicated connection', 'Private, consistent bandwidth', 'Direct Connect', 'ExpressRoute', 'Cloud Interconnect'],
        ['VPN backup', 'Encrypted tunnels over the internet', 'Site-to-Site VPN', 'VPN Gateway', 'HA VPN'],
        ['Cloud gateway', 'Terminates connections, routes to networks', 'Transit Gateway / Direct Connect Gateway', 'Virtual WAN / ExpressRoute Gateway', 'Cloud Router / Network Connectivity Center'],
        ['Hybrid DNS', 'Name resolution both ways', 'Route 53 Resolver endpoints', 'Azure DNS Private Resolver', 'Cloud DNS forwarding / peering zones'],
        ['Hybrid management', 'Manage on-prem servers from the cloud', 'Systems Manager', 'Azure Arc', 'Google Distributed Cloud / VM Manager'],
      ],
      useWhen: [
        'Migrating gradually while systems still depend on each other.',
        'Data must stay on-premises but apps run in the cloud (or the reverse).',
        'Large, steady data transfers between sites.',
      ],
      avoidWhen: [
        'Fully cloud-native organizations with nothing on-premises.',
      ],
      pros: [
        'Private, predictable, and often cheaper data transfer.',
        'Lets migrations happen step by step.',
        'Consistent network and DNS across both worlds.',
      ],
      cons: [
        'Dedicated links take weeks to provision.',
        'Overlapping IP ranges cause painful problems.',
        'Redundant circuits and routers add cost.',
      ],
      related: ['hub-and-spoke', 'landing-zone', 'strangler-fig'],
    },
  ],
};
