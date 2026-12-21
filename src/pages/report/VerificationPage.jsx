import { Link } from "react-router-dom";
import {
  FiArrowRight,
  FiCheckCircle,
  FiInfo,
  FiShield,
} from "react-icons/fi";
import { useAuth } from "../../shared/auth/useAuth";
import { SiteFooter } from "../../shared/components/SiteFooter";
import {
  ASSERTION_GROUPS,
  BUG_REPORT,
  REPORT_META,
  SIMULATOR_ACTIONS,
  SUITE_RESULTS,
} from "../../features/report/content/e2eReport";

const BACKEND_SUITES = SUITE_RESULTS.filter(
  (suite) => suite.suite !== "crashLens-client (vitest)",
);

const BACKEND_TEST_COUNT = BACKEND_SUITES.reduce(
  (total, suite) => total + suite.tests,
  0,
);

const FRONTEND_TEST_COUNT = SUITE_RESULTS.find(
  (suite) => suite.suite === "crashLens-client (vitest)",
)?.tests;

const ASSERTION_COUNT = ASSERTION_GROUPS.reduce(
  (total, group) => total + group.count,
  0,
);

const PASSED_ASSERTION_COUNT = ASSERTION_GROUPS.reduce(
  (total, group) => total + group.passed,
  0,
);

const SIMULATOR_ACTIONS_AS_DESIGNED_COUNT = SIMULATOR_ACTIONS.filter(
  (action) => action.verdict === "pass" || action.verdict === "by-design",
).length;

const OBSERVED_OUTCOMES = [
  {
    value: "7 → 1",
    label: "Repeated booking failures grouped into one issue",
  },
  {
    value: "22",
    label: "Structured logs captured during the run",
  },
  {
    value: "12",
    label: "Transactions recorded across two routes",
  },
  {
    value: "Critical",
    label: "Alert escalated after threshold evaluation",
  },
];

export function VerificationPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="engineering-shell verification-shell">
      <header className="engineering-topbar">
        <Link className="engineering-brand" to="/" aria-label="CrashLens home">
          <span className="brand-mark small">
            <FiShield />
          </span>
          <span>CrashLens</span>
        </Link>
        <div className="report-topbar-actions">
          <Link className="text-button" to="/engineering">
            Engineering
          </Link>
          <Link
            className="primary-button"
            to={isAuthenticated ? "/workspace/projects" : "/auth"}
          >
            {isAuthenticated ? "Open dashboard" : "Sign in"}
            <FiArrowRight />
          </Link>
        </div>
      </header>

      <main className="engineering-page verification-page">
        <section className="verification-hero">
          <div className="verification-hero-copy">
            <p className="verification-eyebrow">
              <FiCheckCircle aria-hidden="true" />
              System verification · {REPORT_META.runDate}
            </p>
            <h1>{REPORT_META.title}</h1>
            <p className="verification-lede">{REPORT_META.subtitle}</p>
          </div>
          <div className="verification-score" aria-label="End-to-end assertion result">
            <span>End-to-end assertions</span>
            <strong>{PASSED_ASSERTION_COUNT}/{ASSERTION_COUNT}</strong>
            <small>passed in this run</small>
          </div>
        </section>

        <section className="verification-metrics" aria-label="Verification metrics">
          <article className="verification-metric">
            <strong>{BACKEND_TEST_COUNT}</strong>
            <span>Backend tests passed</span>
          </article>
          <article className="verification-metric">
            <strong>{FRONTEND_TEST_COUNT}</strong>
            <span>Dashboard tests passed</span>
          </article>
          <article className="verification-metric">
            <strong>
              {SIMULATOR_ACTIONS_AS_DESIGNED_COUNT}/{SIMULATOR_ACTIONS.length}
            </strong>
            <span>Simulator actions behaved as designed</span>
          </article>
          <article className="verification-metric">
            <strong>{REPORT_META.runDate}</strong>
            <span>Run date</span>
          </article>
        </section>

        <section className="panel engineering-panel verification-section">
          <div className="panel-heading">
            <h2>Executive summary</h2>
          </div>
          <p>
            The run validated the primary observability workflow against a
            real application: SDK events were accepted, asynchronous processing
            produced grouped issues and supporting telemetry, and an alert
            evaluated against the resulting transaction data. All recorded
            end-to-end assertions passed.
          </p>
          <div className="verification-outcomes">
            {OBSERVED_OUTCOMES.map((outcome) => (
              <article className="verification-outcome" key={outcome.label}>
                <strong>{outcome.value}</strong>
                <span>{outcome.label}</span>
              </article>
            ))}
          </div>
        </section>

        <section className="panel engineering-panel verification-section">
          <div className="panel-heading">
            <h2>Validation coverage</h2>
            <p className="muted">
              Assertion groups exercised across the end-to-end run.
            </p>
          </div>
          <div className="verification-coverage">
            {ASSERTION_GROUPS.map((group) => (
              <div className="verification-coverage-row" key={group.group}>
                <span>{group.group}</span>
                <span className="verification-coverage-result">
                  <FiCheckCircle aria-hidden="true" />
                  {group.passed}/{group.count} passed
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="panel engineering-panel verification-section">
          <div className="panel-heading">
            <h2>Engineering finding</h2>
            <p className="muted">
              A customer-facing DSN generation defect was corrected and
              verified as part of this work.
            </p>
          </div>
          <dl className="verification-finding">
            <div>
              <dt>Impact</dt>
              <dd>{BUG_REPORT.severity}</dd>
            </div>
            <div>
              <dt>Root cause</dt>
              <dd>{BUG_REPORT.rootCause}</dd>
            </div>
            <div>
              <dt>Resolution</dt>
              <dd>{BUG_REPORT.fixNarrative}</dd>
            </div>
            <div>
              <dt>Verification</dt>
              <dd>{BUG_REPORT.proof} {BUG_REPORT.guard}</dd>
            </div>
          </dl>
        </section>

        <section className="panel engineering-panel verification-section">
          <div className="panel-heading">
            <h2>Run context & limits</h2>
          </div>
          <div className="verification-context">
            <div>
              <span>Method</span>
              <strong>Black-box integration run</strong>
            </div>
            <div>
              <span>Environment</span>
              <strong>11-container stack</strong>
            </div>
            <div>
              <span>Instrumented client</span>
              <strong>TripWire using the published SDK</strong>
            </div>
            <div>
              <span>Dashboard check</span>
              <strong>Headless Chromium</strong>
            </div>
          </div>
          <p className="verification-caveat">
            <FiInfo aria-hidden="true" />
            This report documents one integration run. It is evidence of the
            covered workflows, not a load test, security assessment, or
            production availability claim.
          </p>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

export default VerificationPage;
