import { ENVIRONMENT, TALKING_POINTS } from "../content/e2eReport";

export function ReportClosing() {
  return (
    <>
      <section className="panel engineering-panel">
        <div className="panel-heading">
          <h2>What this run demonstrates</h2>
          <p className="muted">
            Each of these is backed by evidence above, not by assertion.
          </p>
        </div>

        <div className="engineering-feature-grid">
          {TALKING_POINTS.map((point) => (
            <article className="engineering-feature-card" key={point.title}>
              <h3>{point.title}</h3>
              <p className="muted">{point.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="panel engineering-panel">
        <div className="panel-heading">
          <h2>Test environment</h2>
        </div>

        <div className="report-table-wrap">
          <table className="report-table">
            <tbody>
              {ENVIRONMENT.map((row) => (
                <tr key={row.key}>
                  <th scope="row">{row.key}</th>
                  <td className="muted">{row.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="muted report-footnote">
          Cleanup performed: TripWire&apos;s configuration was restored to its
          production values, and the temporary project created for DSN
          verification was archived. Every number, payload and log line on this
          page was captured from the run itself — nothing is illustrative.
        </p>
      </section>
    </>
  );
}

export default ReportClosing;
