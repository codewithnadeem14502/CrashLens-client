// Interview-prep material for the CrashLens walkthrough document.
//
// This is deliberately NOT rendered on the public /verification page - that
// page is what you show an interviewer; this is what you read beforehand.
// It lives beside e2eReport.js so the generated markdown can pull the hard
// numbers from there and never drift from what the page displays.
//
// Rule for anything added here: it must be defensible from the run itself
// or from the codebase. No aspirational claims - an interviewer will pull
// the thread.

export const PITCH_30_SECONDS = `CrashLens is a self-hosted error-monitoring and observability platform - the
category Sentry sits in. An app installs a small SDK, and from then on every
unhandled exception, slow request, log line and missed cron job lands in one
triage queue. It's eight Express microservices behind an API gateway, a React
dashboard, and a zero-dependency npm SDK, with MongoDB, RabbitMQ and Redis
underneath. I built all three pieces.`;

export const PITCH_2_MINUTES = `CrashLens is a self-hosted observability platform. The customer installs our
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
the SDK call through to the alert it triggered.`;

export const HOW_TO_USE = [
  "Read the pitches first - the 30-second one is your opener, the 2-minute one is what you say when they ask you to go deeper.",
  "The seven acts are your demo script. If you have a screen, open /verification and walk down it; if you don't, the acts still work as a spoken story.",
  "The bug section is your strongest single answer to \"tell me about a bug you found\" - it has a root cause, a wrong-but-tempting fix, and a better one.",
  "Skim the anticipated questions last. Don't memorise answers - know which fact each one rests on.",
];

export const ANTICIPATED_QUESTIONS = [
  {
    q: "Why microservices for this? Isn't it over-engineered?",
    a: `It's a fair challenge and I'd concede the honest version: for the current
traffic a monolith would be simpler. The split earns its keep on the
ingestion path specifically, because those components have genuinely
different scaling profiles - event-service is write-heavy and must answer in
milliseconds, worker-service is CPU-bound on fingerprinting and stack
parsing, issue-service is read-heavy for the dashboard. Decoupling them
through a queue means a slow worker can't turn into a slow 202 for the
customer. The parts that don't need it - auth, projects - are separate mostly
for blast-radius and independent deploys, which is a weaker justification and
I'd say so.`,
  },
  {
    q: "What happens if RabbitMQ goes down?",
    a: `Ingestion keeps accepting - event-service returns 202 once the event is
validated. The publish itself is the risk, and that's handled differently on
each side. Consumers (worker-service, issue-service) use a TTL + dead-letter-
exchange retry queue with an x-retry-count header and a bounded attempt
count, then dead-letter. Publishers can't use that mechanism - there's no
consumed message to redeliver - so they use a confirm channel (a plain
channel's publish() only reflects the local buffer, not broker receipt),
retry in-process with backoff, and fall back to a durable DLQ. I'd also flag
the known gap: event-service's own publisher doesn't have that wrapper yet.`,
  },
  {
    q: "How does deduplication actually work?",
    a: `worker-service builds a fingerprint source by joining six stable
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
index gives idempotency, so a redelivered queue message can't double-count.`,
  },
  {
    q: "Why is the ingestion endpoint unauthenticated?",
    a: `It isn't - it's authenticated by the DSN rather than a user JWT. The
distinction matters: a customer's production server has no user session and
can't refresh a token, so a long-lived per-project credential is the right
shape. That's the same model Sentry uses. The DSN is validated against a
local read-through cache in event-service, which is kept in sync by an async
consumer of project lifecycle events - deliberately never a synchronous call
back to project-service, because that would put another service in the
critical path of every ingest. It's still rate-limited at the gateway, since
DSN auth doesn't make it a trusted caller.`,
  },
  {
    q: "How do you stop one tenant seeing another's data?",
    a: `Every JWT carries organizationId, and every query filters on it
server-side from the token - never from a request parameter a client could
change. In the verification run I asserted that every issue returned belonged
to exactly one organization and one project. The place this got interesting
was alert-service, which reads other services' APIs on a background timer
with no user request in flight: it mints a short-lived system token scoped to
a single read permission, and the organizationId in that token is always
server-derived, either from the caller's verified JWT or from the stored
rule's own field.`,
  },
  {
    q: "What's the hardest bug you hit?",
    a: `The one I'd tell is the DSN host bug, because the interesting part is the
fix rather than the find. Every DSN the dashboard displayed pointed at
localhost - a config default that was never overridden anywhere. The tempting
fix is to set the environment variable, but that only fixes new projects,
because the DSN string was frozen into the row at creation. So I changed it
to recompute the DSN from its stored parts on every read. The host became a
property of the deployment instead of the project, which meant setting one
env var healed every existing project with no migration and no key rotation.
I verified that on a project whose database row still contained the wrong
value.`,
  },
  {
    q: "How do you know it works? Did you test it?",
    a: `Both automated and end-to-end. There are automated suites per service -
270 backend tests and 51 frontend - but the one I'd actually point at is the
black-box run: I registered a brand-new tenant through the public API, took
its DSN, pointed a genuinely separate application at it, ran every failure
mode that app can produce, and then verified each signal type arrived
correctly. Forty-two assertions across DSN correctness, grouping, tenancy,
logs, performance, monitors and alerting. The nice part was unplanned - when
I shut the test app down, the cron monitor noticed the missing heartbeat and
raised an issue on its own.`,
  },
  {
    q: "What would you do differently, or what's still weak?",
    a: `Three things I'd name before they find them. There's no shared package
across services yet, so a handful of utilities are duplicated with a
keep-them-identical convention instead of a real dependency - that's debt,
and it has already drifted once. Logging is mostly pre-interpolated strings
rather than structured fields, and correlation-ID propagation across the
queue hops isn't finished, which is exactly what you'd want when debugging
the pipeline itself. And a couple of aggregates in the query executor are
approximations - a global p95 across endpoints is the max of per-endpoint
p95s, because no service exposes a true cross-endpoint percentile yet. That
one's documented in a comment rather than quietly wrong.`,
  },
  {
    q: "Why did you write your own SDK instead of using an existing one?",
    a: `Because the SDK is the product's contract with its users, and I wanted it
to have no dependencies at all - it uses Node's raw http/https, no HTTP
client. Anything a customer installs into their production server is a
supply-chain surface, so zero dependencies is a genuine feature. It also
forced me to think about what it must never do: it redacts sensitive headers
before sending, doesn't send request bodies or query strings, and its capture
calls never throw into the host application's flow.`,
  },
];

export const NUMBERS_TO_KNOW = [
  { number: "8", meaning: "backend services (7 HTTP + 1 queue-only worker), each with its own MongoDB database" },
  { number: "3", meaning: "independent repositories - backend, React dashboard, npm SDK" },
  { number: "202", meaning: "the status code ingestion returns before any processing happens - the whole async argument in one number" },
  { number: "0", meaning: "runtime dependencies in the published SDK" },
  { number: "4", meaning: "signal types in one triage queue: errors, performance, logs, cron/uptime" },
  { number: "3", meaning: "roles - ADMIN, DEVELOPER, VIEWER; only the first two can read a project DSN" },
];

export const DEMO_SCRIPT = [
  "Open / - the landing page, one line on what it does.",
  "Open /engineering - the architecture and the ingestion sequence diagram. Talk through the 202-then-async boundary; that diagram is doing the explaining for you.",
  "Open /verification - the verification run. Scroll to the observed grouping result and point out that seven occurrences became one issue.",
  "If they want the product itself: the demo login button on /auth drops straight into a read-only workspace with real data - no signup.",
  "Keep the bug section for when they ask about debugging, not before.",
];
