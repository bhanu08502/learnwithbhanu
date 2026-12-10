import type { ArchitectureCategory } from './types';

export const dataAi: ArchitectureCategory = {
  slug: 'data-ai',
  label: 'Data & AI',
  intro:
    'How data gets collected, stored, processed, and served, from classic warehouses to real-time streams, and how AI applications such as RAG assistants and ML pipelines are put together.',
  items: [
    {
      slug: 'data-lake',
      name: 'Data Lake',
      tagline: 'All your raw data, in any format, in cheap object storage, queried in place.',
      overview:
        'A data lake collects data from every source (databases, logs, files, events) into object storage in its original form. A catalog records what each dataset is and its schema, and query engines read the files directly. Storage is cheap and unlimited, and you decide how to use the data later, rather than when you load it.',
      diagram: {
        cols: [
          ['Sources', ['db', 'Databases', 'data'], ['logs', 'App logs', 'ops'], ['saas', 'SaaS exports', 'external']],
          ['Ingestion', ['ingest', 'Ingestion jobs', 'compute', 'batch + streaming']],
          ['Lake', ['raw', 'Object storage', 'storage', 'raw → cleaned zones'], ['catalog', 'Data catalog', 'ops', 'schemas, owners']],
          ['Consumers', ['sql', 'SQL queries', 'compute'], ['ml', 'Data science', 'ai'], ['bi', 'Dashboards', 'user']],
        ],
        edges: [
          ['db', 'ingest', 'export / CDC', 1],
          ['logs', 'ingest', '~stream', 1],
          ['saas', 'ingest', '', 1],
          ['ingest', 'raw', 'land files', 2],
          ['raw', 'catalog', '~crawl schemas', 3],
          ['sql', 'catalog', 'look up tables', 4],
          ['sql', 'raw', 'read Parquet', 4],
          ['ml', 'raw', '', 0],
          ['bi', 'sql', '', 0],
        ],
      },
      flow: [
        'Data is extracted from databases (exports or change data capture), log streams, and SaaS tools.',
        'Ingestion jobs land it as files in the raw zone, partitioned by source and date; cleaning jobs write tidy copies into a curated zone.',
        'A crawler or catalog registers each dataset\'s schema, owner, and location.',
        'Query engines and notebooks find tables in the catalog and read the files directly.',
      ],
      components: [
        ['Object storage', 'Cheap, unlimited storage for all files', 'S3', 'Data Lake Storage Gen2', 'Cloud Storage'],
        ['Ingestion', 'Batch and streaming loads', 'Glue / DMS / Data Firehose', 'Data Factory / Event Hubs Capture', 'Dataflow / Datastream / Storage Transfer'],
        ['Catalog + governance', 'Schemas, permissions, lineage', 'Glue Data Catalog + Lake Formation', 'Microsoft Purview / Unity Catalog', 'Dataplex Universal Catalog'],
        ['Query engine', 'SQL over files', 'Athena / Redshift Spectrum', 'Synapse serverless SQL / Fabric', 'BigQuery (external / BigLake tables)'],
        ['Processing', 'Spark for big transformations', 'EMR / Glue', 'Azure Databricks / Fabric Spark', 'Dataproc / Serverless Spark'],
      ],
      useWhen: [
        'Lots of varied data, including semi-structured logs and files.',
        'You want to keep everything now and decide on uses later.',
        'Data science and ML need raw, detailed data.',
      ],
      avoidWhen: [
        'You only need a few well-defined reports: a warehouse is simpler.',
        'No one will own data quality and the catalog: it becomes a "data swamp".',
      ],
      pros: [
        'Very low storage cost at any scale.',
        'Any data format; schema decided at read time.',
        'Many engines can read the same data.',
      ],
      cons: [
        'Without governance, data becomes hard to find and trust.',
        'Plain files lack transactions and updates (see lakehouse).',
        'Query performance depends on file formats and partitioning.',
      ],
      related: ['lakehouse', 'elt-warehouse', 'streaming-pipeline'],
    },
    {
      slug: 'lakehouse',
      name: 'Lakehouse (Medallion)',
      tagline: 'A data lake with warehouse features: transactions, schemas, and fast SQL.',
      overview:
        'A lakehouse stores data in open table formats (Delta Lake, Apache Iceberg) on object storage, which adds transactions, updates, schema enforcement, and time travel to plain files. Data is refined in layers, often called bronze (raw), silver (cleaned and joined), and gold (business-ready aggregates). BI, SQL, and ML all work from the same copy.',
      diagram: {
        cols: [
          ['Sources', ['src', 'Apps, DBs, events', 'external']],
          ['Bronze', ['bronze', 'Raw tables', 'storage', 'as received']],
          ['Silver', ['silver', 'Clean tables', 'storage', 'deduped, joined']],
          ['Gold', ['gold', 'Business tables', 'storage', 'aggregates, KPIs']],
          ['Use', ['bi', 'BI & SQL', 'user'], ['ml', 'ML & AI', 'ai']],
        ],
        edges: [
          ['src', 'bronze', 'ingest', 1],
          ['bronze', 'silver', 'clean + validate', 2],
          ['silver', 'gold', 'aggregate', 3],
          ['gold', 'bi', 'fast SQL', 4],
          ['silver', 'ml', 'features', 4],
        ],
      },
      flow: [
        'Data lands as-is in bronze tables, so you can always reprocess from the original.',
        'Jobs clean, deduplicate, validate, and join it into silver tables.',
        'Gold tables hold business-level aggregates such as daily revenue per region.',
        'Dashboards query gold; data science and ML read silver. All layers are transactional tables in open formats.',
      ],
      components: [
        ['Open table format', 'Transactions and time travel on files', 'Iceberg on S3 / S3 Tables', 'Delta Lake on OneLake / ADLS', 'BigLake Iceberg tables'],
        ['Processing engine', 'Builds each layer', 'EMR / Glue / Databricks on AWS', 'Azure Databricks / Fabric', 'Dataproc / BigQuery / Databricks on GCP'],
        ['SQL + BI serving', 'Fast queries on gold', 'Athena / Redshift + QuickSight', 'Fabric SQL endpoint + Power BI', 'BigQuery + Looker'],
        ['Governance', 'Permissions, lineage, quality', 'Lake Formation / DataZone', 'Unity Catalog / Purview', 'Dataplex'],
        ['Orchestration', 'Schedules the pipelines', 'MWAA / Step Functions', 'Data Factory / Databricks Workflows', 'Cloud Composer / Dataform'],
      ],
      useWhen: [
        'You want one platform for BI, data engineering, and ML.',
        'You need updates, deletes (for example GDPR), and audit history on lake data.',
        'You prefer open formats over a proprietary warehouse.',
      ],
      avoidWhen: [
        'Small data volumes that fit comfortably in one database.',
      ],
      pros: [
        'One copy of data for every workload.',
        'Open formats avoid lock-in to a single engine.',
        'Clear quality layers make data easier to trust.',
      ],
      cons: [
        'Table maintenance (compaction, cleanup) must be managed.',
        'More engineering than a turnkey warehouse.',
      ],
      related: ['data-lake', 'elt-warehouse', 'mlops'],
    },
    {
      slug: 'streaming-pipeline',
      name: 'Real-Time Streaming Pipeline',
      tagline: 'Events processed within seconds of happening, for live dashboards and alerts.',
      overview:
        'Producers send events (clicks, payments, sensor readings) to a durable stream. A stream processor reads them continuously, filters, enriches, and aggregates over time windows, then writes results to fast stores, dashboards, and alerting. Raw events are also archived to the data lake for later analysis.',
      diagram: {
        cols: [
          ['Producers', ['app', 'Apps & sites', 'user'], ['iot', 'Devices', 'external']],
          ['Stream', ['stream', 'Event stream', 'queue', 'partitioned, replayable']],
          ['Processing', ['proc', 'Stream processor', 'compute', 'windows, joins']],
          ['Outputs', ['fast', 'Real-time store', 'data'], ['alert', 'Alerts', 'ops'], ['lake', 'Data lake archive', 'storage']],
        ],
        edges: [
          ['app', 'stream', '~click events', 1],
          ['iot', 'stream', '~readings', 1],
          ['stream', 'proc', 'consume', 2],
          ['proc', 'fast', '1-min aggregates', 3],
          ['proc', 'alert', 'anomaly!', 4],
          ['stream', 'lake', '~archive raw', 5],
        ],
      },
      flow: [
        'Apps and devices publish events to the stream; events with the same key keep their order.',
        'The stream processor consumes them continuously.',
        'It computes rolling results, for example sales per minute per store, and writes them to a real-time store that dashboards read.',
        'Rules or models flag anomalies (fraud, a failing machine) and trigger alerts within seconds.',
        'All raw events are also delivered to the data lake for history and batch analysis.',
      ],
      components: [
        ['Event stream', 'Durable, ordered, replayable', 'Kinesis Data Streams / MSK', 'Event Hubs', 'Pub/Sub / Managed Kafka'],
        ['Stream processor', 'Windows, joins, enrichment', 'Managed Service for Apache Flink', 'Stream Analytics / Fabric Real-Time', 'Dataflow'],
        ['Real-time store', 'Fast reads for live views', 'DynamoDB / OpenSearch / Timestream', 'Azure Data Explorer / Cosmos DB', 'Bigtable / BigQuery'],
        ['Archive', 'Raw events to the lake', 'Data Firehose → S3', 'Event Hubs Capture → ADLS', 'Pub/Sub → Cloud Storage / BigQuery subscription'],
        ['Alerting', 'Notify people or systems', 'EventBridge + SNS', 'Event Grid + Logic Apps', 'Eventarc + Cloud Monitoring'],
      ],
      useWhen: [
        'Results are needed in seconds: fraud detection, live dashboards, IoT monitoring.',
        'Continuous high-volume event data.',
      ],
      avoidWhen: [
        'Hourly or daily reports are good enough: batch is simpler and cheaper.',
      ],
      pros: [
        'Insights and actions in seconds.',
        'Replayable streams allow reprocessing after bugs.',
        'Scales to very high event volumes.',
      ],
      cons: [
        'Harder to build, test, and debug than batch.',
        'Late and out-of-order events need careful handling.',
        'Always-on processing costs money even when quiet.',
      ],
      related: ['event-driven', 'data-lake', 'cqrs-event-sourcing'],
    },
    {
      slug: 'elt-warehouse',
      name: 'ELT Data Warehouse',
      tagline: 'Load raw data into the warehouse first, then transform it with SQL.',
      overview:
        'The modern take on the classic warehouse. Managed connectors extract data from source systems and load it unchanged into a cloud warehouse (Extract, Load). Transformations then run inside the warehouse as version-controlled SQL models (Transform), producing clean tables for reporting. The warehouse\'s scalable compute does the heavy lifting.',
      diagram: {
        cols: [
          ['Sources', ['crm', 'CRM / SaaS', 'external'], ['oltp', 'App database', 'data'], ['files', 'Files', 'storage']],
          ['Extract & load', ['el', 'Connectors', 'compute', 'scheduled syncs']],
          ['Warehouse', ['staging', 'Raw / staging', 'data'], ['models', 'SQL models', 'compute', 'dbt / Dataform'], ['marts', 'Data marts', 'data']],
          ['Use', ['bi', 'BI dashboards', 'user']],
        ],
        edges: [
          ['crm', 'el', '', 1],
          ['oltp', 'el', 'incremental', 1],
          ['files', 'el', '', 1],
          ['el', 'staging', 'load as-is', 2],
          ['staging', 'models', 'SQL transform', 3],
          ['models', 'marts', 'build tables', 3],
          ['bi', 'marts', 'query', 4],
        ],
      },
      flow: [
        'Connectors pull new and changed records from SaaS tools, application databases, and files on a schedule.',
        'Data is loaded unchanged into staging tables in the warehouse.',
        'Version-controlled SQL models clean, join, and aggregate it into data marts, with tests for data quality.',
        'BI tools query the marts.',
      ],
      components: [
        ['Cloud warehouse', 'Storage + elastic SQL compute', 'Redshift (Serverless)', 'Fabric Warehouse / Synapse', 'BigQuery'],
        ['Extract & load', 'Managed connectors, CDC', 'AppFlow / DMS / zero-ETL', 'Data Factory / Fabric mirroring', 'BigQuery Data Transfer / Datastream'],
        ['Transformations', 'SQL models with tests', 'dbt on Redshift', 'dbt / Fabric notebooks', 'Dataform / dbt'],
        ['Orchestration', 'Runs syncs and models in order', 'MWAA / Step Functions', 'Data Factory pipelines', 'Cloud Composer / Workflows'],
        ['BI', 'Dashboards and reports', 'QuickSight', 'Power BI', 'Looker / Looker Studio'],
      ],
      useWhen: [
        'Business reporting on structured data from many systems.',
        'Analysts who work in SQL should own transformations.',
      ],
      avoidWhen: [
        'Mostly unstructured data (images, documents) or heavy ML on raw files.',
        'Sub-second real-time needs.',
      ],
      pros: [
        'SQL-first: accessible to analysts.',
        'Raw data is kept, so models can be rebuilt any time.',
        'Fully managed, elastic compute.',
      ],
      cons: [
        'Warehouse compute costs can grow without controls.',
        'Less suited to unstructured data and ML.',
      ],
      related: ['lakehouse', 'data-lake'],
    },
    {
      slug: 'rag',
      name: 'RAG (Retrieval-Augmented Generation)',
      tagline: 'An AI assistant that answers from your own documents, with citations.',
      overview:
        'Language models do not know your company\'s documents, and they can make things up. RAG fixes both: documents are split into chunks, turned into embeddings (vectors that capture meaning), and stored in a vector index. At question time, the most relevant chunks are retrieved and given to the model along with the question, so it answers from real sources and can cite them.',
      diagram: {
        cols: [
          ['Documents', ['docs', 'Docs, wikis, PDFs', 'storage']],
          ['Indexing', ['chunk', 'Chunk + embed', 'function', 'offline pipeline']],
          ['Retrieval', ['vector', 'Vector index', 'data', 'hybrid search']],
          ['App', ['user', 'User', 'user'], ['app', 'Chat app / orchestrator', 'compute']],
          ['Model', ['emb', 'Embedding model', 'ai'], ['llm', 'LLM', 'ai', 'Claude, GPT, Gemini']],
        ],
        edges: [
          ['docs', 'chunk', '~new / changed', 1],
          ['chunk', 'emb', '', 1],
          ['chunk', 'vector', 'store vectors', 1],
          ['user', 'app', 'question', 2],
          ['app', 'emb', 'embed question', 3],
          ['app', 'vector', 'top-k search', 4],
          ['app', 'llm', 'question + chunks', 5],
          ['llm', 'app', 'answer + citations', 6],
        ],
      },
      flow: [
        'Offline, documents are split into chunks, each chunk is turned into an embedding, and both are stored in the vector index.',
        'The user asks a question in the chat app.',
        'The app turns the question into an embedding with the same model.',
        'It searches the index for the most similar chunks, often combining vector and keyword search, and filters by the user\'s permissions.',
        'It sends the question plus the retrieved chunks to the LLM, with instructions to answer only from them.',
        'The model replies with an answer and citations back to the source documents.',
      ],
      components: [
        ['Document storage', 'Source content', 'S3 / SharePoint / Confluence', 'Blob Storage / SharePoint', 'Cloud Storage / Drive'],
        ['Vector search', 'Find chunks by meaning', 'OpenSearch / Aurora pgvector / S3 Vectors', 'Azure AI Search', 'Vertex AI Vector Search / AlloyDB pgvector'],
        ['Managed RAG', 'Ingestion + retrieval as a service', 'Bedrock Knowledge Bases', 'Azure AI Search + Foundry', 'Vertex AI Search / RAG Engine'],
        ['LLM + embeddings', 'Generate answers, embed text', 'Bedrock (Claude, Titan/Cohere embeddings)', 'Azure OpenAI / Foundry Models', 'Vertex AI (Gemini, text embeddings)'],
        ['Orchestrator', 'Runs the retrieve-then-generate flow', 'Lambda / ECS + LangChain/LlamaIndex', 'Functions / Container Apps + Semantic Kernel', 'Cloud Run + LangChain'],
        ['Guardrails + evaluation', 'Safety and answer quality', 'Bedrock Guardrails', 'AI Content Safety', 'Vertex AI evaluation / Model Armor'],
      ],
      useWhen: [
        'Assistants over internal knowledge: policies, product docs, support tickets.',
        'Content changes often, so retraining a model would be impractical.',
        'Answers must cite sources.',
      ],
      avoidWhen: [
        'The model must learn a new style or skill rather than facts (consider fine-tuning).',
        'Answers require exact calculations over structured data (use SQL or tools).',
      ],
      pros: [
        'Answers grounded in your own, up-to-date content.',
        'No model training; just re-index changed documents.',
        'Citations make answers checkable.',
      ],
      cons: [
        'Quality depends heavily on chunking and retrieval.',
        'Must enforce document permissions in retrieval.',
        'Per-question cost and latency of embedding + LLM calls.',
      ],
      related: ['ai-agents', 'mlops', 'data-lake'],
    },
    {
      slug: 'ai-agents',
      name: 'AI Agent with Tools',
      tagline: 'An LLM that plans, calls tools and APIs, and acts on your behalf.',
      overview:
        'An agent wraps a language model in a loop: it reads the goal, decides which tool to call (search, a database query, an internal API), looks at the result, and repeats until the task is done. Tools are exposed through clear schemas, often via the Model Context Protocol (MCP). Memory, permissions, and human approval for risky actions keep it safe.',
      diagram: {
        cols: [
          ['User', ['user', 'User', 'user']],
          ['Agent runtime', ['agent', 'Agent loop', 'compute', 'plan → act → observe'], ['memory', 'Memory', 'data', 'conversation + facts']],
          ['Model', ['llm', 'LLM', 'ai', 'chooses next step']],
          ['Tools', ['search', 'Knowledge search', 'data'], ['api', 'Business APIs', 'container', 'via MCP'], ['human', 'Human approval', 'security']],
        ],
        edges: [
          ['user', 'agent', 'goal: refund order 981', 1],
          ['agent', 'llm', 'goal + tools + memory', 2],
          ['llm', 'agent', 'call get_order(981)', 2],
          ['agent', 'api', 'get_order', 3],
          ['agent', 'search', 'refund policy?', 3],
          ['agent', 'human', 'approve refund?', 4],
          ['agent', 'memory', '~save outcome', 5],
          ['agent', 'user', 'done + summary', 5],
        ],
      },
      flow: [
        'The user gives the agent a goal, for example "refund order 981".',
        'The agent sends the goal, the available tools, and relevant memory to the model, which decides the next step: call get_order.',
        'The agent runs tools (look up the order, search the refund policy) and feeds results back to the model, looping until it has a plan.',
        'Before a risky action such as issuing money, it asks a human to approve.',
        'It completes the task, records the outcome in memory, and reports back.',
      ],
      components: [
        ['Agent runtime', 'Runs the loop, sessions, scaling', 'Bedrock AgentCore', 'Foundry Agent Service', 'Vertex AI Agent Engine'],
        ['Model', 'Reasoning and tool selection', 'Bedrock (Claude, Nova)', 'Azure OpenAI / Foundry Models', 'Vertex AI (Gemini, Claude)'],
        ['Tools', 'APIs exposed with schemas (e.g. MCP)', 'AgentCore Gateway / Lambda', 'API Management / Functions', 'Cloud Run / Apigee'],
        ['Memory', 'Short- and long-term context', 'AgentCore Memory / DynamoDB', 'Cosmos DB / Foundry threads', 'Agent Engine Memory Bank / Firestore'],
        ['Identity + guardrails', 'Scoped permissions, safety filters', 'AgentCore Identity + Bedrock Guardrails', 'Entra Agent ID + Content Safety', 'IAM + Model Armor'],
        ['Tracing', 'See every step the agent took', 'AgentCore Observability', 'Foundry tracing / App Insights', 'Cloud Trace'],
      ],
      useWhen: [
        'Multi-step tasks across several systems: support, IT operations, research.',
        'Steps vary case by case and are hard to hard-code.',
      ],
      avoidWhen: [
        'A fixed workflow with known steps: a normal workflow engine is cheaper and more predictable.',
        'Actions where mistakes are costly and no human review is possible.',
      ],
      pros: [
        'Handles varied, open-ended tasks.',
        'Reuses existing APIs as tools.',
        'Can save significant manual work.',
      ],
      cons: [
        'Less predictable than coded workflows; needs evaluation and guardrails.',
        'Each step costs model calls and time.',
        'Permissions must be tightly scoped per tool.',
      ],
      related: ['rag', 'event-driven', 'api-gateway'],
    },
    {
      slug: 'mlops',
      name: 'MLOps Pipeline',
      tagline: 'Train, test, deploy, and monitor machine learning models automatically.',
      overview:
        'MLOps applies DevOps practices to machine learning. Data and features are versioned, training runs in reproducible pipelines, models are evaluated and registered with their metrics, and only approved models are deployed. In production, the model is monitored for drift, and retraining is triggered when quality drops.',
      diagram: {
        cols: [
          ['Data', ['data', 'Training data', 'storage'], ['features', 'Feature store', 'data']],
          ['Training pipeline', ['train', 'Train + evaluate', 'compute', 'GPU jobs'], ['registry', 'Model registry', 'ops', 'versions + metrics']],
          ['Serving', ['endpoint', 'Model endpoint', 'ai', 'autoscaled'], ['app', 'Application', 'container']],
          ['Monitoring', ['monitor', 'Drift monitor', 'ops']],
        ],
        edges: [
          ['data', 'features', 'compute features', 1],
          ['features', 'train', 'training set', 2],
          ['train', 'registry', 'register if better', 3],
          ['registry', 'endpoint', 'deploy approved', 4],
          ['app', 'endpoint', 'predict', 5],
          ['endpoint', 'monitor', '~predictions', 6],
          ['monitor', 'train', '~retrain trigger', 6],
        ],
      },
      flow: [
        'Raw data is turned into features, stored so training and serving use exactly the same values.',
        'A pipeline trains the model on a versioned dataset and evaluates it against the current production model.',
        'If it performs better, it is registered with its metrics, data version, and code version.',
        'After approval, it is deployed to an endpoint, often as a canary taking a small share of traffic first.',
        'The application calls the endpoint for predictions.',
        'Predictions and inputs are monitored for drift; when quality drops, retraining starts automatically.',
      ],
      components: [
        ['ML platform', 'Notebooks, training, pipelines', 'SageMaker AI', 'Azure Machine Learning', 'Vertex AI'],
        ['Feature store', 'Consistent features for train and serve', 'SageMaker Feature Store', 'Azure ML managed feature store', 'Vertex AI Feature Store'],
        ['Pipelines', 'Reproducible training workflows', 'SageMaker Pipelines', 'Azure ML pipelines', 'Vertex AI Pipelines'],
        ['Model registry', 'Versions, metrics, approvals', 'SageMaker Model Registry', 'Azure ML model registry', 'Vertex AI Model Registry'],
        ['Serving', 'Real-time and batch inference', 'SageMaker endpoints', 'Azure ML online endpoints', 'Vertex AI endpoints'],
        ['Monitoring', 'Data and prediction drift', 'SageMaker Model Monitor', 'Azure ML model monitoring', 'Vertex AI Model Monitoring'],
      ],
      useWhen: [
        'Models in production that must be retrained regularly.',
        'Several data scientists and models; you need reproducibility and audit.',
      ],
      avoidWhen: [
        'One-off analyses or a single, rarely updated model.',
        'You only call a hosted LLM API (see RAG and agents instead).',
      ],
      pros: [
        'Reproducible, auditable models.',
        'Faster, safer path from experiment to production.',
        'Catches model decay before users notice.',
      ],
      cons: [
        'Significant setup and platform effort.',
        'GPU training and always-on endpoints can be expensive.',
      ],
      related: ['lakehouse', 'rag', 'kubernetes-platform'],
    },
  ],
};
