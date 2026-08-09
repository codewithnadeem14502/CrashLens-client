# CrashLens — Interview Walkthrough & Verification Report

> **What this is.** Everything you need to explain CrashLens and prove it works.
> The factual half is generated from the same content the live report page
> (`/test-report`) renders, so the two can never disagree.
>
> **Run date:** 3 August 2026 · **Build:** `crasLens-backend @ main (post demo-login + DSN-host fixes)`
> **Result:** **42 of 42 end-to-end assertions passed**, 321 automated tests passing.

---

## How to use this document

- Read the pitches first - the 30-second one is your opener, the 2-minute one is what you say when they ask you to go deeper.
- The seven acts are your demo script. If you have a screen, open /test-report and walk down it; if you don't, the acts still work as a spoken story.
- The bug section is your strongest single answer to "tell me about a bug you found" - it has a root cause, a wrong-but-tempting fix, and a better one.
- Skim the anticipated questions last. Don't memorise answers - know which fact each one rests on.

---

## 1. The pitch

### 30 seconds

CrashLens is a self-hosted error-monitoring and observability platform - the
category Sentry sits in. An app installs a small SDK, and from then on every
unhandled exception, slow request, log line and missed cron job lands in one
triage queue. It's eight Express microservices behind an API gateway, a React
dashboard, and a zero-dependency npm SDK, with MongoDB, RabbitMQ and Redis
underneath. I built all three pieces.

### 2 minutes

CrashLens is a self-hosted observability platform. The customer installs our
npm SDK in their Node app - about five lines - and it starts reporting
exceptions, request timings, log lines and cron heartbeats.

The part I'd point at technically is the ingestion path. It's asynchronous
end to end. The SDK posts an event to the API gateway, event-service
validates the DSN against a local read-through cache and immediately returns
202 Accepted - the customer's app is never blocked on our processing. The
event then goes onto a RabbitMQ topic exchange, worker-service dedupes and
fingerprints it, publishes an occurrence, and issue-service groups it into an
Issue by that fingerprint. So a hundred identical crashes become one issue
you triage once, not a hundred rows.

Architecturally it's database-per-service - eight services, eight MongoDB
databases, no cross-service joins. Services talk over HTTP through the
gateway or asynchronously through the exchange, never into each other's
collections.

There are two credential models on purpose: the DSN authenticates machines on
the ingestion path because a customer's server has no user session, and JWTs
with role-based permissions authenticate humans on the dashboard. A VIEWER
can't even read a project's DSN, because the DSN is a write credential.

I verified the whole thing end to end by registering a fresh tenant, pointing
a genuinely separate application at it, and following every signal type from
the SDK call through to the alert it triggered.

### Numbers worth knowing cold

| Number | What it means |
|---|---|
| **8** | backend services (7 HTTP + 1 queue-only worker), each with its own MongoDB database |
| **3** | independent repositories - backend, React dashboard, npm SDK |
| **202** | the status code ingestion returns before any processing happens - the whole async argument in one number |
| **0** | runtime dependencies in the published SDK |
| **4** | signal types in one triage queue: errors, performance, logs, cron/uptime |
| **3** | roles - ADMIN, DEVELOPER, VIEWER; only the first two can read a project DSN |

### If you have a screen — demo order

1. Open / - the landing page, one line on what it does.
2. Open /engineering - the architecture and the ingestion sequence diagram. Talk through the 202-then-async boundary; that diagram is doing the explaining for you.
3. Open /test-report - the verification run. Scroll to Act V and point at occurrenceCount: 7.
4. If they want the product itself: the demo login button on /auth drops straight into a read-only workspace with real data - no signup.
5. Keep the bug section for when they ask about debugging, not before.

---

## 2. What the system is

CrashLens is a self-hosted observability platform - the category Sentry and Datadog live in. An application installs a small SDK, and from then on every unhandled exception, slow request, log line and missed cron job flows into one triage queue.

The engineering claim worth making is not "it stores errors". It's that ingestion is asynchronous and never blocks the customer's app: the SDK gets a 202 Accepted in single-digit milliseconds, and the expensive work - deduplication, fingerprinting, severity classification, grouping - happens afterwards across three services connected by RabbitMQ.

```mermaid
flowchart LR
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
  AL -->|"system JWT reads"| MON
```

Two credential types, deliberately different:

| Path | Credential | Why |
|---|---|---|
| `Customer app → /v1/events` | **DSN (in the payload)** | The app has no user session. The DSN is the credential. |
| `Dashboard → everything else` | **User JWT** | Real identity and real RBAC (ADMIN / DEVELOPER / VIEWER). |

---

## 3. The proof: an end-to-end run, act by act

**Method.** Black-box, against a live 11-container stack, driven by a real application (TripWire) using the published crashlens npm SDK.

### Act I — A new customer signs up

Nothing existed for this tenant. Registration went through the same public endpoint any stranger would use.

**Request — `POST /v1/auth/organizations`**

```json
{
  "organizationName": "Test CrashLens Org",
  "admin": {
    "name": "Test CrashLens",
    "email": "testcrashlens@gmail.com",
    "password": "TestCrash123"
  }
}
```

**Response — `201 Created`**

```json
{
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
}
```

> The first user of an organization is automatically its ADMIN.
>
> Short-lived access token (5 min) plus a rotating refresh token. Refresh tokens are stored SHA-256 hashed - the raw value is never persisted.
>
> Verified separately: signing out and back in with those credentials works, so the account is durable rather than a side effect of the registration response.

---

### Act II — A project, and the credential that identifies it

The DSN is the string a customer pastes into their app. This one line is the reason the whole run exists.

**Request — `GET /v1/projects/6a70d948b1d66a9861d566a5/dsn`**

```text
Authorization: Bearer <jwt>
```

**Response — `200 OK`**

```json
{
  "success": true,
  "data": {
    "projectId": "6a70d948b1d66a9861d566a5",
    "dsn": "crashlens://888130fea733cb370297251519377abab32479684e2a68e1@api.crashlens.online/6a70d948b1d66a9861d566a5"
  }
}
```

Seven assertions on that one string, all passing:

| # | Assertion | Result |
|---|---|---|
| 1 | No 'localhost' anywhere | ✅ |
| 2 | No ':3003' (event-service's internal port) | ✅ |
| 3 | No '127.0.0.1' | ✅ |
| 4 | Scheme is crashlens:// | ✅ |
| 5 | Host is the public gateway origin | ✅ |
| 6 | Public key present, 48 hex chars | ✅ |
| 7 | Path segment equals the real project id | ✅ |

> A VIEWER cannot read this endpoint at all - the DSN is a write credential for ingestion, so it's gated to ADMIN/DEVELOPER and stripped from every project list and detail response.

---

### Act III — Instrumenting a real application

TripWire is a separate travel-booking app - its own repository, its own database - that already depends on the published crashlens package. Its entire integration is five lines.

**TripWire — src/server.js**

```js
const crashlens = require("crashlens");

crashlens.init({
  dsn: process.env.CRASHLENS_DSN,
  endpoint: `${process.env.CRASHLENS_GATEWAY_URL}/v1/events`,
  environment: "development",
  release: "tripwire-backend@1.0.0",
  serverName: "tripwire-backend",
});
crashlens.setupGlobalHandlers();

app.use(crashlens.requestHandler());   // performance timing
app.use(crashlens.errorHandler());     // catches anything Express throws
```

**Boot output**

```text
[db] connected -> mongodb+srv://...
[priceCheck] scheduled with cron "* * * * *"
[server] TripWire backend listening on :4000
[crashlens] boot captureMessage sent: true      <- SDK reached CrashLens
```

> The DSN host (api.crashlens.online) and the transport endpoint (localhost:3000 in this run) intentionally differ. The SDK validates the DSN's structure but never dials its host - delivery goes to the explicit endpoint. That separation is what let this test use a production-shaped DSN against a local stack.

---

### Act IV — Generating real traffic

TripWire ships a simulator exposing every failure mode it can produce. All ten were run one at a time.


| Action | HTTP | Verdict | What it exercises |
|---|---|---|---|
| `search-live` | 200 | ✅ PASS | Happy-path transaction |
| `booking-live` | 200 | ✅ PASS | Happy-path transaction |
| `search-failure` | 502 | ✅ PASS | Thrown error → errorHandler capture |
| `booking-failure` | 502 | ✅ PASS | Thrown error → errorHandler capture |
| `booking-failure-spike` | 200 | ✅ PASS | 6 rapid failures → dedup / grouping |
| `operator-status-flaky` | 200 | ✅ PASS | Explicit captureException |
| `log-search-performed` | 200 | ✅ PASS | Batched log ingestion |
| `log-booking-created` | 200 | ✅ PASS | Batched log ingestion |
| `cron-job-run` | 200 | ✅ PASS | Monitor check-in (start → finish) |
| `uptime-info` | 400 | ✅ AS DESIGNED | Correctly reports it has no app-side action |

> The 502s are the point, not a problem - those actions simulate a downstream provider failing so the SDK captures them exactly as it would in production.

---

### Act V — Watching it arrive

Raw events became grouped issues. occurrenceCount: 7 is the headline - seven separate HTTP failures collapsed into one issue via content fingerprinting. That's the difference between a triage queue and a log file.

**Response — `GET /v1/issues — one record`**

```json
{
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
}
```

**Logs — 22 entries, structured, correlation-linked**

```json
{
  "entryId": "8285406c-c57b-404e-9113-444318d28bd7",
  "level": "info",
  "message": "Price-check job finished",
  "logger": "priceCheck",
  "correlationId": "706dd50a-d5a1-44dd-b4a5-91f14b1a2c3a",
  "context": { "checked": 39, "durationMs": 1102 }
}
```

**Cron monitor — four check-ins, all healthy**

```text
ok  started=18:13:03.005  duration=420ms
ok  started=18:12:00.134  duration=833ms
ok  started=18:11:20.370  duration=252ms
ok  started=18:11:00.194  duration=196ms
```

| Error name | Severity | Occurrences | Fingerprint | Title |
|---|---|---|---|---|
| `BookingProviderError` | high | **7** | `a1a16f5ec396` | Booking confirmation provider rejected… |
| `InventoryProviderError` | high | 1 | `27c87708cbcb` | Inventory provider timed out fetching… |
| `(message)` | low | 1 | `4e55c002bd83` | TripWire SDK connected |

| Method | Route | Requests | Errors | Error rate | Avg | p95 |
|---|---|---|---|---|---|---|
| `POST` | `/api/bookings` | 9 | 7 | 77.78% | 206.6ms | 730 |
| `GET` | `/api/search` | 3 | 1 | 33.33% | — | 233 |

---

### Act VI — The unplanned finale

At the end of the run TripWire was shut down. Roughly 60 seconds later, with no action from anyone, this appeared in the issue queue.

**Response — `Auto-generated issue`**

```json
{
  "fingerprint": "monitor:6a70d95fb94697a66e48a735",
  "title": "Monitor \"TripWire price check\" missed its check-in",
  "errorName": "MonitorMissed",
  "severity": "medium"
}
```

> monitor-service's background sweep noticed the heartbeat stop and published a MonitorMissed occurrence onto the same RabbitMQ routing key application errors use - so an absent cron job lands in the same triage queue as a crash, with no separate UI and no schema change.
>
> The absence of a signal is itself a signal. This was not scripted; it's the system doing its job while the run was being written up.

---

### Act VII — Alerting on it

A rule was created over the transaction error rate. Within two evaluation ticks, unprompted, it escalated to critical.

**Request — `POST /v1/alerts/rules`**

```json
{
  "name": "E2E booking error rate",
  "query": { "dataset": "transactions", "aggregate": "error_rate",
             "filters": { "projectId": "6a70...66a5" },
             "timeWindowMinutes": 60 },
  "thresholdType": "static", "direction": "above",
  "warningThreshold": 25, "criticalThreshold": 60, "resolveThreshold": 10,
  "evaluationIntervalSeconds": 30
}
```

**State after two ticks**

```text
rule       : E2E booking error rate
state      : critical
lastValue  : 66.67
thresholds : warn 25 / crit 60 / resolve 10
```

> resolveThreshold: 10 sits well below warningThreshold: 25. That gap is deliberate hysteresis - without it a metric hovering exactly on the line would fire and resolve on every tick and page someone all night. The API rejects a rule whose resolve threshold isn't on the safe side of its escalation thresholds.

---

## 4. Results

| Assertion group | Assertions | Passed |
|---|---|---|
| DSN correctness | 7 | ✅ 7 |
| Simulator actions | 10 | ✅ 10 |
| Issue grouping / fingerprinting / tenancy | 11 | ✅ 11 |
| Logs, performance, cron check-ins | 7 | ✅ 7 |
| Query executor, dashboards, alert rules | 7 | ✅ 7 |
| **Total** | **42** | **✅ 42** |

**Generic query executor** — one primitive backing dashboard widgets, the
query-builder preview and the alert engine:

| Dataset | Aggregate | Value |
|---|---|---|
| `issues` | `count` | **3** |
| `logs` | `count` | **22** |
| `logs (level=error)` | `count` | **8** |
| `transactions` | `count` | **12** |
| `transactions` | `error_rate` | **66.67** |
| `transactions` | `p95_duration_ms` | **730** |
| `monitors` | `count (unhealthy)` | **0** |

**Automated suites** — 270 backend + 51 frontend = 321 passing, 0 failing.
ESLint clean, production build green.

| Suite | Tests |
|---|---|
| `auth-service` | 23 |
| `api-gateway` | 23 |
| `project-service` | 15 |
| `issue-service` | 60 |
| `event-service` | 17 |
| `monitor-service` | 60 |
| `alert-service` | 72 |
| `crashLens-client (vitest)` | 51 |

---

## 5. The bug worth talking about

**Symptom.** Every DSN the dashboard displayed read crashlens://<key>@localhost:3003/<projectId>.

**Root cause.** project-service built the host as process.env.PUBLIC_DSN_HOST || "localhost:3003" - and PUBLIC_DSN_HOST was never set in any compose file or env template, so the fallback always won. The fallback was doubly wrong: 3003 is event-service's internal port, so even locally it pointed around the gateway rather than at it.

**Severity, honestly stated.** Misleading rather than fatal. The SDK validates the DSN's structure but never connects to its host, so instrumented apps kept working. The damage was that the dashboard handed every customer a credential naming a host they cannot reach, with no way to infer the correct one.

**The fix, and why it's the interesting part.** The naive fix is "set the env var". That leaves every existing project stuck, because the DSN string was frozen into the row at creation time. So the DSN is now recomputed from its stored parts on every read - the host became a property of the deployment rather than of the project. Setting PUBLIC_DSN_HOST now heals every existing project at once: no migration, no key rotation, no customer re-instrumenting.

```js
const buildProjectDsnPayload = (project) => ({
  projectId: project._id.toString(),
  dsn: buildDsn({
    publicKey: project.dsnPublicKey,
    projectId: project._id.toString(),
  }),
});
```

**Proof it's safe.** Ingestion authenticates on {projectId, dsnPublicKey} against event-service's local cache and never inspects the host. Verified live: a pre-existing project whose database row still contains :3003 now returns the corrected host, and an event posted with that healed DSN returned Event accepted.

**Regression guard.** Five tests now assert this, including one that fails if a generated DSN ever contains :3003 again.

---

## 6. Anticipated questions

### “Why microservices for this? Isn't it over-engineered?”

It's a fair challenge and I'd concede the honest version: for the current
traffic a monolith would be simpler. The split earns its keep on the
ingestion path specifically, because those components have genuinely
different scaling profiles - event-service is write-heavy and must answer in
milliseconds, worker-service is CPU-bound on fingerprinting and stack
parsing, issue-service is read-heavy for the dashboard. Decoupling them
through a queue means a slow worker can't turn into a slow 202 for the
customer. The parts that don't need it - auth, projects - are separate mostly
for blast-radius and independent deploys, which is a weaker justification and
I'd say so.

### “What happens if RabbitMQ goes down?”

Ingestion keeps accepting - event-service returns 202 once the event is
validated. The publish itself is the risk, and that's handled differently on
each side. Consumers (worker-service, issue-service) use a TTL + dead-letter-
exchange retry queue with an x-retry-count header and a bounded attempt
count, then dead-letter. Publishers can't use that mechanism - there's no
consumed message to redeliver - so they use a confirm channel (a plain
channel's publish() only reflects the local buffer, not broker receipt),
retry in-process with backoff, and fall back to a durable DLQ. I'd also flag
the known gap: event-service's own publisher doesn't have that wrapper yet.

### “How does deduplication actually work?”

worker-service builds a fingerprint source by joining six stable
fields - projectId, environment, event type, error name, a *normalised*
message, and the culprit (the top meaningful stack frame) - then SHA-256s it.
The normalisation is the load-bearing part: raw messages contain UUIDs,
ObjectIds, long hex strings and numbers, so "Order 4821 failed" and "Order
4822 failed" would otherwise be two issues. Those are all replaced with
placeholders - <num>, <uuid>, <objectid>, <hex> - before hashing, and file
paths get the working directory and line/column numbers stripped so the same
error fingerprints identically across machines. The fingerprint carries a
version field, so the scheme can change without silently re-grouping history.
issue-service then upserts by that fingerprint: a repeat increments
occurrenceCount and moves lastSeen rather than inserting a row. In the
verification run, seven separate booking failures collapsed onto one issue
with occurrenceCount 7. Separately, a ProcessedEvent collection with a TTL
index gives idempotency, so a redelivered queue message can't double-count.

### “Why is the ingestion endpoint unauthenticated?”

It isn't - it's authenticated by the DSN rather than a user JWT. The
distinction matters: a customer's production server has no user session and
can't refresh a token, so a long-lived per-project credential is the right
shape. That's the same model Sentry uses. The DSN is validated against a
local read-through cache in event-service, which is kept in sync by an async
consumer of project lifecycle events - deliberately never a synchronous call
back to project-service, because that would put another service in the
critical path of every ingest. It's still rate-limited at the gateway, since
DSN auth doesn't make it a trusted caller.

### “How do you stop one tenant seeing another's data?”

Every JWT carries organizationId, and every query filters on it
server-side from the token - never from a request parameter a client could
change. In the verification run I asserted that every issue returned belonged
to exactly one organization and one project. The place this got interesting
was alert-service, which reads other services' APIs on a background timer
with no user request in flight: it mints a short-lived system token scoped to
a single read permission, and the organizationId in that token is always
server-derived, either from the caller's verified JWT or from the stored
rule's own field.

### “What's the hardest bug you hit?”

The one I'd tell is the DSN host bug, because the interesting part is the
fix rather than the find. Every DSN the dashboard displayed pointed at
localhost - a config default that was never overridden anywhere. The tempting
fix is to set the environment variable, but that only fixes new projects,
because the DSN string was frozen into the row at creation. So I changed it
to recompute the DSN from its stored parts on every read. The host became a
property of the deployment instead of the project, which meant setting one
env var healed every existing project with no migration and no key rotation.
I verified that on a project whose database row still contained the wrong
value.

### “How do you know it works? Did you test it?”

Both automated and end-to-end. There are automated suites per service -
270 backend tests and 51 frontend - but the one I'd actually point at is the
black-box run: I registered a brand-new tenant through the public API, took
its DSN, pointed a genuinely separate application at it, ran every failure
mode that app can produce, and then verified each signal type arrived
correctly. Forty-two assertions across DSN correctness, grouping, tenancy,
logs, performance, monitors and alerting. The nice part was unplanned - when
I shut the test app down, the cron monitor noticed the missing heartbeat and
raised an issue on its own.

### “What would you do differently, or what's still weak?”

Three things I'd name before they find them. There's no shared package
across services yet, so a handful of utilities are duplicated with a
keep-them-identical convention instead of a real dependency - that's debt,
and it has already drifted once. Logging is mostly pre-interpolated strings
rather than structured fields, and correlation-ID propagation across the
queue hops isn't finished, which is exactly what you'd want when debugging
the pipeline itself. And a couple of aggregates in the query executor are
approximations - a global p95 across endpoints is the max of per-endpoint
p95s, because no service exposes a true cross-endpoint percentile yet. That
one's documented in a comment rather than quietly wrong.

### “Why did you write your own SDK instead of using an existing one?”

Because the SDK is the product's contract with its users, and I wanted it
to have no dependencies at all - it uses Node's raw http/https, no HTTP
client. Anything a customer installs into their production server is a
supply-chain surface, so zero dependencies is a genuine feature. It also
forced me to think about what it must never do: it redacts sensitive headers
before sending, doesn't send request bodies or query strings, and its capture
calls never throw into the host application's flow.

---

## 7. What this run demonstrates

- **Async-first ingestion.** The customer's app gets 202 immediately; dedup, fingerprinting and grouping happen across three services behind RabbitMQ, with retry queues and dead-letter queues at every consumer.
- **Fingerprint grouping.** Seven identical failures became one issue. Demonstrated in the run, not just asserted.
- **Two credential models on purpose.** DSN for machines, JWT for humans - and a VIEWER cannot read a DSN at all.
- **Database-per-service.** Eight services, eight databases, zero cross-service joins. All cross-service reads go over HTTP or the event bus.
- **Absence as a signal.** A missed cron heartbeat becomes an issue on the same routing key as a crash - one triage surface for "it broke" and "it never ran".
- **Hysteresis in alerting.** Separate fire and resolve thresholds, enforced at the API layer, because flapping alerts are how teams learn to ignore alerts.
- **Config that heals.** Deriving the DSN on read instead of storing it turned a data migration into an environment variable.

---

## 8. Test environment

| Item | Value |
|---|---|
| **Stack** | 11 containers (7 services + gateway + MongoDB + RabbitMQ + Redis + Mailpit) |
| **Tenant** | Test CrashLens Org / test-crashlens-org (created during this run) |
| **Admin** | testcrashlens@gmail.com (ADMIN) |
| **Project** | TripWire E2E (6a70d948b1d66a9861d566a5) |
| **DSN host under test** | api.crashlens.online |
| **Instrumented app** | TripWire backend, crashlens SDK, tripwire-backend@1.0.0 |
| **Dashboard** | React 19 + Vite, verified in headless Chromium |

Cleanup performed: TripWire's configuration was restored to its production
values, and the temporary project created for DSN verification was archived.

---

*Every number, payload and log line in sections 2–5 was captured from the run
itself — nothing is illustrative. Regenerate with `npm run report:md` after
any future run.*
