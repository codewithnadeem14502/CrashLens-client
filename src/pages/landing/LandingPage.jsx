import { Link } from "react-router-dom";
import {
  FiActivity,
  FiArrowRight,
  FiCheckCircle,
  FiFileText,
  FiRadio,
  FiShield,
  FiUploadCloud,
} from "react-icons/fi";
import { useAuth } from "../../shared/auth/useAuth";
import { DemoLoginButton } from "../../features/auth/components/DemoLoginButton";
import { SiteFooter } from "../../shared/components/SiteFooter";
import { LiveIssueStream } from "./LiveIssueStream";
import { useScrollReveal } from "./useScrollReveal";

const SIGNALS = [
  { icon: FiShield, label: "Errors" },
  { icon: FiActivity, label: "Traces" },
  { icon: FiFileText, label: "Logs" },
  { icon: FiRadio, label: "Cron & uptime" },
];

const PIPELINE = [
  {
    icon: FiUploadCloud,
    label: "Capture",
    title: "Bring production signals in",
    description:
      "Collect exceptions, request traces, logs, scheduled check-ins, and uptime events.",
  },
  {
    icon: FiActivity,
    label: "Correlate",
    title: "Keep the useful context together",
    description:
      "Group repeat errors and inspect the related request, performance, and log context.",
  },
  {
    icon: FiCheckCircle,
    label: "Triage",
    title: "Give engineers a clear place to act",
    description:
      "Bring the highest-priority issue forward with the context to investigate it.",
  },
];

const CAPABILITIES = [
  {
    icon: FiShield,
    title: "Errors & issue grouping",
    description:
      "Capture stack traces and request context, then group repeat events into issues your team can triage once.",
    outcome: "See the exception, environment, and request context together.",
  },
  {
    icon: FiActivity,
    title: "Performance tracing",
    description:
      "Follow endpoint throughput, latency percentiles, and error rates to spot slow requests and regressions.",
    outcome: "Find where a request slows down before digging through logs.",
  },
  {
    icon: FiFileText,
    title: "Logs, dashboards & alerts",
    description:
      "Search logs, connect them to traces, and build dashboards and threshold alerts from the same signals.",
    outcome: "Move from a chart or alert straight to the supporting detail.",
  },
  {
    icon: FiRadio,
    title: "Cron & uptime monitoring",
    description:
      "Track scheduled job check-ins and endpoint availability alongside application errors.",
    outcome: "Notice missed jobs and outages in the same triage workflow.",
  },
];

export function LandingPage() {
  const { isAuthenticated } = useAuth();
  const revealRef = useScrollReveal();
  const ctaTo = isAuthenticated ? "/workspace/projects" : "/auth";
  const ctaLabel = isAuthenticated ? "Open dashboard" : "Start monitoring";

  return (
    <div className="landing-page" ref={revealRef}>
      <header className="landing-nav">
        <div className="landing-nav-inner">
          <Link className="landing-nav-brand" to="/" aria-label="CrashLens home">
            <span className="brand-mark small">
              <FiShield />
            </span>
            <span>CrashLens</span>
          </Link>
          <nav aria-label="Primary navigation" className="landing-nav-actions">
            <a className="text-button" href="#workflow">
              How it works
            </a>
            <Link className="text-button" to="/engineering">
              Engineering
            </Link>
            <Link className="text-button" to="/verification">
              Verification
            </Link>
            {!isAuthenticated && (
              <Link className="text-button" to="/auth">
                Sign in
              </Link>
            )}
            <Link className="primary-button" to={ctaTo}>
              {ctaLabel}
              <FiArrowRight />
            </Link>
          </nav>
        </div>
      </header>

      <section className="landing-hero">
        <div className="landing-hero-aurora" aria-hidden="true" />
        <div className="landing-hero-grid" aria-hidden="true" />
        <div className="landing-hero-inner">
          <div className="landing-hero-copy">
            <span className="landing-eyebrow">
              <FiShield /> Observability for the moments that matter
            </span>
            <h1 className="landing-title">
              See the full story behind <span>every production issue.</span>
            </h1>
            <p className="landing-subtitle">
              CrashLens brings errors, traces, logs, and uptime into one
              issue-focused workspace, so engineers can move from alert to
              root cause without switching tools.
            </p>
            <div className="landing-cta-row">
              <Link className="primary-button" to={ctaTo}>
                {ctaLabel}
                <FiArrowRight />
              </Link>
              {!isAuthenticated && <DemoLoginButton />}
            </div>
            <div className="landing-trust-row" aria-label="Getting started benefits">
              <span><FiCheckCircle /> Simple SDK setup</span>
              <span><FiCheckCircle /> No credit card</span>
              <span><FiCheckCircle /> Demo, no sign-up</span>
            </div>
          </div>

          <div className="landing-preview-wrap">
            <div className="landing-preview-glow" aria-hidden="true" />
            <div className="landing-preview-card">
              <div className="landing-preview-topbar">
                <span><i /> Live production signals</span>
                <span className="landing-preview-status">Monitoring</span>
              </div>
              <LiveIssueStream />
              <div className="landing-preview-footer">
                <span>Errors</span>
                <strong>Grouped automatically</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="landing-signal-strip" aria-label="Signals unified by CrashLens">
        <div className="landing-signal-strip-inner">
          <span className="landing-signal-intro">One workspace for</span>
          <ul className="landing-signal-list">
            {SIGNALS.map((signal) => (
              <li key={signal.label}>
                <signal.icon aria-hidden="true" />
                <span>{signal.label}</span>
              </li>
            ))}
          </ul>
          <span className="landing-signal-outcome">One prioritized issue queue</span>
        </div>
      </section>

      <section
        aria-labelledby="landing-workflow-title"
        className="landing-pipeline-section"
        id="workflow"
      >
        <div className="landing-flow-section-header landing-reveal">
          <span className="landing-flow-eyebrow">From signal to action</span>
          <h2 className="landing-flow-title" id="landing-workflow-title">
            A clearer next step when production breaks.
          </h2>
          <p className="landing-flow-description">
            Each event arrives with the context engineers need to investigate
            what happened and decide what to do next.
          </p>
        </div>
        <ol className="landing-pipeline">
          {PIPELINE.map((step) => (
            <li className="landing-pipeline-step landing-reveal" key={step.title}>
              <div className="landing-pipeline-card-top">
                <span className="landing-pipeline-icon"><step.icon /></span>
                <span className="landing-pipeline-label">{step.label}</span>
              </div>
              <div className="landing-pipeline-copy">
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section
        aria-labelledby="landing-capabilities-title"
        className="landing-capabilities-section"
        id="capabilities"
      >
        <div className="landing-flow-section-header landing-reveal">
          <span className="landing-flow-eyebrow">Built for investigation</span>
          <h2 className="landing-flow-title" id="landing-capabilities-title">
            The details you need, where you need them.
          </h2>
          <p className="landing-flow-description">
            Follow an issue across the signals that explain its impact, without
            piecing the story together by hand.
          </p>
        </div>
        <div className="landing-capability-grid">
          {CAPABILITIES.map((capability) => (
            <article className="landing-capability landing-reveal" key={capability.title}>
              <span className="landing-capability-icon">
                <capability.icon aria-hidden="true" />
              </span>
              <div className="landing-capability-copy">
                <h3>{capability.title}</h3>
                <p>{capability.description}</p>
                <span>{capability.outcome}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section
        aria-labelledby="landing-footer-cta-title"
        className="landing-footer-cta landing-reveal"
      >
        <div className="landing-footer-cta-copy">
          <span className="landing-flow-eyebrow">A better incident workflow</span>
          <h2 className="landing-flow-title" id="landing-footer-cta-title">
            Spend less time rebuilding the incident story.
          </h2>
          <p className="landing-flow-description">
            Start monitoring errors, traces, logs, and uptime in one shared workspace.
          </p>
        </div>
        <Link className="primary-button" to={ctaTo}>
          {ctaLabel}
          <FiArrowRight />
        </Link>
      </section>

      <SiteFooter />
    </div>
  );
}
