import { MermaidDiagram } from "./MermaidDiagram";
import {
  ARCHITECTURE_DIAGRAM,
  INGESTION_SEQUENCE_DIAGRAM,
} from "../content/diagrams";

export function WorkflowDiagram() {
  return (
    <section
      className="engineering-panel engineering-workflow"
      id="delivery"
      aria-labelledby="engineering-workflow-title"
    >
      <div className="panel-heading">
        <div>
          <p className="eyebrow">DELIVERY MODEL / 02 FLOWS</p>
          <h2 id="engineering-workflow-title">
            How an event becomes an issue
          </h2>
        </div>
        <p className="muted">
          Keep ingestion fast, then finish the heavy work asynchronously. The
          system map shows service boundaries; the sequence shows where the
          immediate 202 response ends and issue processing begins.
        </p>
      </div>

      <div className="engineering-diagram-block">
        <h3>System architecture</h3>
        <p className="muted">
          One gateway routes to seven domain services. Solid edges are HTTP;
          dashed edges are RabbitMQ messages. Services own their data; there
          are no cross-service database reads.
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
          The SDK receives 202 before deduplication and fingerprinting finish.
          The worker publishes an occurrence; issue-service groups it by
          fingerprint for the dashboard.
        </p>
        <MermaidDiagram
          code={INGESTION_SEQUENCE_DIAGRAM}
          label="Event ingestion"
          initialScale={0.68}
          title="Sequence diagram of event ingestion: the crashlens SDK posts an error with a DSN to the api-gateway, which proxies it to event-service; event-service validates the DSN against its local cache, publishes event.ingested to RabbitMQ and returns 202; worker-service consumes it, dedupes and fingerprints it, and publishes issue.occurrence.detected; issue-service consumes that and upserts an Issue by fingerprint; the engineer then queries issues through the gateway with a user JWT."
        />
      </div>
    </section>
  );
}

export default WorkflowDiagram;
