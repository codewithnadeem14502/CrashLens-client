import { Link } from "react-router-dom";
import { FiArrowRight, FiShield } from "react-icons/fi";
import { useAuth } from "../../shared/auth/useAuth";
import { ReportOverview } from "../../features/report/components/ReportOverview";
import { ReportStory } from "../../features/report/components/ReportStory";
import { ReportResults } from "../../features/report/components/ReportResults";
import { ReportBugSection } from "../../features/report/components/ReportBugSection";
import { ReportClosing } from "../../features/report/components/ReportClosing";
import { HEADLINE_STATS, REPORT_META } from "../../features/report/content/e2eReport";

// Public reference page, same family as /engineering: no session required,
// reads no account data, and renders outside WorkspaceLayout so it works
// with no sidebar and no logged-in user.
export function TestReportPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="engineering-shell">
      <header className="engineering-topbar">
        <Link className="engineering-brand" to="/" aria-label="CrashLens home">
          <span className="brand-mark small">
            <FiShield />
          </span>
          <span>CrashLens</span>
        </Link>
        <div className="report-topbar-actions">
          <Link className="text-button" to="/engineering">
            How it works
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

      <main className="engineering-page">
        <header className="issues-header">
          <div>
            <p className="eyebrow">Verification</p>
            <h1>{REPORT_META.title}</h1>
            <p className="muted">{REPORT_META.subtitle}</p>
          </div>
        </header>

        <section className="report-hero-stats" aria-label="Headline results">
          {HEADLINE_STATS.map((stat) => (
            <div className="report-stat" key={stat.label}>
              <strong>{stat.value}</strong>
              <span className="muted">{stat.label}</span>
            </div>
          ))}
        </section>

        <section className="panel engineering-panel report-meta-panel">
          <dl className="report-meta">
            <div>
              <dt>Run date</dt>
              <dd>{REPORT_META.runDate}</dd>
            </div>
            <div>
              <dt>Build under test</dt>
              <dd><code>{REPORT_META.build}</code></dd>
            </div>
            <div>
              <dt>Method</dt>
              <dd>{REPORT_META.method}</dd>
            </div>
          </dl>
        </section>

        <ReportOverview />
        <ReportStory />
        <ReportResults />
        <ReportBugSection />
        <ReportClosing />
      </main>
    </div>
  );
}

export default TestReportPage;
