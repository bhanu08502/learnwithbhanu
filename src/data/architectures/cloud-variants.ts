import type { CloudKey, CloudVariant } from './types';

/**
 * Each Cloud reference architecture built with real AWS, Azure, and Google Cloud services.
 * The fifth item of a node is the service's name in the cloud catalog, which picks its
 * official icon (see src/data/cloud/icons.ts).
 */
export const cloudVariants: Record<string, Record<CloudKey, CloudVariant>> = {
  'static-website': {
    aws: {
      diagram: {
        cols: [
          ['Users', ['user', 'Browser', 'user']],
          ['DNS & edge', ['dns', 'Route 53', 'network', 'alias record', 'Route 53'], ['cdn', 'CloudFront', 'edge', 'cache, TLS, WAF', 'CloudFront'], ['acm', 'ACM', 'security', 'TLS certificate', 'Certificate Manager (ACM)']],
          ['Origin', ['s3', 'S3 bucket', 'storage', 'private · OAC', 'S3 (Simple Storage Service)']],
          ['Build', ['ci', 'CodePipeline', 'ops', 'build + deploy', 'CodePipeline']],
        ],
        edges: [
          ['user', 'dns', 'resolve domain', 1],
          ['user', 'cdn', 'GET /index.html', 2],
          ['acm', 'cdn', '~certificate', 0],
          ['cdn', 's3', 'cache miss only', 3],
          ['ci', 's3', '~sync build', 4],
          ['ci', 'cdn', '~invalidate', 4],
        ],
      },
      flow: [
        'Route 53 answers the domain with an alias record pointing at the CloudFront distribution.',
        'CloudFront serves the files from the nearest edge location over HTTPS, using a free ACM certificate. AWS WAF on the distribution blocks bad traffic.',
        'On a cache miss, CloudFront fetches from the S3 bucket. Origin Access Control keeps the bucket private, so only CloudFront can read it.',
        'CodePipeline (or GitHub Actions) builds the site, syncs it to S3, and creates a CloudFront invalidation for changed paths.',
      ],
    },
    azure: {
      diagram: {
        cols: [
          ['Users', ['user', 'Browser', 'user']],
          ['DNS & edge', ['dns', 'Azure DNS', 'network', 'CNAME record', 'Azure DNS'], ['cdn', 'Front Door', 'edge', 'cache, TLS, WAF', 'Front Door']],
          ['Origin', ['blob', 'Blob Storage', 'storage', 'Private Link origin', 'Blob Storage']],
          ['Build', ['ci', 'Azure Pipelines', 'ops', 'build + deploy', 'Azure Pipelines']],
        ],
        edges: [
          ['user', 'dns', 'resolve domain', 1],
          ['user', 'cdn', 'GET /index.html', 2],
          ['cdn', 'blob', 'cache miss only', 3],
          ['ci', 'blob', '~upload build', 4],
          ['ci', 'cdn', '~purge', 4],
        ],
      },
      flow: [
        'Azure DNS points the domain at the Front Door endpoint with a CNAME record.',
        'Front Door serves the files from the nearest point of presence over HTTPS with a managed certificate, and its WAF policy filters attacks.',
        'On a cache miss, Front Door fetches from Blob Storage through Private Link, so the storage account has no public access.',
        'Azure Pipelines (or GitHub Actions) uploads the new build to the container and purges changed paths from the Front Door cache.',
      ],
    },
    gcp: {
      diagram: {
        cols: [
          ['Users', ['user', 'Browser', 'user']],
          ['DNS & edge', ['dns', 'Cloud DNS', 'network', 'A record', 'Cloud DNS'], ['lb', 'HTTPS load balancer', 'edge', 'Cloud CDN enabled', 'Cloud Load Balancing'], ['cert', 'Certificate Manager', 'security', 'managed TLS', 'Certificate Manager']],
          ['Origin', ['gcs', 'Cloud Storage', 'storage', 'backend bucket', 'Cloud Storage']],
          ['Build', ['ci', 'Cloud Build', 'ops', 'build + deploy', 'Cloud Build']],
        ],
        edges: [
          ['user', 'dns', 'resolve domain', 1],
          ['user', 'lb', 'GET /index.html', 2],
          ['cert', 'lb', '~certificate', 0],
          ['lb', 'gcs', 'cache miss only', 3],
          ['ci', 'gcs', '~upload build', 4],
          ['ci', 'lb', '~invalidate', 4],
        ],
      },
      flow: [
        'Cloud DNS returns the single global anycast IP address of the external Application Load Balancer.',
        'The load balancer terminates HTTPS with a Certificate Manager certificate, and Cloud CDN serves cached files from the edge. Cloud Armor can filter traffic.',
        'On a cache miss, the load balancer reads from a Cloud Storage backend bucket.',
        'Cloud Build uploads the new build to the bucket and invalidates changed paths in Cloud CDN. Firebase Hosting is the all-in-one alternative.',
      ],
    },
  },

  'ha-web-app': {
    aws: {
      diagram: {
        cols: [
          ['Users', ['user', 'Users', 'user']],
          ['Edge', ['cdn', 'CloudFront', 'edge', 'WAF + Shield', 'CloudFront'], ['lb', 'Application LB', 'network', 'across AZs', 'Elastic Load Balancing']],
          ['Auto Scaling group', ['appA', 'EC2 instances', 'compute', 'AZ a', 'EC2 Auto Scaling'], ['appB', 'EC2 instances', 'compute', 'AZ b', 'EC2 Auto Scaling']],
          ['Data', ['cache', 'ElastiCache', 'cache', 'Valkey · Multi-AZ', 'ElastiCache'], ['dbA', 'RDS primary', 'data', 'AZ a', 'RDS (Relational Database Service)'], ['dbB', 'RDS standby', 'data', 'AZ b', 'RDS (Relational Database Service)']],
        ],
        edges: [
          ['user', 'cdn', 'HTTPS', 1],
          ['cdn', 'lb', 'dynamic requests', 2],
          ['lb', 'appA', 'healthy targets', 3],
          ['lb', 'appB', '', 3],
          ['appA', 'cache', 'sessions', 4],
          ['appA', 'dbA', 'read / write', 5],
          ['appB', 'dbA', '', 0],
          ['dbA', 'dbB', '~sync replication', 6],
        ],
      },
      flow: [
        'Users reach CloudFront, which serves static assets and applies AWS WAF rules. Shield Standard absorbs common DDoS attacks.',
        'Dynamic requests go to an Application Load Balancer that has a node in every Availability Zone.',
        'The ALB sends each request to a healthy EC2 instance. The Auto Scaling group keeps instances in at least two AZs and replaces unhealthy ones.',
        'The app keeps sessions and hot data in ElastiCache, so any instance can serve any user.',
        'Reads and writes go to the RDS primary through its DNS endpoint.',
        'RDS Multi-AZ copies every write synchronously to a standby in another AZ. If the primary fails, the endpoint flips to the standby in about a minute.',
      ],
    },
    azure: {
      diagram: {
        cols: [
          ['Users', ['user', 'Users', 'user']],
          ['Edge', ['cdn', 'Front Door', 'edge', 'WAF · global edge', 'Front Door'], ['lb', 'Application Gateway', 'network', 'zone-redundant', 'Application Gateway']],
          ['Scale set', ['appA', 'VM Scale Set', 'compute', 'zone 1', 'Virtual Machine Scale Sets'], ['appB', 'VM Scale Set', 'compute', 'zone 2', 'Virtual Machine Scale Sets']],
          ['Data', ['cache', 'Managed Redis', 'cache', 'zone-redundant', 'Azure Managed Redis'], ['dbA', 'PostgreSQL primary', 'data', 'zone 1', 'Azure Database for PostgreSQL'], ['dbB', 'PostgreSQL standby', 'data', 'zone 2', 'Azure Database for PostgreSQL']],
        ],
        edges: [
          ['user', 'cdn', 'HTTPS', 1],
          ['cdn', 'lb', 'dynamic requests', 2],
          ['lb', 'appA', 'healthy backends', 3],
          ['lb', 'appB', '', 3],
          ['appA', 'cache', 'sessions', 4],
          ['appA', 'dbA', 'read / write', 5],
          ['appB', 'dbA', '', 0],
          ['dbA', 'dbB', '~sync replication', 6],
        ],
      },
      flow: [
        'Users reach Front Door, which caches static content and applies its WAF policy at the edge.',
        'Dynamic requests go to a zone-redundant Application Gateway in the region.',
        'Application Gateway sends traffic to healthy VMs in a scale set spread across availability zones, which scales out on load.',
        'Sessions and hot data live in Azure Managed Redis, so any VM can serve any user.',
        'The app reads and writes through the Azure Database for PostgreSQL flexible server endpoint.',
        'Zone-redundant high availability keeps a synchronous standby in another zone and fails over automatically. Azure SQL Database with zone redundancy works the same way.',
      ],
    },
    gcp: {
      diagram: {
        cols: [
          ['Users', ['user', 'Users', 'user']],
          ['Edge', ['cdn', 'Cloud CDN', 'edge', 'Cloud Armor', 'Cloud CDN'], ['lb', 'Application LB', 'network', 'external, global', 'Cloud Load Balancing']],
          ['Instance group', ['appA', 'Regional MIG', 'compute', 'zone a', 'Managed Instance Groups'], ['appB', 'Regional MIG', 'compute', 'zone b', 'Managed Instance Groups']],
          ['Data', ['cache', 'Memorystore', 'cache', 'standard tier (HA)', 'Memorystore'], ['dbA', 'Cloud SQL primary', 'data', 'zone a', 'Cloud SQL'], ['dbB', 'Cloud SQL standby', 'data', 'zone b', 'Cloud SQL']],
        ],
        edges: [
          ['user', 'cdn', 'HTTPS', 1],
          ['cdn', 'lb', 'cache miss', 2],
          ['lb', 'appA', 'healthy backends', 3],
          ['lb', 'appB', '', 3],
          ['appA', 'cache', 'sessions', 4],
          ['appA', 'dbA', 'read / write', 5],
          ['appB', 'dbA', '', 0],
          ['dbA', 'dbB', '~sync replication', 6],
        ],
      },
      flow: [
        'Users hit Google’s edge. Cloud CDN serves cached content and Cloud Armor applies security policies.',
        'Everything else goes to the external Application Load Balancer, one global IP address in front of the region.',
        'The load balancer sends traffic to healthy VMs in a regional managed instance group that spreads them across zones and autoheals.',
        'Sessions and hot data live in Memorystore, so any VM can serve any user.',
        'The app reads and writes through the Cloud SQL primary.',
        'Cloud SQL high availability writes synchronously to a standby in another zone and fails over automatically, keeping the same IP address.',
      ],
    },
  },

  'multi-region-active-active': {
    aws: {
      diagram: {
        cols: [
          ['Users', ['eu', 'Users in Europe', 'user'], ['us', 'Users in America', 'user']],
          ['Global routing', ['gdns', 'Route 53', 'network', 'latency + health checks', 'Route 53']],
          ['Regions', ['r1', 'EKS · eu-west-1', 'container', 'behind an ALB', 'EKS (Elastic Kubernetes Service)'], ['r2', 'EKS · us-east-1', 'container', 'behind an ALB', 'EKS (Elastic Kubernetes Service)']],
          ['Data', ['db1', 'DynamoDB', 'data', 'global table replica', 'DynamoDB'], ['db2', 'DynamoDB', 'data', 'global table replica', 'DynamoDB']],
        ],
        edges: [
          ['eu', 'gdns', 'resolve', 1],
          ['us', 'gdns', '', 0],
          ['gdns', 'r1', 'nearest healthy', 2],
          ['gdns', 'r2', '', 0],
          ['r1', 'db1', 'local read / write', 3],
          ['r2', 'db2', '', 0],
          ['db1', 'db2', '~replicate both ways', 4],
        ],
      },
      flow: [
        'Users resolve the domain through Route 53, which has latency-based records for both regions.',
        'Route 53 returns the closest region whose health check passes. Global Accelerator is an option for fixed anycast IPs and faster failover.',
        'Each region runs the full stack (ALB + EKS) and reads and writes its local DynamoDB replica.',
        'DynamoDB global tables replicate every write to the other region, usually within a second. Aurora DSQL is the option for multi-region SQL.',
      ],
    },
    azure: {
      diagram: {
        cols: [
          ['Users', ['eu', 'Users in Europe', 'user'], ['us', 'Users in America', 'user']],
          ['Global routing', ['gdns', 'Front Door', 'network', 'anycast + health probes', 'Front Door']],
          ['Regions', ['r1', 'AKS · West Europe', 'container', 'full stack', 'AKS (Azure Kubernetes Service)'], ['r2', 'AKS · East US', 'container', 'full stack', 'AKS (Azure Kubernetes Service)']],
          ['Data', ['db1', 'Cosmos DB', 'data', 'West Europe region', 'Azure Cosmos DB'], ['db2', 'Cosmos DB', 'data', 'East US region', 'Azure Cosmos DB']],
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
        'Users connect to the closest Front Door point of presence over anycast.',
        'Front Door forwards each request to the lowest-latency region whose health probe passes, and shifts traffic away within seconds if one fails.',
        'Each region runs the full stack on AKS and talks to its local Cosmos DB region.',
        'With multi-region writes enabled, Cosmos DB accepts writes in both regions, replicates them, and resolves conflicts (last writer wins by default).',
      ],
    },
    gcp: {
      diagram: {
        cols: [
          ['Users', ['eu', 'Users in Europe', 'user'], ['us', 'Users in America', 'user']],
          ['Global routing', ['gdns', 'Global external LB', 'network', 'one anycast IP', 'Cloud Load Balancing']],
          ['Regions', ['r1', 'GKE · europe-west1', 'container', 'full stack', 'GKE (Google Kubernetes Engine)'], ['r2', 'GKE · us-east1', 'container', 'full stack', 'GKE (Google Kubernetes Engine)']],
          ['Data', ['db1', 'Spanner', 'data', 'read-write replica EU', 'Spanner'], ['db2', 'Spanner', 'data', 'read-write replica US', 'Spanner']],
        ],
        edges: [
          ['eu', 'gdns', 'request', 1],
          ['us', 'gdns', '', 0],
          ['gdns', 'r1', 'nearest healthy', 2],
          ['gdns', 'r2', '', 0],
          ['r1', 'db1', 'local read / write', 3],
          ['r2', 'db2', '', 0],
          ['db1', 'db2', '~synchronous (Paxos)', 4],
        ],
      },
      flow: [
        'Users everywhere connect to one anycast IP address of the global external Application Load Balancer.',
        'The load balancer sends each request to the closest region with healthy, available capacity. No DNS changes are needed on failover.',
        'Each region runs the full stack on GKE and uses the nearby replica of a multi-region Spanner instance.',
        'Spanner commits writes synchronously across regions with Paxos, so data is strongly consistent everywhere, at the cost of some write latency.',
      ],
    },
  },

  'hub-and-spoke': {
    aws: {
      diagram: {
        cols: [
          ['On-premises', ['onprem', 'Data center', 'external']],
          ['Connectivity', ['dx', 'Direct Connect', 'network', 'primary', 'Direct Connect'], ['vpn', 'Site-to-Site VPN', 'network', 'backup', 'Site-to-Site VPN']],
          ['Hub', ['tgw', 'Transit Gateway', 'network', 'route tables', 'Transit Gateway'], ['fw', 'Network Firewall', 'security', 'inspection VPC', 'Network Firewall'], ['nat', 'NAT Gateway', 'network', 'egress VPC', 'NAT Gateway']],
          ['Spoke VPCs', ['prod', 'Prod VPC', 'compute', 'workload', 'VPC (Virtual Private Cloud)'], ['dev', 'Dev VPC', 'compute', 'workload', 'VPC (Virtual Private Cloud)'], ['data', 'Data VPC', 'data', 'databases', 'VPC (Virtual Private Cloud)']],
          ['Internet', ['net', 'Internet', 'external']],
        ],
        edges: [
          ['onprem', 'dx', 'BGP', 1],
          ['onprem', 'vpn', '~failover', 0],
          ['dx', 'tgw', '', 1],
          ['vpn', 'tgw', '', 0],
          ['tgw', 'fw', 'inspect', 2],
          ['tgw', 'prod', 'allowed only', 2],
          ['prod', 'tgw', '~to data VPC', 3],
          ['tgw', 'data', '', 3],
          ['dev', 'nat', 'egress', 4],
          ['nat', 'net', 'out', 4],
        ],
      },
      flow: [
        'On-premises networks exchange routes with AWS over Direct Connect (BGP), with a Site-to-Site VPN as backup. Both attach to the Transit Gateway.',
        'Transit Gateway route tables send traffic through an inspection VPC running AWS Network Firewall before it reaches a spoke.',
        'Spoke VPCs have no direct links to each other: prod-to-data traffic goes through Transit Gateway and is inspected too.',
        'Internet-bound traffic from spokes leaves through NAT gateways in a central egress VPC, so there are no internet gateways in spokes.',
      ],
    },
    azure: {
      diagram: {
        cols: [
          ['On-premises', ['onprem', 'Data center', 'external']],
          ['Connectivity', ['er', 'ExpressRoute', 'network', 'primary', 'ExpressRoute'], ['vpn', 'VPN Gateway', 'network', 'backup', 'VPN Gateway']],
          ['Hub VNet', ['fw', 'Azure Firewall', 'security', 'all traffic via UDRs', 'Azure Firewall'], ['bastion', 'Azure Bastion', 'security', 'admin access', 'Azure Bastion']],
          ['Spoke VNets', ['prod', 'Prod VNet', 'compute', 'peered to hub', 'Virtual Network'], ['dev', 'Dev VNet', 'compute', 'peered to hub', 'Virtual Network'], ['data', 'Data VNet', 'data', 'peered to hub', 'Virtual Network']],
          ['Internet', ['net', 'Internet', 'external']],
        ],
        edges: [
          ['onprem', 'er', 'private peering', 1],
          ['onprem', 'vpn', '~failover', 0],
          ['er', 'fw', '', 1],
          ['vpn', 'fw', '', 0],
          ['fw', 'prod', 'allowed only', 2],
          ['prod', 'fw', '~to data VNet', 3],
          ['fw', 'data', '', 3],
          ['dev', 'fw', 'egress', 4],
          ['fw', 'net', 'SNAT', 4],
          ['bastion', 'prod', '~RDP / SSH', 0],
        ],
      },
      flow: [
        'On-premises connects to the hub VNet over ExpressRoute private peering, with a VPN Gateway as backup.',
        'User-defined routes send traffic to Azure Firewall in the hub, which allows only what its policy permits into the peered spoke VNets.',
        'Spokes are not peered with each other: prod-to-data traffic goes through the hub firewall.',
        'Outbound internet traffic is also forced through Azure Firewall. Azure Bastion gives admins RDP/SSH without public IPs. Virtual WAN is the managed alternative to building the hub yourself.',
      ],
    },
    gcp: {
      diagram: {
        cols: [
          ['On-premises', ['onprem', 'Data center', 'external']],
          ['Connectivity', ['ic', 'Cloud Interconnect', 'network', 'primary', 'Cloud Interconnect'], ['vpn', 'HA VPN', 'network', 'backup', 'Cloud VPN']],
          ['Hub', ['ncc', 'NCC hub', 'network', 'Network Connectivity Center', 'Network Connectivity Center'], ['fw', 'Cloud NGFW', 'security', 'firewall policies', 'Cloud NGFW'], ['nat', 'Cloud NAT', 'network', 'egress', 'Cloud NAT']],
          ['Spoke VPCs', ['prod', 'Prod VPC', 'compute', 'VPC spoke', 'VPC'], ['dev', 'Dev VPC', 'compute', 'VPC spoke', 'VPC'], ['data', 'Data VPC', 'data', 'VPC spoke', 'VPC']],
          ['Internet', ['net', 'Internet', 'external']],
        ],
        edges: [
          ['onprem', 'ic', 'BGP', 1],
          ['onprem', 'vpn', '~failover', 0],
          ['ic', 'ncc', '', 1],
          ['vpn', 'ncc', '', 0],
          ['ncc', 'prod', 'routes', 2],
          ['fw', 'prod', '~enforced in VPC', 2],
          ['prod', 'ncc', '~to data VPC', 3],
          ['ncc', 'data', '', 3],
          ['dev', 'nat', 'egress', 4],
          ['nat', 'net', 'out', 4],
        ],
      },
      flow: [
        'On-premises exchanges routes over Cloud Interconnect (BGP through Cloud Router), with HA VPN as backup. Both are hybrid spokes of the NCC hub.',
        'The Network Connectivity Center hub shares routes with the VPC spokes. Cloud NGFW hierarchical and network firewall policies decide what is allowed.',
        'Prod-to-data traffic is routed through the hub. To force it through a third-party firewall instead, use a hub VPC with network appliances.',
        'Spokes reach the internet through Cloud NAT, so VMs need no external IPs. Shared VPC is the simpler alternative when one team owns the network.',
      ],
    },
  },

  'landing-zone': {
    aws: {
      diagram: {
        cols: [
          ['Identity', ['idp', 'IAM Identity Center', 'security', 'SSO + MFA', 'IAM Identity Center']],
          ['Organization', ['org', 'Organizations', 'ops', 'OUs + SCPs', 'Organizations'], ['ct', 'Control Tower', 'ops', 'Account Factory', 'Control Tower']],
          ['Workload accounts', ['prod', 'App A – prod', 'compute', 'account'], ['nonprod', 'App A – dev/test', 'compute', 'account'], ['sandbox', 'Sandboxes', 'user', 'accounts']],
          ['Platform accounts', ['log', 'Log Archive', 'storage', 'CloudTrail org trail', 'CloudTrail'], ['sec', 'Audit (Security)', 'security', 'Security Hub, GuardDuty', 'Security Hub'], ['net', 'Network account', 'network', 'Transit Gateway', 'Transit Gateway']],
        ],
        edges: [
          ['idp', 'org', 'permission sets', 1],
          ['org', 'prod', 'SCP guardrails', 2],
          ['org', 'nonprod', '', 2],
          ['ct', 'sandbox', 'vend + baseline', 2],
          ['prod', 'log', '~audit logs', 3],
          ['prod', 'sec', '~findings', 3],
          ['net', 'prod', 'shared subnets (RAM)', 4],
        ],
      },
      flow: [
        'People sign in once through IAM Identity Center (connected to your IdP) and get permission sets in the accounts they need.',
        'Control Tower’s Account Factory creates each account with a baseline, and service control policies on OUs block risky actions everywhere.',
        'An organization CloudTrail sends every API call to the Log Archive account. GuardDuty and Security Hub findings go to the Audit account.',
        'The network account owns the Transit Gateway and shares subnets or attachments with workload accounts through Resource Access Manager.',
      ],
    },
    azure: {
      diagram: {
        cols: [
          ['Identity', ['idp', 'Microsoft Entra ID', 'security', 'SSO, MFA, PIM']],
          ['Management groups', ['org', 'Management groups', 'ops', 'platform / landing zones', 'Management Groups'], ['pol', 'Azure Policy', 'ops', 'deny + deploy-if-missing', 'Azure Policy']],
          ['Landing zones', ['prod', 'App A – prod', 'compute', 'subscription'], ['nonprod', 'App A – dev/test', 'compute', 'subscription'], ['sandbox', 'Sandboxes', 'user', 'subscriptions']],
          ['Platform subscriptions', ['log', 'Management', 'storage', 'Log Analytics', 'Log Analytics'], ['sec', 'Security', 'security', 'Defender + Sentinel', 'Microsoft Defender for Cloud'], ['net', 'Connectivity', 'network', 'hub / Virtual WAN', 'Virtual WAN']],
        ],
        edges: [
          ['idp', 'org', 'Azure RBAC', 1],
          ['pol', 'prod', 'policy assignments', 2],
          ['pol', 'nonprod', '', 2],
          ['pol', 'sandbox', '', 2],
          ['prod', 'log', '~activity + diagnostics', 3],
          ['prod', 'sec', '~security alerts', 3],
          ['net', 'prod', 'peered spoke', 4],
        ],
      },
      flow: [
        'Everyone signs in with Microsoft Entra ID. Role assignments on management groups give access, and PIM makes admin roles just-in-time.',
        'Azure Policy assigned to management groups is inherited by every subscription: it denies risky settings and deploys diagnostics where missing.',
        'Activity and diagnostic logs flow to a central Log Analytics workspace. Defender for Cloud and Microsoft Sentinel watch all subscriptions.',
        'The connectivity subscription owns the hub (or Virtual WAN), and each landing-zone VNet is peered to it. The Azure Landing Zones accelerator deploys all of this.',
      ],
    },
    gcp: {
      diagram: {
        cols: [
          ['Identity', ['idp', 'Cloud Identity', 'security', 'SSO + 2-step', 'Cloud Identity']],
          ['Organization', ['org', 'Org + folders', 'ops', 'Resource Manager', 'Resource Manager'], ['pol', 'Organization Policy', 'ops', 'constraints']],
          ['Workload projects', ['prod', 'App A – prod', 'compute', 'service project'], ['nonprod', 'App A – dev/test', 'compute', 'service project'], ['sandbox', 'Sandboxes', 'user', 'projects']],
          ['Platform projects', ['log', 'Logging project', 'storage', 'aggregated log sinks', 'Cloud Logging'], ['sec', 'Security Command Center', 'security', 'org-wide', 'Security Command Center'], ['net', 'Shared VPC host', 'network', 'network project', 'VPC']],
        ],
        edges: [
          ['idp', 'org', 'groups → IAM', 1],
          ['pol', 'prod', 'inherited constraints', 2],
          ['pol', 'nonprod', '', 2],
          ['pol', 'sandbox', '', 2],
          ['prod', 'log', '~audit logs', 3],
          ['prod', 'sec', '~findings', 3],
          ['net', 'prod', 'shared subnets', 4],
        ],
      },
      flow: [
        'Users and groups come from Cloud Identity (or Workforce Identity Federation with your IdP). IAM roles are granted to groups on folders.',
        'Organization Policy constraints set on the org or folders, such as allowed regions or no service account keys, apply to every project below.',
        'Aggregated log sinks route audit logs from all projects to a central logging project. Security Command Center finds issues org-wide.',
        'A Shared VPC host project owns the network; workload projects attach as service projects and use its subnets. Fabric FAST or the Cloud Foundation Toolkit sets it up.',
      ],
    },
  },

  'kubernetes-platform': {
    aws: {
      diagram: {
        cols: [
          ['Developers', ['dev', 'App team', 'user'], ['git', 'Git repo', 'ops', 'manifests / Helm']],
          ['Delivery', ['ci', 'CodeBuild', 'ops', 'build, scan, push', 'CodeBuild'], ['reg', 'ECR', 'storage', 'image scanning', 'ECR (Elastic Container Registry)']],
          ['EKS cluster', ['gitops', 'Argo CD', 'ops', 'GitOps controller'], ['ingress', 'ALB', 'edge', 'LB Controller', 'Elastic Load Balancing'], ['pods', 'App pods', 'container', 'Auto Mode / Karpenter', 'EKS (Elastic Kubernetes Service)']],
          ['AWS services', ['secrets', 'Secrets Manager', 'security', 'via Pod Identity', 'Secrets Manager'], ['obs', 'Managed Prometheus', 'ops', '+ Managed Grafana', 'Managed Service for Prometheus'], ['data', 'Aurora', 'data', 'PostgreSQL', 'Aurora']],
        ],
        edges: [
          ['dev', 'git', 'pull request', 1],
          ['git', 'ci', 'build', 2],
          ['ci', 'reg', 'push image', 2],
          ['gitops', 'git', '~watch for changes', 3],
          ['gitops', 'pods', 'sync', 3],
          ['reg', 'pods', 'pull image', 0],
          ['ingress', 'pods', 'user traffic', 4],
          ['pods', 'secrets', 'Pod Identity', 5],
          ['pods', 'obs', '~metrics', 5],
          ['pods', 'data', '', 0],
        ],
      },
      flow: [
        'The team changes code and manifests through pull requests.',
        'CodeBuild (or GitHub Actions) builds the image and pushes it to ECR, which scans it for vulnerabilities.',
        'Argo CD in the EKS cluster sees the new version in Git and syncs the deployment. EKS Auto Mode or Karpenter adds nodes when pods need room.',
        'The AWS Load Balancer Controller creates an ALB from Ingress resources and sends user traffic straight to pod IPs.',
        'Pods get AWS credentials through EKS Pod Identity (no keys) to read Secrets Manager and Aurora. Metrics go to Amazon Managed Prometheus and Grafana.',
      ],
    },
    azure: {
      diagram: {
        cols: [
          ['Developers', ['dev', 'App team', 'user'], ['git', 'Git repo', 'ops', 'manifests / Helm']],
          ['Delivery', ['ci', 'Azure Pipelines', 'ops', 'build, scan, push', 'Azure Pipelines'], ['reg', 'Container Registry', 'storage', 'Defender scanning', 'Azure Container Registry']],
          ['AKS cluster', ['gitops', 'Flux', 'ops', 'GitOps extension'], ['ingress', 'App Gateway for Containers', 'edge', 'Gateway API', 'Application Gateway'], ['pods', 'App pods', 'container', 'AKS Automatic', 'AKS (Azure Kubernetes Service)']],
          ['Azure services', ['secrets', 'Key Vault', 'security', 'via Workload ID', 'Key Vault'], ['obs', 'Azure Monitor', 'ops', 'Prometheus + Grafana', 'Azure Monitor'], ['data', 'PostgreSQL', 'data', 'flexible server', 'Azure Database for PostgreSQL']],
        ],
        edges: [
          ['dev', 'git', 'pull request', 1],
          ['git', 'ci', 'build', 2],
          ['ci', 'reg', 'push image', 2],
          ['gitops', 'git', '~watch for changes', 3],
          ['gitops', 'pods', 'sync', 3],
          ['reg', 'pods', 'pull image', 0],
          ['ingress', 'pods', 'user traffic', 4],
          ['pods', 'secrets', 'Workload ID', 5],
          ['pods', 'obs', '~metrics', 5],
          ['pods', 'data', '', 0],
        ],
      },
      flow: [
        'The team changes code and manifests through pull requests.',
        'Azure Pipelines (or GitHub Actions) builds the image and pushes it to Azure Container Registry, where Defender for Containers scans it.',
        'The Flux GitOps extension in AKS applies the new manifests from Git. AKS Automatic handles node pools, scaling, and upgrades.',
        'Application Gateway for Containers routes user traffic to pods using Gateway API resources.',
        'Pods use Microsoft Entra Workload ID to read Key Vault and the database without secrets. Azure Monitor collects Prometheus metrics for Managed Grafana.',
      ],
    },
    gcp: {
      diagram: {
        cols: [
          ['Developers', ['dev', 'App team', 'user'], ['git', 'Git repo', 'ops', 'manifests / Helm']],
          ['Delivery', ['ci', 'Cloud Build', 'ops', 'build, scan, push', 'Cloud Build'], ['reg', 'Artifact Registry', 'storage', 'vulnerability scanning', 'Artifact Registry']],
          ['GKE cluster', ['gitops', 'Config Sync', 'ops', 'GitOps', 'Config Sync'], ['ingress', 'GKE Gateway', 'edge', 'Cloud Load Balancing', 'Cloud Load Balancing'], ['pods', 'App pods', 'container', 'Autopilot', 'GKE (Google Kubernetes Engine)']],
          ['Google Cloud services', ['secrets', 'Secret Manager', 'security', 'via Workload Identity', 'Secret Manager'], ['obs', 'Managed Prometheus', 'ops', 'Cloud Monitoring', 'Managed Service for Prometheus'], ['data', 'Cloud SQL', 'data', 'PostgreSQL', 'Cloud SQL']],
        ],
        edges: [
          ['dev', 'git', 'pull request', 1],
          ['git', 'ci', 'build', 2],
          ['ci', 'reg', 'push image', 2],
          ['gitops', 'git', '~watch for changes', 3],
          ['gitops', 'pods', 'sync', 3],
          ['reg', 'pods', 'pull image', 0],
          ['ingress', 'pods', 'user traffic', 4],
          ['pods', 'secrets', 'Workload Identity', 5],
          ['pods', 'obs', '~metrics', 5],
          ['pods', 'data', '', 0],
        ],
      },
      flow: [
        'The team changes code and manifests through pull requests.',
        'Cloud Build builds the image and pushes it to Artifact Registry, which scans it. Binary Authorization can block unsigned images.',
        'Config Sync applies the manifests from Git to the cluster. GKE Autopilot provisions and scales nodes; you pay per pod.',
        'GKE Gateway creates a Google Cloud load balancer from Gateway API resources and routes user traffic to pods.',
        'Workload Identity Federation for GKE lets pods call Secret Manager and Cloud SQL as a service account, without keys. Managed Service for Prometheus collects metrics.',
      ],
    },
  },

  'serverless-api': {
    aws: {
      diagram: {
        cols: [
          ['Clients', ['app', 'Mobile / SPA', 'user']],
          ['Identity & edge', ['idp', 'Cognito', 'security', 'user pool · JWT', 'Cognito'], ['api', 'API Gateway', 'edge', 'HTTP API, throttling', 'API Gateway']],
          ['Lambda', ['get', 'GET /items', 'function', 'Lambda function', 'Lambda'], ['post', 'POST /items', 'function', 'Lambda function', 'Lambda']],
          ['Data', ['table', 'DynamoDB', 'data', 'on-demand', 'DynamoDB'], ['events', 'EventBridge', 'queue', 'via DynamoDB Streams', 'EventBridge']],
        ],
        edges: [
          ['app', 'idp', 'sign in', 1],
          ['app', 'api', 'Bearer JWT', 2],
          ['api', 'post', 'invoke', 3],
          ['post', 'table', 'PutItem', 4],
          ['api', 'get', '', 0],
          ['get', 'table', 'Query', 0],
          ['table', 'events', '~item changed', 5],
        ],
      },
      flow: [
        'The app signs the user in with a Cognito user pool and gets a JWT.',
        'It calls the API Gateway HTTP API with the token; the built-in JWT authorizer checks it before any code runs.',
        'API Gateway invokes the Lambda function for the route.',
        'The function writes to DynamoDB in on-demand mode, so you pay per request and never set capacity.',
        'DynamoDB Streams captures the change, and an EventBridge Pipe forwards it as an event for other services to react to.',
      ],
    },
    azure: {
      diagram: {
        cols: [
          ['Clients', ['app', 'Mobile / SPA', 'user']],
          ['Identity & edge', ['idp', 'Entra External ID', 'security', 'customer sign-in · JWT'], ['api', 'API Management', 'edge', 'Consumption tier', 'API Management']],
          ['Functions', ['get', 'GET /items', 'function', 'Azure Function', 'Azure Functions'], ['post', 'POST /items', 'function', 'Azure Function', 'Azure Functions']],
          ['Data', ['table', 'Cosmos DB', 'data', 'serverless', 'Azure Cosmos DB'], ['events', 'Event Grid', 'queue', 'via change feed', 'Event Grid']],
        ],
        edges: [
          ['app', 'idp', 'sign in', 1],
          ['app', 'api', 'Bearer JWT', 2],
          ['api', 'post', 'invoke', 3],
          ['post', 'table', 'upsert item', 4],
          ['api', 'get', '', 0],
          ['get', 'table', 'query', 0],
          ['table', 'events', '~item changed', 5],
        ],
      },
      flow: [
        'The app signs the user in with Microsoft Entra External ID and gets a JWT.',
        'It calls API Management (Consumption tier), whose validate-jwt policy checks the token and applies rate limits.',
        'API Management forwards the call to the Azure Function for the route (Flex Consumption plan).',
        'The function writes to Cosmos DB in serverless mode, billed per request unit.',
        'A function triggered by the Cosmos DB change feed publishes the change to Event Grid for other services.',
      ],
    },
    gcp: {
      diagram: {
        cols: [
          ['Clients', ['app', 'Mobile / SPA', 'user']],
          ['Identity & edge', ['idp', 'Identity Platform', 'security', 'Firebase Auth · JWT', 'Identity Platform'], ['api', 'API Gateway', 'edge', 'OpenAPI, quotas', 'API Gateway']],
          ['Functions', ['get', 'GET /items', 'function', 'Cloud Run function', 'Cloud Run functions'], ['post', 'POST /items', 'function', 'Cloud Run function', 'Cloud Run functions']],
          ['Data', ['table', 'Firestore', 'data', 'serverless', 'Firestore'], ['events', 'Eventarc', 'queue', 'Firestore triggers', 'Eventarc']],
        ],
        edges: [
          ['app', 'idp', 'sign in', 1],
          ['app', 'api', 'Bearer JWT', 2],
          ['api', 'post', 'invoke', 3],
          ['post', 'table', 'set document', 4],
          ['api', 'get', '', 0],
          ['get', 'table', 'query', 0],
          ['table', 'events', '~document changed', 5],
        ],
      },
      flow: [
        'The app signs the user in with Identity Platform (Firebase Authentication) and gets a JWT.',
        'It calls API Gateway, which validates the token as configured in the OpenAPI spec and applies quotas.',
        'API Gateway invokes the Cloud Run function for the route.',
        'The function writes a document to Firestore, which scales to zero and bills per operation.',
        'Eventarc delivers Firestore change events to other functions or services.',
      ],
    },
  },

  'hybrid-connectivity': {
    aws: {
      diagram: {
        cols: [
          ['On-premises', ['users', 'Office users', 'user'], ['dc', 'Data center apps', 'external'], ['dns1', 'On-prem DNS', 'network']],
          ['Edge routers', ['router', 'Customer router', 'network', 'BGP']],
          ['Connections', ['dx', 'Direct Connect', 'network', 'primary', 'Direct Connect'], ['vpn', 'Site-to-Site VPN', 'network', 'backup', 'Site-to-Site VPN']],
          ['AWS', ['gw', 'Transit Gateway', 'network', 'via DX gateway', 'Transit Gateway'], ['dns2', 'Route 53 Resolver', 'network', 'inbound / outbound', 'Route 53'], ['app', 'VPC workloads', 'compute', 'private subnets', 'EC2']],
        ],
        edges: [
          ['users', 'router', '', 0],
          ['router', 'dx', 'BGP routes', 1],
          ['router', 'vpn', '~failover', 1],
          ['dx', 'gw', '', 1],
          ['vpn', 'gw', '', 0],
          ['dns1', 'dns2', 'forward AWS names', 2],
          ['gw', 'app', 'private IPs', 3],
          ['app', 'dc', 'call on-prem API', 4],
        ],
      },
      flow: [
        'The customer router advertises on-premises routes over Direct Connect (through a Direct Connect gateway to the Transit Gateway). A Site-to-Site VPN with BGP takes over if the link fails.',
        'On-prem DNS forwards AWS zones to Route 53 Resolver inbound endpoints; outbound endpoints and rules forward on-prem names the other way.',
        'Office users reach workloads in VPCs on private IP addresses through the Transit Gateway.',
        'Cloud workloads call on-premises APIs over the same private path.',
      ],
    },
    azure: {
      diagram: {
        cols: [
          ['On-premises', ['users', 'Office users', 'user'], ['dc', 'Data center apps', 'external'], ['dns1', 'On-prem DNS', 'network']],
          ['Edge routers', ['router', 'Customer router', 'network', 'BGP']],
          ['Connections', ['dx', 'ExpressRoute', 'network', 'primary', 'ExpressRoute'], ['vpn', 'VPN Gateway', 'network', 'backup', 'VPN Gateway']],
          ['Azure', ['gw', 'Virtual WAN hub', 'network', 'ER + VPN gateways', 'Virtual WAN'], ['dns2', 'DNS Private Resolver', 'network', 'inbound / outbound', 'Azure DNS'], ['app', 'Spoke VNets', 'compute', 'workloads', 'Virtual Machines']],
        ],
        edges: [
          ['users', 'router', '', 0],
          ['router', 'dx', 'BGP routes', 1],
          ['router', 'vpn', '~failover', 1],
          ['dx', 'gw', '', 1],
          ['vpn', 'gw', '', 0],
          ['dns1', 'dns2', 'forward Azure names', 2],
          ['gw', 'app', 'private IPs', 3],
          ['app', 'dc', 'call on-prem API', 4],
        ],
      },
      flow: [
        'The customer router exchanges BGP routes with Microsoft over ExpressRoute private peering into a Virtual WAN hub. A site-to-site VPN is the backup path.',
        'On-prem DNS forwards Azure private zones to the DNS Private Resolver inbound endpoint; a forwarding ruleset sends on-prem names back.',
        'Users reach workloads in connected spoke VNets on private IPs.',
        'Azure workloads call on-premises APIs over the same path. Azure Arc lets you manage the on-prem servers from Azure.',
      ],
    },
    gcp: {
      diagram: {
        cols: [
          ['On-premises', ['users', 'Office users', 'user'], ['dc', 'Data center apps', 'external'], ['dns1', 'On-prem DNS', 'network']],
          ['Edge routers', ['router', 'Customer router', 'network', 'BGP']],
          ['Connections', ['dx', 'Cloud Interconnect', 'network', 'primary', 'Cloud Interconnect'], ['vpn', 'HA VPN', 'network', 'backup', 'Cloud VPN']],
          ['Google Cloud', ['gw', 'Cloud Router', 'network', 'dynamic routes', 'Cloud Router'], ['dns2', 'Cloud DNS', 'network', 'inbound / forwarding', 'Cloud DNS'], ['app', 'VPC workloads', 'compute', 'Compute Engine', 'Compute Engine']],
        ],
        edges: [
          ['users', 'router', '', 0],
          ['router', 'dx', 'BGP routes', 1],
          ['router', 'vpn', '~failover', 1],
          ['dx', 'gw', '', 1],
          ['vpn', 'gw', '', 0],
          ['dns1', 'dns2', 'forward GCP names', 2],
          ['gw', 'app', 'private IPs', 3],
          ['app', 'dc', 'call on-prem API', 4],
        ],
      },
      flow: [
        'The customer router peers with Cloud Router over Dedicated or Partner Interconnect VLAN attachments. HA VPN (99.99% SLA) is the backup.',
        'On-prem DNS forwards Google Cloud zones to a Cloud DNS inbound server policy; forwarding zones send on-prem names back.',
        'Cloud Router learns and advertises routes dynamically, so users reach VPC workloads on private IPs.',
        'Workloads call on-premises APIs over the same private path.',
      ],
    },
  },
};
