// Supporting-flow copy for the engineering page. The main-flow node/edge
// data that used to live here became the Mermaid sources in diagrams.js -
// the architecture + sequence diagrams are the single description of the
// main path now.

export const SUPPORTING_FLOWS = [
  {
    id: "auth",
    title: "Authentication & authorization",
    steps: [
      "Client calls POST /v1/auth/login (or /organizations to register) - gateway-exempt from JWT, since this is how a token is obtained.",
      "auth-service verifies credentials, issues a signed access + refresh JWT (sub, organizationId, membershipId, role, permissions).",
      "Every subsequent request carries the JWT; api-gateway verifies it, then the owning service verifies it again independently.",
    ],
  },
  {
    id: "project-dsn",
    title: "Project & DSN validation",
    steps: [
      "project-service owns Project + DSN; create/regenerate publishes a project.* lifecycle event.",
      "event-service's async consumer syncs its local DsnCache - never a synchronous call back to project-service.",
      "Ingestion validates the DSN against that local cache and hard-rejects on a miss (401).",
    ],
  },
  {
    id: "monitor-uptime",
    title: "Cron & uptime monitoring (bypasses the error pipeline)",
    steps: [
      "monitor-service's cron-sweep and uptime-prober jobs run on a timer, independent of ingestion.",
      "A missed check-in, timeout, or downed probe publishes issue.occurrence.detected directly - skipping worker-service entirely.",
      "issue-service's existing fingerprint-upsert logic absorbs it onto the same Issue timeline as application errors.",
    ],
  },
  {
    id: "alerts-dashboards",
    title: "Dashboards & alerts (no RabbitMQ)",
    steps: [
      "alert-service mints a short-lived (60s), read-only system JWT for itself.",
      "It calls issue-service and monitor-service's existing HTTP APIs directly - synchronous reads, on a periodic sweep.",
      "Widget rendering, the query-builder preview, and alert-rule evaluation all reuse the same generic query executor.",
    ],
  },
  {
    id: "reliability",
    title: "Retry & dead-letter handling",
    steps: [
      "Consumers (worker-service, issue-service) requeue via a TTL+DLX pattern, tracking attempts in an x-retry-count header, up to 3 tries.",
      "Publishers (project-service, monitor-service) retry with backoff and fall back to a DLQ on exhaustion.",
      "Gap: event-service's own publisher has no retry/DLQ wrapper yet - a transient publish failure there is currently unguarded.",
    ],
  },
];
