import { MermaidDiagram } from "../../engineering/components/MermaidDiagram";
import {
  ARCHITECTURE_DIAGRAM,
  CREDENTIAL_MODEL,
  SUMMARY,
} from "../content/e2eReport";

export function ReportOverview() {
  return (
    <section className="panel engineering-panel">
      <div className="panel-heading">
        <h2>What was tested</h2>
      </div>

      {SUMMARY.map((paragraph) => (
        <p className="muted" key={paragraph.slice(0, 40)}>
          {paragraph}
        </p>
      ))}

      <MermaidDiagram
        code={ARCHITECTURE_DIAGRAM}
        title="CrashLens architecture: clients call the api-gateway, which proxies to seven backend services; event-service, worker-service, issue-service, project-service and monitor-service exchange asynchronous messages through RabbitMQ, and alert-service reads issue-service and monitor-service with a system JWT."
      />

      <div className="report-table-wrap">
        <table className="report-table">
          <thead>
            <tr>
              <th scope="col">Path</th>
              <th scope="col">Credential</th>
              <th scope="col">Why</th>
            </tr>
          </thead>
          <tbody>
            {CREDENTIAL_MODEL.map((row) => (
              <tr key={row.path}>
                <td><code>{row.path}</code></td>
                <td><strong>{row.credential}</strong></td>
                <td className="muted">{row.why}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default ReportOverview;
