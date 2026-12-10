import type { ArchitectureCategory } from './types';

export const resilience: ArchitectureCategory = {
  slug: 'resilience',
  label: 'Resilience & integration',
  intro:
    'Patterns that keep distributed systems working when parts fail, and that connect services, clients, and legacy systems cleanly. Most of them combine with the architectures in the other sections.',
  items: [
    {
      slug: 'api-gateway',
      name: 'API Gateway',
      tagline: 'One front door for all your APIs: routing, security, and limits in one place.',
      overview:
        'Clients call a single gateway instead of many services directly. The gateway handles the cross-cutting work once (authentication, rate limiting, TLS, request validation, logging) and routes each request to the right back end. Back-end services stay simpler and can move or change without clients noticing.',
      diagram: {
        cols: [
          ['Clients', ['web', 'Web app', 'user'], ['mobile', 'Mobile app', 'user'], ['partner', 'Partners', 'external']],
          ['Gateway', ['gw', 'API gateway', 'edge', 'auth · limits · routing'], ['idp', 'Identity provider', 'security']],
          ['Back ends', ['users', 'Users service', 'container'], ['orders', 'Orders service', 'container'], ['legacy', 'Legacy system', 'external']],
        ],
        edges: [
          ['mobile', 'gw', 'GET /orders + token', 1],
          ['web', 'gw', '', 0],
          ['partner', 'gw', 'API key', 0],
          ['gw', 'idp', 'validate token', 2],
          ['gw', 'orders', '/orders/* → orders', 3],
          ['gw', 'users', '/users/*', 0],
          ['gw', 'legacy', '/v1/* → legacy', 0],
          ['orders', 'gw', 'response', 4],
        ],
      },
      flow: [
        'Every client calls the same gateway address.',
        'The gateway validates the token (or API key) and checks rate limits before any back end is touched.',
        'It routes by path, version, or header to the right service, which may be modern or legacy.',
        'The response passes back through the gateway, which can cache it, add headers, and log it.',
      ],
      components: [
        ['API gateway', 'Routing, auth, throttling, transforms', 'API Gateway', 'API Management', 'Apigee / API Gateway'],
        ['Identity provider', 'Issues and validates tokens', 'Cognito / IAM Identity Center', 'Microsoft Entra ID', 'Identity Platform'],
        ['Edge protection', 'WAF and DDoS protection in front', 'AWS WAF + Shield', 'Front Door + WAF', 'Cloud Armor'],
        ['Kubernetes alternative', 'Gateway inside the cluster', 'Gateway API controllers / Kong / Envoy Gateway', 'Application Gateway for Containers', 'GKE Gateway'],
      ],
      useWhen: [
        'Several services or versions sit behind one public API.',
        'External partners need keys, quotas, and documentation.',
        'You want consistent security without coding it in every service.',
      ],
      avoidWhen: [
        'A single back end with simple needs: a load balancer is enough.',
      ],
      pros: [
        'Security and limits enforced in one place.',
        'Back ends can change without breaking clients.',
        'Central logging, metrics, and API documentation.',
      ],
      cons: [
        'An extra hop that adds a little latency.',
        'Must be highly available; it fronts everything.',
        'Can grow into a bottleneck if it holds business logic.',
      ],
      related: ['backend-for-frontend', 'microservices', 'strangler-fig'],
    },
    {
      slug: 'backend-for-frontend',
      name: 'Backend for Frontend (BFF)',
      tagline: 'A dedicated back end per client type, shaped for exactly what that UI needs.',
      overview:
        'Web, mobile, and other clients need different data shapes, payload sizes, and auth flows. Instead of one general API that suits none of them well, each client gets its own thin back end, usually owned by the same team as the UI. The BFF calls the downstream services, combines their results, and returns exactly what the screen needs in one call.',
      diagram: {
        cols: [
          ['Clients', ['web', 'Web app', 'user'], ['mobile', 'Mobile app', 'user']],
          ['BFFs', ['webbff', 'Web BFF', 'function'], ['mobbff', 'Mobile BFF', 'function', 'small payloads']],
          ['Services', ['profile', 'Profile', 'container'], ['orders', 'Orders', 'container'], ['recs', 'Recommendations', 'ai']],
        ],
        edges: [
          ['mobile', 'mobbff', 'GET /home', 1],
          ['mobbff', 'profile', 'name', 2],
          ['mobbff', 'orders', 'last 3 orders', 2],
          ['mobbff', 'recs', 'top 5', 2],
          ['mobbff', 'mobile', 'one compact response', 3],
          ['web', 'webbff', 'GET /dashboard', 0],
          ['webbff', 'orders', '', 0],
        ],
      },
      flow: [
        'The mobile app makes one call for its home screen to its own BFF.',
        'The BFF calls Profile, Orders, and Recommendations in parallel and keeps only the fields the screen shows.',
        'It returns a single, compact response tailored to the mobile screen. The web BFF does the same, differently, for the web app.',
      ],
      components: [
        ['BFF runtime', 'Thin aggregation layer per client', 'Lambda / ECS / AppSync', 'Functions / Container Apps', 'Cloud Run'],
        ['GraphQL option', 'Clients ask for exactly what they need', 'AppSync', 'API Management (GraphQL)', 'Apigee / Cloud Run + GraphQL'],
        ['Downstream APIs', 'Shared business services', 'EKS / ECS services', 'AKS / Container Apps services', 'GKE / Cloud Run services'],
      ],
      useWhen: [
        'Clients have clearly different needs (mobile vs. web vs. TV).',
        'Front-end teams want to change their API without waiting on others.',
      ],
      avoidWhen: [
        'A single client, or clients with nearly identical needs.',
      ],
      pros: [
        'Fewer round trips and smaller payloads for each client.',
        'Front-end teams own their own API.',
        'Client-specific concerns stay out of core services.',
      ],
      cons: [
        'Some duplicated logic across BFFs.',
        'More services to deploy and monitor.',
      ],
      related: ['api-gateway', 'micro-frontends', 'microservices'],
    },
    {
      slug: 'circuit-breaker',
      name: 'Circuit Breaker',
      tagline: 'Stop calling a failing service for a while, instead of waiting on it again and again.',
      overview:
        'When a dependency is down or very slow, every call waits for a timeout, threads pile up, and the failure spreads to the caller. A circuit breaker watches the error rate. When it is too high, the breaker "opens" and calls fail immediately (or use a fallback) for a cooling-off period. Then it lets a few test calls through, and closes again once they succeed.',
      diagram: {
        cols: [
          ['Caller', ['svc', 'Checkout service', 'container']],
          ['Breaker', ['cb', 'Circuit breaker', 'security', 'closed / open / half-open']],
          ['Dependency', ['dep', 'Recommendations API', 'container', 'failing'], ['fallback', 'Fallback', 'cache', 'cached / default']],
        ],
        edges: [
          ['svc', 'cb', 'call', 1],
          ['cb', 'dep', 'closed: pass through', 1],
          ['dep', 'cb', '~errors, timeouts', 2],
          ['cb', 'fallback', 'open: fail fast', 3],
          ['cb', 'dep', '~half-open: test call', 4],
        ],
      },
      flow: [
        'Normally the breaker is closed and calls pass straight through.',
        'It counts failures and timeouts; when they cross a threshold (say 50% of the last 20 calls), it opens.',
        'While open, calls fail immediately and the caller uses a fallback, such as cached or default recommendations. The failing service gets time to recover.',
        'After a wait, the breaker goes half-open and lets a few test calls through. If they succeed it closes; if not, it opens again.',
      ],
      components: [
        ['In-code library', 'Breaker inside the service', 'Resilience4j / Polly / opossum', 'Polly (.NET) / Resilience4j', 'Resilience4j / Go gobreaker'],
        ['Service mesh', 'Outlier detection without code changes', 'Istio / Envoy on EKS', 'Istio add-on for AKS', 'Cloud Service Mesh'],
        ['Gateway-level', 'Breakers on API routes', 'App Mesh (legacy) / Envoy', 'API Management (circuit breaker on backends)', 'Apigee / Envoy'],
        ['Monitoring', 'Alert when breakers open', 'CloudWatch alarms', 'Azure Monitor alerts', 'Cloud Monitoring alerts'],
      ],
      useWhen: [
        'Calls to remote services that can fail or slow down.',
        'A sensible fallback exists, or failing fast is better than waiting.',
      ],
      avoidWhen: [
        'Calls to local, in-process code.',
        'Every call must succeed and no degraded mode is acceptable.',
      ],
      pros: [
        'Stops failures cascading through the system.',
        'Gives struggling services room to recover.',
        'Users get a fast, degraded answer instead of a hang.',
      ],
      cons: [
        'Thresholds need tuning; too sensitive causes false trips.',
        'Fallback behavior must be designed and tested.',
      ],
      related: ['retry-backoff', 'bulkhead', 'service-mesh'],
    },
    {
      slug: 'retry-backoff',
      name: 'Retry with Backoff & Jitter',
      tagline: 'Retry temporary failures, waiting longer each time, with randomness to avoid stampedes.',
      overview:
        'Many failures are temporary: a brief network blip, throttling, a failover. Retrying fixes them. But retrying immediately and in lockstep makes overload worse. Exponential backoff waits longer after each attempt (1s, 2s, 4s…), jitter adds randomness so clients do not retry at the same moment, and a cap on attempts makes the caller give up eventually.',
      diagram: {
        cols: [
          ['Client', ['client', 'Client', 'container', 'retry policy']],
          ['Attempts', ['a1', 'Attempt 1', 'compute', 'fails (503)'], ['a2', 'Attempt 2', 'compute', 'after ~1 s · throttled'], ['a3', 'Attempt 3', 'compute', 'after ~2–4 s · succeeds']],
          ['Service', ['svc', 'Service', 'container', 'recovering']],
        ],
        edges: [
          ['client', 'a1', '', 1],
          ['a1', 'svc', 'request', 1],
          ['a2', 'svc', 'retry + same idempotency key', 2],
          ['a3', 'svc', 'retry', 3],
          ['svc', 'client', 'success', 4],
        ],
      },
      flow: [
        'The first request fails with a retryable error (timeout, 503, 429).',
        'The client waits about a second plus a random amount, then retries with the same idempotency key so the action cannot happen twice.',
        'Each further retry waits roughly twice as long, again with jitter.',
        'The call succeeds, or the client stops after the maximum attempts and reports the error. Non-retryable errors (400, 403) are never retried.',
      ],
      components: [
        ['SDK retry settings', 'Built into cloud SDKs, tune them', 'AWS SDK retry modes (standard / adaptive)', 'Azure SDK retry policies', 'Google Cloud client library retries'],
        ['Libraries', 'For your own calls', 'Resilience4j / Polly / tenacity', 'Polly', 'tenacity / Resilience4j'],
        ['Queue redelivery', 'Retries for async work + DLQ', 'SQS redrive policy', 'Service Bus max delivery count', 'Pub/Sub retry + dead-letter topic'],
        ['Workflow retries', 'Declarative retries per step', 'Step Functions Retry', 'Logic Apps / Durable Functions', 'Workflows retry policy'],
      ],
      useWhen: [
        'Any call over the network to a service that can briefly fail or throttle.',
      ],
      avoidWhen: [
        'The operation is not idempotent and you cannot add an idempotency key.',
        'Errors that will not fix themselves, such as bad input or missing permissions.',
      ],
      pros: [
        'Hides most transient failures from users.',
        'Backoff and jitter protect recovering services.',
        'Simple to add, often just configuration.',
      ],
      cons: [
        'Retries at every layer multiply load (retry storms).',
        'Adds latency before a final failure is reported.',
        'Unsafe without idempotency.',
      ],
      related: ['circuit-breaker', 'bulkhead', 'saga'],
    },
    {
      slug: 'bulkhead',
      name: 'Bulkhead',
      tagline: 'Isolate resources so one overloaded part cannot sink the whole system.',
      overview:
        'Named after the watertight compartments in a ship. Give each dependency, customer tier, or workload its own pool of resources (threads, connections, instances, queues). If one pool fills up because a dependency is slow, the others keep working. At infrastructure level, separate node pools, queues, or even accounts act as bulkheads.',
      diagram: {
        cols: [
          ['Traffic', ['req', 'Incoming requests', 'user']],
          ['Service', ['svc', 'API service', 'container']],
          ['Isolated pools', ['poolA', 'Pool: payments', 'compute', '20 connections'], ['poolB', 'Pool: search', 'compute', '10 connections'], ['poolC', 'Pool: reports', 'compute', '5 connections']],
          ['Dependencies', ['pay', 'Payments API', 'external'], ['search', 'Search', 'data', 'slow!'], ['reports', 'Reporting DB', 'data']],
        ],
        edges: [
          ['req', 'svc', 'mixed requests', 1],
          ['svc', 'poolA', '', 2],
          ['svc', 'poolB', '', 2],
          ['svc', 'poolC', '', 2],
          ['poolA', 'pay', 'unaffected ✓', 3],
          ['poolB', 'search', 'pool full → reject', 3],
          ['poolC', 'reports', '', 0],
        ],
      },
      flow: [
        'The service receives a mix of requests that need different dependencies.',
        'Calls to each dependency use their own limited pool of connections or threads.',
        'When Search becomes slow, only its pool fills up; extra search calls are rejected quickly. Payments and reports keep their own capacity and carry on normally.',
      ],
      components: [
        ['In-code pools', 'Per-dependency thread / connection limits', 'Resilience4j Bulkhead / Polly', 'Polly Bulkhead', 'Resilience4j / semaphores'],
        ['Compute isolation', 'Separate node pools or services', 'EKS node groups / separate ECS services', 'AKS node pools', 'GKE node pools'],
        ['Queue isolation', 'Separate queues per workload or tenant', 'SQS queues per type', 'Service Bus queues / partitions', 'Pub/Sub subscriptions'],
        ['Account isolation', 'Hard limits between workloads', 'Separate AWS accounts', 'Separate subscriptions', 'Separate projects'],
      ],
      useWhen: [
        'One service calls several dependencies with different reliability.',
        'Multi-tenant systems where one noisy customer must not hurt others.',
        'Critical and non-critical work share infrastructure.',
      ],
      avoidWhen: [
        'Very small systems where splitting capacity wastes it.',
      ],
      pros: [
        'Contains failures to one area.',
        'Protects critical paths from non-critical load.',
        'Makes capacity limits explicit.',
      ],
      cons: [
        'Partitioned capacity can sit unused.',
        'Pool sizes need tuning and monitoring.',
      ],
      related: ['circuit-breaker', 'retry-backoff', 'ha-web-app'],
    },
    {
      slug: 'saga',
      name: 'Saga',
      tagline: 'A business transaction across services, undone step by step if something fails.',
      overview:
        'In microservices each service has its own database, so one ACID transaction cannot cover an order, a payment, and a shipment. A saga breaks the work into local transactions, one per service. If a later step fails, the saga runs compensating actions (refund the payment, release the stock) to undo the earlier ones. It can be coordinated by a central orchestrator or by services reacting to each other\'s events.',
      diagram: {
        cols: [
          ['Start', ['client', 'Place order', 'user']],
          ['Orchestrator', ['orch', 'Order saga', 'ops', 'tracks each step']],
          ['Steps', ['stock', 'Inventory: reserve', 'container'], ['pay', 'Payments: charge', 'container'], ['ship', 'Shipping: book', 'container', 'fails!']],
        ],
        edges: [
          ['client', 'orch', 'start saga', 1],
          ['orch', 'stock', 'reserve ✓', 2],
          ['orch', 'pay', 'charge ✓', 3],
          ['orch', 'ship', 'book ✗', 4],
          ['orch', 'pay', '~compensate: refund', 5],
          ['orch', 'stock', '~compensate: release', 5],
        ],
      },
      flow: [
        'Placing an order starts a saga; the orchestrator records its state.',
        'Inventory reserves the items in its own database.',
        'Payments charges the card in its own database.',
        'Shipping fails, for example because no courier is available.',
        'The orchestrator runs compensating actions in reverse order: refund the payment, then release the stock. The order ends as "cancelled", and everything is consistent again.',
      ],
      components: [
        ['Orchestrator', 'Runs steps and compensations, keeps state', 'Step Functions', 'Durable Functions / Logic Apps', 'Workflows'],
        ['Choreography messaging', 'Services react to each other\'s events', 'EventBridge / SNS + SQS', 'Service Bus / Event Grid', 'Pub/Sub / Eventarc'],
        ['Workflow engines', 'Code-first durable workflows', 'Temporal on EKS', 'Temporal on AKS', 'Temporal on GKE'],
        ['Reliable events', 'Publish events with local commits', 'Transactional outbox + DynamoDB Streams', 'Outbox + Cosmos DB change feed', 'Outbox + Datastream'],
      ],
      useWhen: [
        'A business process spans several services, each with its own database.',
        'Every step has a meaningful undo (refund, cancel, release).',
      ],
      avoidWhen: [
        'Everything fits in one service and database: use a normal transaction.',
        'Steps cannot be undone and intermediate states are unacceptable.',
      ],
      pros: [
        'Consistency across services without distributed locks.',
        'Each service keeps its own database.',
        'Failures are handled explicitly and visibly.',
      ],
      cons: [
        'Intermediate states are visible (an order "pending" for a moment).',
        'Compensations must be designed, idempotent, and tested.',
        'Harder to reason about than a single transaction.',
      ],
      related: ['microservices', 'event-driven', 'retry-backoff'],
    },
    {
      slug: 'strangler-fig',
      name: 'Strangler Fig Migration',
      tagline: 'Replace a legacy system gradually, one route at a time, behind a facade.',
      overview:
        'Rewriting a legacy system all at once is risky and slow. Instead, put a routing facade in front of it. Build new features and replacements as new services, and switch routes over to them one by one. Over time the new system grows around the old one, like a strangler fig around a tree, until the legacy system handles nothing and can be switched off.',
      diagram: {
        cols: [
          ['Users', ['user', 'Users', 'user']],
          ['Facade', ['facade', 'Routing facade', 'edge', 'gateway / proxy']],
          ['Systems', ['legacy', 'Legacy monolith', 'external', 'shrinking'], ['new1', 'New: Catalog', 'container', 'migrated'], ['new2', 'New: Checkout', 'container', 'in progress']],
          ['Data', ['olddb', 'Legacy database', 'data'], ['newdb', 'New databases', 'data']],
        ],
        edges: [
          ['user', 'facade', 'all traffic', 1],
          ['facade', 'new1', '/catalog → new', 2],
          ['facade', 'new2', '~10% of /checkout', 3],
          ['facade', 'legacy', 'everything else', 0],
          ['legacy', 'olddb', '', 0],
          ['new1', 'newdb', '', 0],
          ['olddb', 'newdb', '~sync during migration', 4],
        ],
      },
      flow: [
        'All traffic goes through a facade (an API gateway or reverse proxy); users never call the legacy system directly.',
        'Routes that have been rebuilt, like /catalog, are sent to the new service.',
        'A route in progress, like /checkout, gets a small share of traffic first, then more as confidence grows.',
        'Data is synchronized between old and new stores until each piece fully moves over. Eventually the legacy system is retired.',
      ],
      components: [
        ['Routing facade', 'Path- or percentage-based routing', 'API Gateway / ALB rules / CloudFront', 'API Management / Front Door / App Gateway', 'Apigee / Cloud Load Balancing'],
        ['New services', 'The replacements', 'ECS / EKS / Lambda', 'Container Apps / AKS / Functions', 'Cloud Run / GKE'],
        ['Data sync', 'Keep old and new data aligned', 'DMS (CDC)', 'Database Migration Service / Data Factory', 'Datastream / Database Migration Service'],
        ['Feature flags', 'Gradual, reversible switches', 'AppConfig feature flags', 'App Configuration feature flags', 'Firebase Remote Config / LaunchDarkly'],
      ],
      useWhen: [
        'Modernizing a large legacy application that must keep running.',
        'You want value delivered continuously, not after a multi-year rewrite.',
      ],
      avoidWhen: [
        'The system is small enough to replace in one go.',
        'Requests cannot be intercepted or routed (some batch or embedded systems).',
      ],
      pros: [
        'Low risk: each step is small and reversible.',
        'New value ships throughout the migration.',
        'The legacy system keeps working until it is no longer needed.',
      ],
      cons: [
        'Running two systems side by side for a long time costs more.',
        'Data synchronization can be the hardest part.',
        'The facade must be kept fast and reliable.',
      ],
      related: ['api-gateway', 'modular-monolith', 'hybrid-connectivity'],
    },
    {
      slug: 'service-mesh',
      name: 'Sidecar & Service Mesh',
      tagline: 'A proxy beside every service handles security, retries, and telemetry.',
      overview:
        'Instead of every team coding mutual TLS, retries, timeouts, and metrics into each service, a small proxy runs next to every service (a sidecar, or a per-node proxy in newer "ambient" modes) and handles network traffic for it. A central control plane configures all proxies. You get encrypted, authenticated service-to-service traffic and consistent observability without changing application code.',
      diagram: {
        cols: [
          ['Control plane', ['cp', 'Mesh control plane', 'ops', 'policies, certificates']],
          ['Service A pod', ['a', 'Orders app', 'container'], ['pa', 'Proxy', 'network', 'sidecar']],
          ['Service B pod', ['pb', 'Proxy', 'network', 'sidecar'], ['b', 'Payments app', 'container']],
          ['Telemetry', ['obs', 'Metrics & traces', 'ops']],
        ],
        edges: [
          ['cp', 'pa', '~config + certs', 1],
          ['cp', 'pb', '~config + certs', 1],
          ['a', 'pa', 'plain HTTP (local)', 2],
          ['pa', 'pb', 'mTLS, retries', 3],
          ['pb', 'b', 'plain HTTP (local)', 4],
          ['pa', 'obs', '~metrics, spans', 5],
          ['pb', 'obs', '~', 0],
        ],
      },
      flow: [
        'The control plane pushes routing rules, security policies, and short-lived certificates to every proxy.',
        'The Orders app makes a normal, plain HTTP call; its proxy intercepts it.',
        'The proxy opens a mutual TLS connection to the Payments proxy, applying timeouts, retries, and authorization policy.',
        'The Payments proxy verifies the caller\'s identity and hands the request to its app locally.',
        'Both proxies report metrics and trace spans, so every call is visible.',
      ],
      components: [
        ['Managed mesh', 'Control plane run for you', 'Istio on EKS (App Mesh is retiring)', 'Istio-based service mesh add-on for AKS', 'Cloud Service Mesh'],
        ['Open-source meshes', 'Self-managed options', 'Istio / Linkerd / Cilium', 'Istio / Linkerd', 'Istio / Linkerd'],
        ['Service-to-service alternative', 'App networking without sidecars', 'VPC Lattice', 'Container Apps built-in mTLS', 'Cloud Run service identity + IAM'],
        ['Observability', 'Golden metrics and traces', 'Managed Prometheus + X-Ray', 'Azure Monitor + App Insights', 'Cloud Monitoring + Cloud Trace'],
      ],
      useWhen: [
        'Many services across teams and languages on Kubernetes.',
        'Zero-trust requirements: every service call encrypted and authenticated.',
        'You need traffic shifting (canaries) and uniform telemetry.',
      ],
      avoidWhen: [
        'A handful of services: libraries or the platform\'s built-in features are enough.',
        'No capacity to operate and upgrade the mesh.',
      ],
      pros: [
        'mTLS, retries, and timeouts without code changes.',
        'Consistent metrics and tracing for every service.',
        'Fine-grained traffic control for canary releases.',
      ],
      cons: [
        'Extra latency and resource use per proxy.',
        'Significant operational complexity.',
        'Debugging gets harder when the network has its own logic.',
      ],
      related: ['kubernetes-platform', 'circuit-breaker', 'microservices'],
    },
  ],
};
