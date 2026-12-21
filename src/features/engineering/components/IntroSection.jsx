import { FiArrowRight } from "react-icons/fi";

const PROJECT_METRICS = [
  {
    value: "08",
    label: "Express services",
    detail: "One gateway + seven domain services",
  },
  {
    value: "02",
    label: "Core pipeline events",
    detail: "event.ingested + issue.occurrence.detected",
  },
  {
    value: "202",
    label: "Immediate acknowledgement",
    detail: "Accepted before background processing completes",
  },
];

export function IntroSection() {
  return (
    <>
      <section className="engineering-hero">
        <div className="engineering-hero-copy">
          <p className="eyebrow">PROJECT BRIEF / OBSERVABILITY</p>
          <h1>CrashLens</h1>
          <p className="engineering-hero-lede">
            Turn production failures into clear, actionable issues.
          </p>
          <p className="muted engineering-hero-description">
            CrashLens is an error-monitoring and observability platform. Its SDK
            captures errors, performance data, and logs; the backend correlates
            signals into issues teams can investigate and resolve.
          </p>
          <div className="engineering-hero-actions">
            <a className="engineering-hero-link" href="#capabilities">
              Explore key features <FiArrowRight aria-hidden="true" />
            </a>
            <a className="engineering-hero-secondary-link" href="#delivery">
              See delivery model
            </a>
          </div>
        </div>

        <div
          className="engineering-terminal"
          role="group"
          aria-label="Example ingestion request and response"
        >
          <div className="engineering-terminal-header">
            <span>EVENT INGESTION</span>
            <span className="engineering-terminal-protocol">HTTP</span>
          </div>
          <div className="engineering-terminal-body">
            <p className="engineering-terminal-request">
              <span>POST</span> /v1/events
            </p>
            <div className="engineering-terminal-response">
              <strong>202</strong>
              <span>
                Accepted
                <small>acknowledged immediately</small>
              </span>
            </div>
            <div className="engineering-terminal-pipeline">
              <code>event.ingested</code>
              <span aria-hidden="true">→</span>
              <code>issue grouped</code>
            </div>
          </div>
        </div>
      </section>

      <div
        className="engineering-metrics"
        role="list"
        aria-label="CrashLens project at a glance"
      >
        {PROJECT_METRICS.map((metric) => (
          <article
            key={metric.label}
            className="engineering-metric"
            role="listitem"
          >
            <strong className="engineering-metric-value">{metric.value}</strong>
            <div>
              <p className="engineering-metric-label">{metric.label}</p>
              <p>{metric.detail}</p>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

export default IntroSection;
