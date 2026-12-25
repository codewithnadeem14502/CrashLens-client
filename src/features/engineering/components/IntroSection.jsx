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

        <div className="engineering-video-wrap">
          <div className="engineering-video-frame">
            <iframe
              src="https://drive.google.com/file/d/1DB5bKsM9FHf403SGB3jhtedCxcbz1oLI/preview"
              title="CrashLens engineering demo"
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
          <p className="engineering-video-caption">
            CrashLens in action <span>·</span> Product walkthrough
          </p>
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
