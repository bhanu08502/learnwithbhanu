import type { ArchitectureCategory } from './types';

export const appStyles: ArchitectureCategory = {
  slug: 'app-styles',
  label: 'Application styles',
  intro:
    'How you split an application into parts and how those parts talk. These choices shape how fast teams can ship, how the system scales, and what breaks when something fails.',
  items: [
    {
      slug: 'modular-monolith',
      name: 'Modular Monolith',
      tagline: 'One deployable application, divided inside into well-separated modules.',
      overview:
        'Everything ships as a single application and usually uses one database, but the code is organized into modules with clear boundaries (orders, billing, catalog) that only talk through defined interfaces. You get the simplicity of one deployment with much of the structure of microservices, and a clean path to split modules out later if you ever need to.',
      diagram: {
        cols: [
          ['Clients', ['web', 'Web / mobile', 'user']],
          ['Edge', ['lb', 'Load balancer', 'edge']],
          ['Application (one deploy)', ['orders', 'Orders module', 'compute'], ['billing', 'Billing module', 'compute'], ['catalog', 'Catalog module', 'compute']],
          ['Data', ['db', 'Database', 'data', 'one schema per module']],
        ],
        edges: [
          ['web', 'lb', 'HTTPS', 1],
          ['lb', 'orders', 'POST /orders', 2],
          ['orders', 'catalog', 'in-process call', 3],
          ['orders', 'billing', 'in-process call', 4],
          ['billing', 'db', 'one transaction', 5],
          ['catalog', 'db', '', 0],
          ['orders', 'db', '', 0],
        ],
      },
      flow: [
        'A user places an order from the web or mobile app.',
        'The load balancer sends the request to any copy of the application; every copy contains every module.',
        'The Orders module checks stock by calling the Catalog module\'s public interface, as a normal function call.',
        'It asks the Billing module to charge the customer, again in-process: no network hop, no serialization.',
        'All changes are saved in one database transaction, so the order and the payment succeed or fail together.',
      ],
      components: [
        ['Load balancer', 'Spreads traffic over identical copies of the app', 'Application Load Balancer', 'Application Gateway', 'Cloud Load Balancing'],
        ['Application', 'The single deployable unit containing all modules', 'ECS / Elastic Beanstalk / EC2', 'App Service / Container Apps', 'Cloud Run / Compute Engine'],
        ['Database', 'One relational database, with a separate schema per module', 'RDS / Aurora', 'Azure SQL / Azure Database for PostgreSQL', 'Cloud SQL / AlloyDB'],
        ['Module boundaries', 'Enforced in code: packages, internal APIs, architecture tests', '', '', ''],
      ],
      useWhen: [
        'You are starting a new product and the domain is still changing.',
        'One team, or a few teams, own the whole application.',
        'You want simple deployments, debugging, and transactions.',
      ],
      avoidWhen: [
        'Many teams need to release independently every day.',
        'Parts of the system need very different scaling or technology.',
      ],
      pros: [
        'Simple to build, test, deploy, and debug.',
        'Fast in-process calls and real database transactions.',
        'Clear module boundaries make a later split much easier.',
      ],
      cons: [
        'The whole app is redeployed for any change.',
        'Scales as one unit, even if only one module is busy.',
        'Boundaries erode without discipline or automated checks.',
      ],
      related: ['three-tier', 'microservices', 'strangler-fig'],
    },
    {
      slug: 'three-tier',
      name: 'Three-Tier Architecture',
      tagline: 'Presentation, application logic, and data, each in its own layer.',
      overview:
        'The classic layout for business applications. The presentation tier (web front end) talks only to the application tier (business logic and APIs), which talks only to the data tier (database). Each tier can be scaled, secured, and changed separately, and in the cloud each sits in its own subnet with its own security rules.',
      diagram: {
        cols: [
          ['Users', ['user', 'Browser', 'user']],
          ['Presentation tier', ['cdn', 'CDN', 'edge', 'static files'], ['web', 'Web tier', 'compute', 'public subnet']],
          ['Application tier', ['app', 'App servers', 'compute', 'private subnet']],
          ['Data tier', ['cache', 'Cache', 'cache'], ['db', 'Database', 'data', 'primary + standby']],
        ],
        edges: [
          ['user', 'cdn', 'JS, CSS, images', 1],
          ['user', 'web', 'HTTPS page / API call', 2],
          ['web', 'app', 'internal API', 3],
          ['app', 'cache', 'read', 4],
          ['app', 'db', 'read / write', 5],
        ],
      },
      flow: [
        'The browser loads static files (JavaScript, CSS, images) from the CDN.',
        'It sends page or API requests to the web tier through a public load balancer.',
        'The web tier forwards the work to the application tier, which runs the business rules.',
        'The application tier checks the cache for frequently read data.',
        'On a miss, or for writes, it uses the database, which only the application tier can reach.',
      ],
      components: [
        ['CDN', 'Serves static content close to users', 'CloudFront', 'Front Door / Azure CDN', 'Cloud CDN'],
        ['Web tier', 'Renders pages or serves the front end, behind a load balancer', 'ALB + EC2 Auto Scaling / ECS', 'Application Gateway + VM Scale Sets / App Service', 'Cloud Load Balancing + MIGs / Cloud Run'],
        ['Application tier', 'Business logic and APIs, in private subnets', 'EC2 / ECS / EKS', 'App Service / AKS', 'Compute Engine / GKE'],
        ['Cache', 'Speeds up reads and holds sessions', 'ElastiCache', 'Azure Managed Redis', 'Memorystore'],
        ['Database', 'System of record, highly available', 'RDS Multi-AZ / Aurora', 'Azure SQL / PostgreSQL Flexible Server', 'Cloud SQL HA / AlloyDB'],
      ],
      useWhen: [
        'Typical line-of-business web applications.',
        'You need clear network separation for security or compliance.',
        'Teams are organized around front end, back end, and data.',
      ],
      avoidWhen: [
        'Very spiky or low traffic where serverless would cost less.',
        'Each feature needs to be deployed and scaled independently.',
      ],
      pros: [
        'Well understood, with lots of tooling and guidance.',
        'Each tier scales and is secured separately.',
        'The database is never exposed to the internet.',
      ],
      cons: [
        'Extra network hops between tiers add latency.',
        'Tiers are often still deployed together in practice.',
        'Servers run (and cost money) even when idle.',
      ],
      related: ['ha-web-app', 'modular-monolith', 'static-website'],
    },
    {
      slug: 'microservices',
      name: 'Microservices',
      tagline: 'Small, independently deployable services, each owning its own data.',
      overview:
        'The application is split into services around business capabilities (orders, payments, inventory). Each service is owned by one team, has its own database, and is deployed on its own schedule. Services talk over APIs or events. The payoff is team independence and targeted scaling; the price is the complexity of a distributed system.',
      diagram: {
        cols: [
          ['Clients', ['app', 'Web / mobile', 'user']],
          ['Edge', ['gw', 'API gateway', 'edge', 'auth, rate limits']],
          ['Services', ['orders', 'Orders service', 'container'], ['payments', 'Payments service', 'container'], ['inventory', 'Inventory service', 'container']],
          ['Data (one per service)', ['odb', 'Orders DB', 'data'], ['pdb', 'Payments DB', 'data'], ['idb', 'Inventory DB', 'data']],
        ],
        edges: [
          ['app', 'gw', 'POST /orders', 1],
          ['gw', 'orders', 'route', 2],
          ['orders', 'inventory', 'reserve stock', 3],
          ['orders', 'payments', 'charge', 4],
          ['orders', 'odb', 'save order', 5],
          ['payments', 'pdb', '', 0],
          ['inventory', 'idb', '', 0],
        ],
      },
      flow: [
        'The client sends a single request to the API gateway.',
        'The gateway authenticates it and routes it to the Orders service.',
        'Orders calls the Inventory service\'s API to reserve stock.',
        'Orders calls the Payments service to charge the customer.',
        'Orders saves the order in its own database; no service reads another service\'s database.',
      ],
      components: [
        ['API gateway', 'Single entry point: routing, auth, throttling', 'API Gateway', 'API Management', 'Apigee / API Gateway'],
        ['Container platform', 'Runs and scales each service separately', 'EKS / ECS', 'AKS / Container Apps', 'GKE / Cloud Run'],
        ['Service databases', 'Each service owns its data, in the best-fit engine', 'RDS / DynamoDB', 'Azure SQL / Cosmos DB', 'Cloud SQL / Firestore'],
        ['Messaging', 'Async events between services', 'SNS + SQS / EventBridge', 'Service Bus / Event Grid', 'Pub/Sub'],
        ['Observability', 'Tracing a request across services', 'CloudWatch + X-Ray', 'Azure Monitor + App Insights', 'Cloud Monitoring + Cloud Trace'],
      ],
      useWhen: [
        'Several teams must release independently without coordinating.',
        'Parts of the system have very different load or technology needs.',
        'The domain is well understood, so service boundaries are stable.',
      ],
      avoidWhen: [
        'A small team or an early-stage product: start with a modular monolith.',
        'You lack automation for CI/CD, monitoring, and tracing.',
      ],
      pros: [
        'Teams deploy and scale their services independently.',
        'A failure can be contained to one service.',
        'Each service can use the best technology for its job.',
      ],
      cons: [
        'Network calls fail and add latency; you need timeouts, retries, and circuit breakers.',
        'No cross-service transactions: consistency needs sagas or events.',
        'Much more operational work: many pipelines, dashboards, and versions.',
      ],
      related: ['modular-monolith', 'api-gateway', 'saga', 'service-mesh', 'event-driven'],
    },
    {
      slug: 'serverless',
      name: 'Serverless',
      tagline: 'Functions and managed services that run on demand and scale to zero.',
      overview:
        'You build the application from managed building blocks: functions for code, managed APIs, queues, and databases. There are no servers to patch or size; everything scales automatically, and you pay only when something runs. It suits event-driven and spiky workloads especially well.',
      diagram: {
        cols: [
          ['Clients', ['app', 'Web / mobile', 'user']],
          ['Edge', ['api', 'Managed API', 'edge'], ['auth', 'Identity service', 'security']],
          ['Compute', ['fn', 'Function', 'function', 'runs per request'], ['worker', 'Worker function', 'function']],
          ['Managed services', ['db', 'Serverless database', 'data'], ['queue', 'Queue', 'queue'], ['files', 'Object storage', 'storage']],
        ],
        edges: [
          ['app', 'auth', 'sign in → token', 1],
          ['app', 'api', 'request + token', 2],
          ['api', 'fn', 'invoke', 3],
          ['fn', 'db', 'read / write', 4],
          ['fn', 'queue', '~send job', 5],
          ['queue', 'worker', '~trigger', 6],
          ['worker', 'files', 'save result', 0],
        ],
      },
      flow: [
        'The user signs in with the managed identity service and gets a token.',
        'The app calls the managed API with the token; the API validates it.',
        'The API invokes a function, which starts in milliseconds (or a bit longer on a cold start).',
        'The function reads and writes the serverless database.',
        'Slow work is put on a queue so the user gets a quick reply.',
        'The queue triggers a worker function in the background, which saves the result to object storage.',
      ],
      components: [
        ['Managed API', 'HTTPS endpoint, auth, throttling', 'API Gateway', 'API Management / Functions HTTP', 'API Gateway / Cloud Run'],
        ['Functions', 'Run code per event, scale to zero', 'Lambda', 'Azure Functions', 'Cloud Run functions'],
        ['Identity', 'Sign-up, sign-in, tokens', 'Cognito', 'Entra External ID', 'Identity Platform'],
        ['Serverless database', 'Scales automatically, pay per use', 'DynamoDB / Aurora Serverless', 'Cosmos DB serverless', 'Firestore'],
        ['Queue', 'Buffers background work', 'SQS', 'Queue Storage / Service Bus', 'Pub/Sub / Cloud Tasks'],
        ['Object storage', 'Files and results', 'S3', 'Blob Storage', 'Cloud Storage'],
      ],
      useWhen: [
        'Traffic is spiky, unpredictable, or low most of the time.',
        'Event processing: uploads, webhooks, scheduled jobs, IoT messages.',
        'A small team that wants to spend no time on servers.',
      ],
      avoidWhen: [
        'Long-running work beyond function time limits (15 minutes on Lambda, for example).',
        'Steady, high traffic where always-on containers are cheaper.',
        'You need very low, consistent latency and cannot tolerate cold starts.',
      ],
      pros: [
        'No servers to manage, patch, or scale.',
        'Pay only for actual use; idle costs nearly nothing.',
        'Scales automatically from zero to very high traffic.',
      ],
      cons: [
        'Cold starts add latency to some requests.',
        'Harder to run and debug locally; more provider lock-in.',
        'Costs can overtake containers at sustained high volume.',
      ],
      related: ['serverless-api', 'event-driven', 'microservices'],
    },
    {
      slug: 'event-driven',
      name: 'Event-Driven Architecture',
      tagline: 'Services announce what happened; others react, without knowing each other.',
      overview:
        'Instead of calling each other directly, services publish events ("OrderPlaced") to an event bus or broker. Any service that cares subscribes and reacts in its own time. Producers and consumers are decoupled: you can add new reactions without touching the producer, and a slow consumer does not slow anyone else down.',
      diagram: {
        cols: [
          ['Producer', ['orders', 'Orders service', 'container']],
          ['Event backbone', ['bus', 'Event bus / broker', 'queue', 'topics, routing, retention']],
          ['Consumers', ['billing', 'Billing', 'container'], ['shipping', 'Shipping', 'container'], ['email', 'Notifications', 'function'], ['analytics', 'Analytics', 'data']],
        ],
        edges: [
          ['orders', 'bus', '~OrderPlaced', 1],
          ['bus', 'billing', '~OrderPlaced', 2],
          ['bus', 'shipping', '~OrderPlaced', 2],
          ['bus', 'email', '~OrderPlaced', 2],
          ['bus', 'analytics', '~OrderPlaced', 2],
          ['billing', 'bus', '~PaymentCaptured', 3],
        ],
      },
      flow: [
        'The Orders service saves the order and publishes an OrderPlaced event. It does not know who is listening.',
        'The event bus delivers a copy to every subscriber: Billing, Shipping, Notifications, and Analytics each react on their own.',
        'Reactions produce new events (PaymentCaptured), which other services can pick up in turn.',
      ],
      components: [
        ['Event bus', 'Routes events by type or content', 'EventBridge', 'Event Grid', 'Eventarc / Pub/Sub'],
        ['Streaming log', 'High-volume events with replay', 'MSK / Kinesis', 'Event Hubs', 'Managed Kafka / Pub/Sub'],
        ['Queues per consumer', 'Buffers and retries for each subscriber', 'SQS (+ DLQ)', 'Service Bus queues', 'Pub/Sub subscriptions'],
        ['Schema registry', 'Keeps event formats compatible', 'EventBridge Schema Registry / Glue Schema Registry', 'Event Hubs Schema Registry', 'Pub/Sub schemas'],
      ],
      useWhen: [
        'Many parts of the system react to the same business events.',
        'You want to add new features without changing existing services.',
        'Work can happen asynchronously, seconds later.',
      ],
      avoidWhen: [
        'The caller needs an immediate answer from the other service.',
        'Simple CRUD apps where events add complexity without benefit.',
      ],
      pros: [
        'Loose coupling: producers and consumers evolve independently.',
        'Absorbs spikes; consumers catch up at their own pace.',
        'Easy to add new consumers, including analytics and audit.',
      ],
      cons: [
        'Eventual consistency: data is briefly out of sync.',
        'Harder to follow a flow end to end; needs good tracing.',
        'Must handle duplicates, ordering, and failed messages (DLQs).',
      ],
      related: ['microservices', 'cqrs-event-sourcing', 'streaming-pipeline', 'saga'],
    },
    {
      slug: 'hexagonal',
      name: 'Hexagonal (Ports & Adapters)',
      tagline: 'Business logic at the center, with all technology plugged in at the edges.',
      overview:
        'The core of the application holds the business rules and knows nothing about web frameworks, databases, or message brokers. It defines ports (interfaces) such as "save order" or "send notification". Adapters on the outside implement them: a REST controller, a PostgreSQL repository, an email client. Swap an adapter and the core does not change, which also makes the core easy to test.',
      diagram: {
        cols: [
          ['Driving adapters', ['rest', 'REST controller', 'edge'], ['cli', 'CLI / scheduler', 'ops'], ['tests', 'Tests', 'user']],
          ['Ports in', ['pin', 'Use-case interface', 'security', 'PlaceOrder']],
          ['Core', ['core', 'Domain logic', 'compute', 'no framework code']],
          ['Ports out', ['pout', 'Repository / notifier interfaces', 'security']],
          ['Driven adapters', ['pg', 'PostgreSQL adapter', 'data'], ['mail', 'Email adapter', 'external'], ['fake', 'In-memory fakes', 'user']],
        ],
        edges: [
          ['rest', 'pin', 'HTTP → command', 1],
          ['cli', 'pin', '', 0],
          ['tests', 'pin', '', 0],
          ['pin', 'core', 'placeOrder()', 2],
          ['core', 'pout', 'save(), notify()', 3],
          ['pout', 'pg', 'SQL', 4],
          ['pout', 'mail', 'SMTP', 4],
          ['pout', 'fake', '~in tests', 0],
        ],
      },
      flow: [
        'A driving adapter (here, a REST controller) turns an HTTP request into a command.',
        'It calls the core through an input port: the PlaceOrder use case.',
        'The core applies the business rules and calls output ports it defines, such as OrderRepository and Notifier.',
        'Driven adapters implement those ports with real technology: PostgreSQL, an email service. In tests, in-memory fakes plug in instead.',
      ],
      components: [
        ['Core / domain', 'Business rules, pure code', '', '', ''],
        ['Input ports + driving adapters', 'HTTP, CLI, message consumers', 'API Gateway / Lambda / SQS consumers', 'API Management / Functions / Service Bus', 'Cloud Run / Pub/Sub push'],
        ['Output ports + driven adapters', 'Databases, queues, external APIs', 'RDS / DynamoDB / SNS', 'Azure SQL / Cosmos DB / Service Bus', 'Cloud SQL / Firestore / Pub/Sub'],
      ],
      useWhen: [
        'Business logic is rich and long-lived.',
        'You want fast unit tests without databases or containers.',
        'You expect to change infrastructure (database, broker, cloud) over time.',
      ],
      avoidWhen: [
        'Thin CRUD services with little logic: the layers add ceremony.',
        'Throwaway prototypes.',
      ],
      pros: [
        'Business logic is isolated and easy to test.',
        'Technology can be replaced without touching the core.',
        'Clear dependency direction: everything points inward.',
      ],
      cons: [
        'More interfaces and mapping code.',
        'Takes discipline and team agreement to keep the boundaries.',
      ],
      related: ['modular-monolith', 'microservices', 'cqrs-event-sourcing'],
    },
    {
      slug: 'cqrs-event-sourcing',
      name: 'CQRS & Event Sourcing',
      tagline: 'Separate models for writing and reading; store changes as a log of events.',
      overview:
        'CQRS (Command Query Responsibility Segregation) splits the write side, which validates commands and enforces rules, from the read side, which serves queries from views shaped exactly for each screen. Event sourcing often goes with it: instead of storing only the current state, you store every change as an event, and rebuild state or new read views by replaying them.',
      diagram: {
        cols: [
          ['Clients', ['ui', 'App', 'user']],
          ['Write side', ['cmd', 'Command handler', 'compute', 'validates rules']],
          ['Event store', ['store', 'Event store', 'data', 'append-only log']],
          ['Projections', ['proj', 'Projector', 'function', 'updates views']],
          ['Read side', ['view', 'Read database', 'data', 'query-shaped views'], ['search', 'Search index', 'data']],
        ],
        edges: [
          ['ui', 'cmd', 'command: AddItem', 1],
          ['cmd', 'store', 'append ItemAdded', 2],
          ['store', 'proj', '~new events', 3],
          ['proj', 'view', 'update view', 4],
          ['proj', 'search', '~update index', 4],
          ['ui', 'view', 'query: GET cart', 5],
        ],
      },
      flow: [
        'The app sends a command, such as "add item to cart", to the write side.',
        'The command handler checks the business rules and appends an event (ItemAdded) to the event store. Events are never updated or deleted.',
        'Projectors receive new events.',
        'They update read models: a cart view in a fast database, a search index, and so on.',
        'Queries read those views directly; they are pre-shaped, so reads are simple and fast.',
      ],
      components: [
        ['Event store', 'Append-only log of every change', 'DynamoDB / Kinesis / EventStoreDB on AWS', 'Cosmos DB (change feed) / Event Hubs', 'Firestore / Spanner / Pub/Sub'],
        ['Projectors', 'Turn events into read views', 'Lambda / ECS', 'Azure Functions / Container Apps', 'Cloud Run'],
        ['Read stores', 'Views optimized per query', 'DynamoDB / OpenSearch / RDS', 'Cosmos DB / AI Search / Azure SQL', 'Firestore / Elastic / BigQuery'],
      ],
      useWhen: [
        'You need a complete audit trail of every change (finance, healthcare, logistics).',
        'Reads and writes have very different shapes or loads.',
        'You want to build new views of history later, by replaying events.',
      ],
      avoidWhen: [
        'Simple CRUD screens: this adds significant complexity.',
        'The team is new to event-driven design and eventual consistency.',
      ],
      pros: [
        'Full history and audit trail for free.',
        'Reads and writes scale and evolve independently.',
        'New read models can be built from past events.',
      ],
      cons: [
        'Read views lag slightly behind writes.',
        'Event formats must be versioned carefully forever.',
        'More moving parts to build and operate.',
      ],
      related: ['event-driven', 'hexagonal', 'streaming-pipeline'],
    },
    {
      slug: 'micro-frontends',
      name: 'Micro-Frontends',
      tagline: 'The web UI split into pieces owned and deployed by separate teams.',
      overview:
        'Microservices for the front end. A shell application provides the layout, navigation, and login, and loads independently built front-end pieces (product pages, checkout, account) at run time. Each team owns its slice end to end, from UI to back end, and can deploy it without a coordinated release.',
      diagram: {
        cols: [
          ['Browser', ['user', 'Browser', 'user']],
          ['Edge', ['cdn', 'CDN', 'edge', 'hosts bundles']],
          ['Front end', ['shell', 'App shell', 'compute', 'layout, routing, auth'], ['mfeA', 'Catalog UI', 'compute', 'team A'], ['mfeB', 'Checkout UI', 'compute', 'team B']],
          ['Back ends', ['bffA', 'Catalog API', 'container'], ['bffB', 'Checkout API', 'container']],
        ],
        edges: [
          ['user', 'cdn', 'load shell', 1],
          ['cdn', 'shell', '', 0],
          ['shell', 'mfeA', 'load /catalog bundle', 2],
          ['shell', 'mfeB', '~load on /checkout', 3],
          ['mfeA', 'bffA', 'API calls', 4],
          ['mfeB', 'bffB', 'API calls', 0],
        ],
      },
      flow: [
        'The browser loads the small app shell from the CDN.',
        'For the /catalog route, the shell loads the Catalog team\'s bundle (for example with Module Federation).',
        'When the user goes to checkout, the shell loads the Checkout team\'s bundle on demand.',
        'Each micro-frontend calls its own team\'s API.',
      ],
      components: [
        ['CDN + static hosting', 'Serves each team\'s versioned bundles', 'CloudFront + S3 / Amplify Hosting', 'Front Door + Blob Storage / Static Web Apps', 'Cloud CDN + Cloud Storage / Firebase Hosting'],
        ['Team APIs', 'Back end per micro-frontend', 'API Gateway + Lambda / ECS', 'API Management + Container Apps', 'Cloud Run'],
        ['Composition', 'Module Federation, import maps, or web components', '', '', ''],
      ],
      useWhen: [
        'A large web app built by several teams that block each other today.',
        'Gradually replacing an old front end, one section at a time.',
      ],
      avoidWhen: [
        'One team owns the whole UI.',
        'Performance budgets are tight; several bundles add weight.',
      ],
      pros: [
        'Independent front-end deployments per team.',
        'Teams own a feature end to end.',
        'Lets you migrate a legacy UI piece by piece.',
      ],
      cons: [
        'Risk of inconsistent look and duplicated libraries.',
        'Shared state and routing need careful design.',
        'More complex builds, versioning, and testing.',
      ],
      related: ['microservices', 'backend-for-frontend', 'strangler-fig'],
    },
  ],
};
