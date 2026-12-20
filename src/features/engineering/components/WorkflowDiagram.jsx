import { MermaidDiagram } from "./MermaidDiagram";
import {
  ARCHITECTURE_DIAGRAM,
  DIAGRAM_CONVENTIONS,
  INGESTION_SEQUENCE_DIAGRAM,
} from "../content/diagrams";
import { SUPPORTING_FLOWS } from "../content/workflow";

export function WorkflowDiagram() {
  return (
    <section className="panel engineering-panel">
      <div className="panel-heading">
        <h2>High-level workflow</h2>
        <p className="muted">
          The end-to-end path from an application reporting an error to it
          appearing as an issue on this dashboard - as a system architecture
          map, then as a step-by-step sequence diagram.
        </p>
      </div>

      <div
        className="engineering-conventions"
        aria-label="Diagram conventions"
      >
        <h3>Reading the diagrams</h3>
        <dl className="engineering-conventions-list">
          {DIAGRAM_CONVENTIONS.map((convention) => (
            <div
              key={convention.id}
              className="engineering-convention-item"
            >
              <dt>
                <span
                  className="engineering-convention-symbol"
                  aria-hidden="true"
                >
                  {convention.symbol}
                </span>
                {convention.label}
              </dt>
              <dd className="muted">{convention.description}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="engineering-diagram-block">
        <h3>System architecture</h3>
        <p className="muted">
          Eight Express services behind one gateway. Solid edges are
          synchronous HTTP; dashed edges are asynchronous messages on the
          RabbitMQ topic exchange. Each service owns its own MongoDB database
          - cross-service data only ever moves over HTTP or the exchange,
          never a shared table.
        </p>
        <MermaidDiagram
          code={ARCHITECTURE_DIAGRAM}
          label="System architecture"
          title="CrashLens system architecture: clients call the api-gateway over HTTP, which proxies to seven backend services; event-service, worker-service, issue-service, project-service and monitor-service exchange asynchronous messages through the RabbitMQ crashlens.events topic exchange, and alert-service reads issue-service and monitor-service synchronously with a system JWT."
        />
      </div>

      <div className="engineering-diagram-block">
        <h3>Event ingestion, end to end</h3>
        <p className="muted">
          The user flow behind every issue on the dashboard: your app reports
          an error and gets a 202 back immediately - the dedupe, fingerprint,
          and grouping work all happens asynchronously after the fact.
        </p>
        <MermaidDiagram
          code={INGESTION_SEQUENCE_DIAGRAM}
          label="Event ingestion"
          initialScale={0.68}
          title="Sequence diagram of event ingestion: the crashlens SDK posts an error with a DSN to the api-gateway, which proxies it to event-service; event-service validates the DSN against its local cache, publishes event.ingested to RabbitMQ and returns 202; worker-service consumes it, dedupes and fingerprints it, and publishes issue.occurrence.detected; issue-service consumes that and upserts an Issue by fingerprint; the engineer then queries issues through the gateway with a user JWT."
        />
      </div>

      <div className="engineering-supporting-flows">
        <h3>Supporting flows</h3>
        {SUPPORTING_FLOWS.map((flow) => (
          <details key={flow.id} className="engineering-flow-detail">
            <summary>{flow.title}</summary>
            <ol>
              {flow.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </details>
        ))}
      </div>
    </section>
  );
}

export default WorkflowDiagram;
