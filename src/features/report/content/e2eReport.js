// Content for the public end-to-end verification report page.
//
// Every number, payload and log line here was captured from a real run on
// 3 Aug 2026 against a live 11-container stack driven by TripWire (a
// separate application using the published `crashlens` SDK). Nothing is
// illustrative - if a figure changes, re-run the test and update it here
// rather than editing it to look better.

export const REPORT_META = {
  title: "End-to-end verification",
  subtitle:
    "A full black-box run of CrashLens: a brand-new tenant, a real third-party app, and every signal type followed from the SDK call to the alert it triggers.",
  runDate: "3 August 2026",
  build: "crasLens-backend @ main (post demo-login + DSN-host fixes)",
  method:
    "Black-box, against a live 11-container stack, driven by a real application (TripWire) using the published crashlens npm SDK.",
};

export const HEADLINE_STATS = [
  // Keep in sync with ASSERTION_GROUPS below - TestReportPage.test.jsx
  // fails if the headline and the per-group counts ever disagree.
  { value: "42/42", label: "End-to-end assertions passed" },
  { value: "270", label: "Backend tests passing, 0 failing" },
  { value: "10/10", label: "Simulator actions behaved as designed" },
  { value: "0", label: "Failed requests in the browser session" },
];

export const SUMMARY = [
  "CrashLens is a self-hosted observability platform - the category Sentry and Datadog live in. An application installs a small SDK, and from then on every unhandled exception, slow request, log line and missed cron job flows into one triage queue.",
  "The engineering claim worth making is not \"it stores errors\". It's that ingestion is asynchronous and never blocks the customer's app: the SDK gets a 202 Accepted in single-digit milliseconds, and the expensive work - deduplication, fingerprinting, severity classification, grouping - happens afterwards across three services connected by RabbitMQ.",
];

export const CREDENTIAL_MODEL = [
  {
    path: "Customer app → /v1/events",
    credential: "DSN (in the payload)",
    why: "The app has no user session. The DSN is the credential.",
  },
  {
    path: "Dashboard → everything else",
    credential: "User JWT",
    why: "Real identity and real RBAC (ADMIN / DEVELOPER / VIEWER).",
  },
];

export const ARCHITECTURE_DIAGRAM = `flowchart LR
  subgraph clients["Clients"]
    SDK["crashlens SDK<br/>(customer's app)"]
    WEB["React dashboard"]
  end

  GW["api-gateway :3000<br/>JWT check + rate limiting"]

  subgraph services["Backend services (one MongoDB each)"]
    AUTH["auth-service :3001"]
    PROJ["project-service :3002"]
    EV["event-service :3003"]
    WK["worker-service :3004"]
    IS["issue-service :3005"]
    MON["monitor-service :3006"]
    AL["alert-service :3007"]
  end

  MQ[("RabbitMQ<br/>crashlens.events")]

  SDK -->|"POST /v1/events (DSN)"| GW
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
  AL -->|"system JWT reads"| IS
  AL -->|"system JWT reads"| MON`;

// ---- the narrative -----------------------------------------------------

export const ACTS = [
  {
    id: "signup",
    act: "Act I",
    title: "A new customer signs up",
    lede: "Nothing existed for this tenant. Registration went through the same public endpoint any stranger would use.",
    blocks: [
      {
        kind: "request",
        label: "POST /v1/auth/organizations",
        code: `{
  "organizationName": "Test CrashLens Org",
  "admin": {
    "name": "Test CrashLens",
    "email": "testcrashlens@gmail.com",
    "password": "TestCrash123"
  }
}`,
      },
      {
        kind: "response",
        label: "201 Created",
        code: `{
  "success": true,
  "message": "Organization and admin created successfully",
  "data": {
    "user":         { "id": "6a70d936a4934983c5f31e3c",
                      "email": "testcrashlens@gmail.com",
                      "status": "active" },
    "organization": { "name": "Test CrashLens Org",
                      "slug": "test-crashlens-org",
                      "status": "active" },
    "membership":   { "role": "admin",
                      "permissions": ["organization:view", "project:create", "..."] },
    "accessToken":  "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "b3f1...<128 hex>"
  }
}`,
      },
    ],
    notes: [
      "The first user of an organization is automatically its ADMIN.",
      "Short-lived access token (5 min) plus a rotating refresh token. Refresh tokens are stored SHA-256 hashed - the raw value is never persisted.",
      "Verified separately: signing out and back in with those credentials works, so the account is durable rather than a side effect of the registration response.",
    ],
  },
  {
    id: "dsn",
    act: "Act II",
    title: "A project, and the credential that identifies it",
    lede: "The DSN is the string a customer pastes into their app. This one line is the reason the whole run exists.",
    blocks: [
      {
        kind: "request",
        label: "GET /v1/projects/6a70d948b1d66a9861d566a5/dsn",
        code: `Authorization: Bearer <jwt>`,
      },
      {
        kind: "response",
        label: "200 OK",
        code: `{
  "success": true,
  "data": {
    "projectId": "6a70d948b1d66a9861d566a5",
    "dsn": "crashlens://888130fea733cb370297251519377abab32479684e2a68e1@api.crashlens.online/6a70d948b1d66a9861d566a5"
  }
}`,
      },
    ],
    notes: [
      "A VIEWER cannot read this endpoint at all - the DSN is a write credential for ingestion, so it's gated to ADMIN/DEVELOPER and stripped from every project list and detail response.",
    ],
  },
  {
    id: "instrument",
    act: "Act III",
    title: "Instrumenting a real application",
    lede: "TripWire is a separate travel-booking app - its own repository, its own database - that already depends on the published crashlens package. Its entire integration is five lines.",
    blocks: [
      {
        kind: "code",
        label: "TripWire — src/server.js",
        code: `const crashlens = require("crashlens");

crashlens.init({
  dsn: process.env.CRASHLENS_DSN,
  endpoint: \`\${process.env.CRASHLENS_GATEWAY_URL}/v1/events\`,
  environment: "development",
  release: "tripwire-backend@1.0.0",
  serverName: "tripwire-backend",
});
crashlens.setupGlobalHandlers();

app.use(crashlens.requestHandler());   // performance timing
app.use(crashlens.errorHandler());     // catches anything Express throws`,
      },
      {
        kind: "output",
        label: "Boot output",
        code: `[db] connected -> mongodb+srv://...
[priceCheck] scheduled with cron "* * * * *"
[server] TripWire backend listening on :4000
[crashlens] boot captureMessage sent: true      <- SDK reached CrashLens`,
      },
    ],
    notes: [
      "The DSN host (api.crashlens.online) and the transport endpoint (localhost:3000 in this run) intentionally differ. The SDK validates the DSN's structure but never dials its host - delivery goes to the explicit endpoint. That separation is what let this test use a production-shaped DSN against a local stack.",
    ],
  },
  {
    id: "traffic",
    act: "Act IV",
    title: "Generating real traffic",
    lede: "TripWire ships a simulator exposing every failure mode it can produce. All ten were run one at a time.",
    blocks: [],
    notes: [
      "The 502s are the point, not a problem - those actions simulate a downstream provider failing so the SDK captures them exactly as it would in production.",
    ],
  },
  {
    id: "arrive",
    act: "Act V",
    title: "Watching it arrive",
    lede: "Raw events became grouped issues. occurrenceCount: 7 is the headline - seven separate HTTP failures collapsed into one issue via content fingerprinting. That's the difference between a triage queue and a log file.",
    blocks: [
      {
        kind: "response",
        label: "GET /v1/issues — one record",
        code: `{
  "id": "6a70d9bd255c7b10c8e41e60",
  "fingerprint": "a1a16f5ec3967264bab922c44a95c931086751904f2eacb468ddf871413acd25",
  "fingerprintVersion": "v1",
  "title": "Booking confirmation provider rejected the request",
  "errorName": "BookingProviderError",
  "culprit": "Object.confirmBooking:/.../src/services/bookingService.js",
  "severity": "high",
  "status": "unresolved",
  "occurrenceCount": 7,
  "firstSeen": "2026-08-03T18:11:09.855Z",
  "lastSeen":  "2026-08-03T18:11:13.755Z",
  "lastRelease": "tripwire-backend@1.0.0",
  "regression": false
}`,
      },
      {
        kind: "output",
        label: "Logs — 22 entries, structured, correlation-linked",
        code: `{
  "entryId": "8285406c-c57b-404e-9113-444318d28bd7",
  "level": "info",
  "message": "Price-check job finished",
  "logger": "priceCheck",
  "correlationId": "706dd50a-d5a1-44dd-b4a5-91f14b1a2c3a",
  "context": { "checked": 39, "durationMs": 1102 }
}`,
      },
      {
        kind: "output",
        label: "Cron monitor — four check-ins, all healthy",
        code: `ok  started=18:13:03.005  duration=420ms
ok  started=18:12:00.134  duration=833ms
ok  started=18:11:20.370  duration=252ms
ok  started=18:11:00.194  duration=196ms`,
      },
    ],
    notes: [],
  },
  {
    id: "missed",
    act: "Act VI",
    title: "The unplanned finale",
    lede: "At the end of the run TripWire was shut down. Roughly 60 seconds later, with no action from anyone, this appeared in the issue queue.",
    blocks: [
      {
        kind: "response",
        label: "Auto-generated issue",
        code: `{
  "fingerprint": "monitor:6a70d95fb94697a66e48a735",
  "title": "Monitor \\"TripWire price check\\" missed its check-in",
  "errorName": "MonitorMissed",
  "severity": "medium"
}`,
      },
    ],
    notes: [
      "monitor-service's background sweep noticed the heartbeat stop and published a MonitorMissed occurrence onto the same RabbitMQ routing key application errors use - so an absent cron job lands in the same triage queue as a crash, with no separate UI and no schema change.",
      "The absence of a signal is itself a signal. This was not scripted; it's the system doing its job while the run was being written up.",
    ],
    highlight: true,
  },
  {
    id: "alert",
    act: "Act VII",
    title: "Alerting on it",
    lede: "A rule was created over the transaction error rate. Within two evaluation ticks, unprompted, it escalated to critical.",
    blocks: [
      {
        kind: "request",
        label: "POST /v1/alerts/rules",
        code: `{
  "name": "E2E booking error rate",
  "query": { "dataset": "transactions", "aggregate": "error_rate",
             "filters": { "projectId": "6a70...66a5" },
             "timeWindowMinutes": 60 },
  "thresholdType": "static", "direction": "above",
  "warningThreshold": 25, "criticalThreshold": 60, "resolveThreshold": 10,
  "evaluationIntervalSeconds": 30
}`,
      },
      {
        kind: "output",
        label: "State after two ticks",
        code: `rule       : E2E booking error rate
state      : critical
lastValue  : 66.67
thresholds : warn 25 / crit 60 / resolve 10`,
      },
    ],
    notes: [
      "resolveThreshold: 10 sits well below warningThreshold: 25. That gap is deliberate hysteresis - without it a metric hovering exactly on the line would fire and resolve on every tick and page someone all night. The API rejects a rule whose resolve threshold isn't on the safe side of its escalation thresholds.",
    ],
  },
];

// ---- tables ------------------------------------------------------------

export const DSN_ASSERTIONS = [
  "No 'localhost' anywhere",
  "No ':3003' (event-service's internal port)",
  "No '127.0.0.1'",
  "Scheme is crashlens://",
  "Host is the public gateway origin",
  "Public key present, 48 hex chars",
  "Path segment equals the real project id",
];

export const SIMULATOR_ACTIONS = [
  { action: "search-live", http: "200", verdict: "pass", exercises: "Happy-path transaction" },
  { action: "booking-live", http: "200", verdict: "pass", exercises: "Happy-path transaction" },
  { action: "search-failure", http: "502", verdict: "pass", exercises: "Thrown error → errorHandler capture" },
  { action: "booking-failure", http: "502", verdict: "pass", exercises: "Thrown error → errorHandler capture" },
  { action: "booking-failure-spike", http: "200", verdict: "pass", exercises: "6 rapid failures → dedup / grouping" },
  { action: "operator-status-flaky", http: "200", verdict: "pass", exercises: "Explicit captureException" },
  { action: "log-search-performed", http: "200", verdict: "pass", exercises: "Batched log ingestion" },
  { action: "log-booking-created", http: "200", verdict: "pass", exercises: "Batched log ingestion" },
  { action: "cron-job-run", http: "200", verdict: "pass", exercises: "Monitor check-in (start → finish)" },
  { action: "uptime-info", http: "400", verdict: "by-design", exercises: "Correctly reports it has no app-side action" },
];

export const ISSUES_OBSERVED = [
  { errorName: "BookingProviderError", severity: "high", occurrences: 7, fingerprint: "a1a16f5ec396", title: "Booking confirmation provider rejected…" },
  { errorName: "InventoryProviderError", severity: "high", occurrences: 1, fingerprint: "27c87708cbcb", title: "Inventory provider timed out fetching…" },
  { errorName: "(message)", severity: "low", occurrences: 1, fingerprint: "4e55c002bd83", title: "TripWire SDK connected" },
];

export const PERFORMANCE_OBSERVED = [
  { method: "POST", route: "/api/bookings", requests: 9, errors: 7, errorRate: "77.78%", avg: "206.6ms", p50: "150", p95: "730", p99: "730" },
  { method: "GET", route: "/api/search", requests: 3, errors: 1, errorRate: "33.33%", avg: "—", p50: "—", p95: "233", p99: "—" },
];

export const QUERY_EXECUTOR_RESULTS = [
  { dataset: "issues", aggregate: "count", value: "3" },
  { dataset: "logs", aggregate: "count", value: "22" },
  { dataset: "logs (level=error)", aggregate: "count", value: "8" },
  { dataset: "transactions", aggregate: "count", value: "12" },
  { dataset: "transactions", aggregate: "error_rate", value: "66.67" },
  { dataset: "transactions", aggregate: "p95_duration_ms", value: "730" },
  { dataset: "monitors", aggregate: "count (unhealthy)", value: "0" },
];

export const ASSERTION_GROUPS = [
  { group: "DSN correctness", count: 7, passed: 7 },
  { group: "Simulator actions", count: 10, passed: 10 },
  { group: "Issue grouping / fingerprinting / tenancy", count: 11, passed: 11 },
  { group: "Logs, performance, cron check-ins", count: 7, passed: 7 },
  { group: "Query executor, dashboards, alert rules", count: 7, passed: 7 },
];

export const SUITE_RESULTS = [
  { suite: "auth-service", tests: 23 },
  { suite: "api-gateway", tests: 23 },
  { suite: "project-service", tests: 15 },
  { suite: "issue-service", tests: 60 },
  { suite: "event-service", tests: 17 },
  { suite: "monitor-service", tests: 60 },
  { suite: "alert-service", tests: 72 },
  { suite: "crashLens-client (vitest)", tests: 51 },
];

// ---- the bug -----------------------------------------------------------

export const BUG_REPORT = {
  symptom: "Every DSN the dashboard displayed read crashlens://<key>@localhost:3003/<projectId>.",
  rootCause:
    "project-service built the host as process.env.PUBLIC_DSN_HOST || \"localhost:3003\" - and PUBLIC_DSN_HOST was never set in any compose file or env template, so the fallback always won. The fallback was doubly wrong: 3003 is event-service's internal port, so even locally it pointed around the gateway rather than at it.",
  severity:
    "Misleading rather than fatal. The SDK validates the DSN's structure but never connects to its host, so instrumented apps kept working. The damage was that the dashboard handed every customer a credential naming a host they cannot reach, with no way to infer the correct one.",
  fixCode: `const buildProjectDsnPayload = (project) => ({
  projectId: project._id.toString(),
  dsn: buildDsn({
    publicKey: project.dsnPublicKey,
    projectId: project._id.toString(),
  }),
});`,
  fixNarrative:
    "The naive fix is \"set the env var\". That leaves every existing project stuck, because the DSN string was frozen into the row at creation time. So the DSN is now recomputed from its stored parts on every read - the host became a property of the deployment rather than of the project. Setting PUBLIC_DSN_HOST now heals every existing project at once: no migration, no key rotation, no customer re-instrumenting.",
  proof:
    "Ingestion authenticates on {projectId, dsnPublicKey} against event-service's local cache and never inspects the host. Verified live: a pre-existing project whose database row still contains :3003 now returns the corrected host, and an event posted with that healed DSN returned Event accepted.",
  guard: "Five tests now assert this, including one that fails if a generated DSN ever contains :3003 again.",
};

export const TALKING_POINTS = [
  {
    title: "Async-first ingestion",
    body: "The customer's app gets 202 immediately; dedup, fingerprinting and grouping happen across three services behind RabbitMQ, with retry queues and dead-letter queues at every consumer.",
  },
  {
    title: "Fingerprint grouping",
    body: "Seven identical failures became one issue. Demonstrated in the run, not just asserted.",
  },
  {
    title: "Two credential models on purpose",
    body: "DSN for machines, JWT for humans - and a VIEWER cannot read a DSN at all.",
  },
  {
    title: "Database-per-service",
    body: "Eight services, eight databases, zero cross-service joins. All cross-service reads go over HTTP or the event bus.",
  },
  {
    title: "Absence as a signal",
    body: "A missed cron heartbeat becomes an issue on the same routing key as a crash - one triage surface for \"it broke\" and \"it never ran\".",
  },
  {
    title: "Hysteresis in alerting",
    body: "Separate fire and resolve thresholds, enforced at the API layer, because flapping alerts are how teams learn to ignore alerts.",
  },
  {
    title: "Config that heals",
    body: "Deriving the DSN on read instead of storing it turned a data migration into an environment variable.",
  },
];

export const ENVIRONMENT = [
  { key: "Stack", value: "11 containers (7 services + gateway + MongoDB + RabbitMQ + Redis + Mailpit)" },
  { key: "Tenant", value: "Test CrashLens Org / test-crashlens-org (created during this run)" },
  { key: "Admin", value: "testcrashlens@gmail.com (ADMIN)" },
  { key: "Project", value: "TripWire E2E (6a70d948b1d66a9861d566a5)" },
  { key: "DSN host under test", value: "api.crashlens.online" },
  { key: "Instrumented app", value: "TripWire backend, crashlens SDK, tripwire-backend@1.0.0" },
  { key: "Dashboard", value: "React 19 + Vite, verified in headless Chromium" },
];
