import { FEATURES } from "../content/features";

export function FeatureOverview() {
  return (
    <section
      className="engineering-panel engineering-features"
      id="capabilities"
      aria-labelledby="engineering-features-title"
    >
      <div className="panel-heading">
        <div>
          <p className="eyebrow">CAPABILITIES / {String(FEATURES.length).padStart(2, "0")}</p>
          <h2 id="engineering-features-title">Key features</h2>
        </div>
        <p className="muted">
          Capture, correlate, and act on the signals that matter in production.
        </p>
      </div>

      <div className="engineering-feature-grid">
        {FEATURES.map((feature, index) => (
          <article
            key={feature.name}
            className="engineering-feature-card"
            style={{ "--card-order": index }}
          >
            <div className="engineering-feature-meta">
              <span className="engineering-feature-number">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="engineering-feature-phase">{feature.phase}</span>
            </div>
            <h3>{feature.name}</h3>
            <p className="muted">{feature.description}</p>
            <div className="engineering-feature-owner">
              <span>DELIVERED BY</span>
              <code className="engineering-owner">{feature.owner}</code>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default FeatureOverview;
