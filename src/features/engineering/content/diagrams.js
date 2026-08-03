// Mermaid sources for the engineering page. Static, app-authored strings -
// rendered by MermaidDiagram.jsx with securityLevel: "strict". Both
// diagrams follow the same convention set (DIAGRAM_CONVENTIONS below):
// solid arrows are synchronous HTTP, dashed/open arrows are asynchronous
// RabbitMQ messages, cylinders are infrastructure, rectangles are the
// Express services. Ground truth for the topology lives in
// .claude/rules/real-architecture-reference.md - keep this in sync with it.

export const DIAGRAM_CONVENTIONS = [
  {
    id: "sync",
    symbol: "───▶",
    label: "Synchronous HTTP",
    description:
      "A request/response call: the caller waits for the answer. Client-to-gateway, gateway-to-service proxying, and alert-service's system-token reads.",
  },
  {
    id: "async",
    symbol: "╌╌╌▶",
    label: "Asynchronous RabbitMQ",
    description:
      "A fire-and-forget publish onto the crashlens.events topic exchange, consumed independently later - the publisher never waits for the consumer.",
  },
  {
    id: "activation",
    symbol: "▮",
    label: "Activation bar (sequence diagram)",
    description:
      "The span where a service is actively holding the request. Note how every bar has closed before the async pipeline finishes - ingestion returns 202 immediately.",
  },
  {
    id: "infra",
    symbol: "◗ ◖",
    label: "Cylinder (architecture diagram)",
    description:
      "Backing infrastructure rather than an application service - here, the RabbitMQ topic exchange every asynchronous edge flows through.",
  },
];

export const ARCHITECTURE_DIAGRAM = `flowchart LR
  subgraph clients["Clients"]
    SDK["crashlens SDK<br/>(your Node.js app)"]
    WEB["crashLens-client<br/>(React dashboard)"]
  end

  GW["api-gateway :3000<br/>JWT check + rate limiting"]

  subgraph services["Backend services (Express, one MongoDB each)"]
    AUTH["auth-service :3001<br/>users, orgs, JWTs"]
    PROJ["project-service :3002<br/>projects + DSNs"]
    EV["event-service :3003<br/>ingestion"]
    WK["worker-service :3004<br/>dedupe + fingerprint"]
    IS["issue-service :3005<br/>issues, perf, logs"]
    MON["monitor-service :3006<br/>cron + uptime"]
    AL["alert-service :3007<br/>dashboards + alerts"]
  end

  MQ[("RabbitMQ<br/>topic exchange<br/>crashlens.events")]

  SDK -->|"POST /v1/events (DSN auth)"| GW
  WEB -->|"/v1/* (user JWT)"| GW
  GW --> AUTH
  GW --> PROJ
  GW --> EV
  GW --> IS
  GW --> MON
  GW --> AL

  EV -.->|"event.ingested"| MQ
  MQ -.->|"consume"| WK
  WK -.->|"issue.occurrence.detected"| MQ
  MON -.->|"issue.occurrence.detected"| MQ
  MQ -.->|"consume"| IS
  PROJ -.->|"project.* lifecycle"| MQ
  MQ -.->|"DSN cache sync"| EV

  AL -->|"reads via system JWT"| IS
  AL -->|"reads via system JWT"| MON`;

export const INGESTION_SEQUENCE_DIAGRAM = `sequenceDiagram
  autonumber
  participant App as Your app<br/>(crashlens SDK)
  participant GW as api-gateway<br/>:3000
  participant EV as event-service<br/>:3003
  participant MQ as RabbitMQ<br/>crashlens.events
  participant WK as worker-service<br/>:3004
  participant IS as issue-service<br/>:3005
  actor Eng as Engineer<br/>(dashboard)

  Note over App,EV: The DSN is the credential here - no user JWT on ingestion, by design
  App->>+GW: POST /v1/events (error + DSN)
  GW->>+EV: proxy to /api/events
  EV->>EV: validate DSN against local DsnCache
  EV--)MQ: publish event.ingested
  EV-->>-GW: 202 Accepted
  GW-->>-App: 202 Accepted

  Note over MQ,IS: Everything below is asynchronous - the app has already moved on
  MQ--)+WK: consume event.ingested
  WK->>WK: dedupe (ProcessedEvent), fingerprint,<br/>severity + stack processors
  WK--)-MQ: publish issue.occurrence.detected
  MQ--)+IS: consume occurrence
  IS->>IS: upsert Issue by fingerprint,<br/>append IssueEvent
  deactivate IS

  Eng->>+GW: GET /v1/issues (user JWT)
  GW->>+IS: proxy to /api/issues
  IS-->>-GW: grouped issues
  GW-->>-Eng: one Issue per unique error`;
