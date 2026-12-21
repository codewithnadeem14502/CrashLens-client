// Confirmed capabilities, grouped by the operational outcome they support.
export const FEATURES = [
  {
    phase: "Capture",
    name: "Error monitoring",
    owner: "event-service · worker-service · issue-service",
    description:
      "Capture application exceptions, then deduplicate and fingerprint repeats into a single issue.",
  },
  {
    phase: "Investigate",
    name: "Performance & logs",
    owner: "event-service · issue-service",
    description:
      "Connect route latency, status codes, and searchable structured logs to the failures they help explain.",
  },
  {
    phase: "Monitor",
    name: "Cron & uptime",
    owner: "monitor-service",
    description:
      "Turn missed job check-ins and failed URL probes into signals engineers can act on.",
  },
  {
    phase: "Triage",
    name: "Issue management",
    owner: "issue-service",
    description:
      "Review an issue's full occurrence history, then resolve or ignore it without losing its event trail.",
  },
  {
    phase: "Explore",
    name: "Dashboards & alerts",
    owner: "alert-service",
    description:
      "Build views across issues, logs, performance, and monitors; reuse queries for threshold-based alerts.",
  },
  {
    phase: "Govern",
    name: "Projects & team access",
    owner: "project-service · auth-service",
    description:
      "Manage project-scoped DSNs and team roles, keeping ingestion credentials separate from dashboard access.",
  },
];
