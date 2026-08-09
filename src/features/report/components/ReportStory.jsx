import { ReportBlock } from "./ReportBlock";
import { VerdictPill } from "./VerdictPill";
import {
  ACTS,
  DSN_ASSERTIONS,
  ISSUES_OBSERVED,
  PERFORMANCE_OBSERVED,
  SIMULATOR_ACTIONS,
} from "../content/e2eReport";

// Tables that belong inside a specific act rather than in the results
// section - keyed by act id so the narrative stays in one ordered list.
function ActExtras({ actId }) {
  if (actId === "dsn") {
    return (
      <div className="report-checklist" aria-label="DSN assertions">
        {DSN_ASSERTIONS.map((assertion) => (
          <div className="report-check" key={assertion}>
            <VerdictPill verdict="pass" />
            <span>{assertion}</span>
          </div>
        ))}
      </div>
    );
  }

  if (actId === "traffic") {
    return (
      <div className="report-table-wrap">
        <table className="report-table">
          <thead>
            <tr>
              <th scope="col">Action</th>
              <th scope="col">HTTP</th>
              <th scope="col">Verdict</th>
              <th scope="col">What it exercises</th>
            </tr>
          </thead>
          <tbody>
            {SIMULATOR_ACTIONS.map((row) => (
              <tr key={row.action}>
                <td><code>{row.action}</code></td>
                <td>{row.http}</td>
                <td><VerdictPill verdict={row.verdict} /></td>
                <td className="muted">{row.exercises}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (actId === "arrive") {
    return (
      <>
        <div className="report-table-wrap">
          <table className="report-table">
            <thead>
              <tr>
                <th scope="col">Error name</th>
                <th scope="col">Severity</th>
                <th scope="col">Occurrences</th>
                <th scope="col">Fingerprint</th>
                <th scope="col">Title</th>
              </tr>
            </thead>
            <tbody>
              {ISSUES_OBSERVED.map((row) => (
                <tr key={row.fingerprint}>
                  <td><code>{row.errorName}</code></td>
                  <td>{row.severity}</td>
                  <td>
                    <strong className={row.occurrences > 1 ? "report-emphasis" : undefined}>
                      {row.occurrences}
                    </strong>
                  </td>
                  <td><code className="muted">{row.fingerprint}</code></td>
                  <td className="muted">{row.title}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="report-table-wrap">
          <table className="report-table">
            <thead>
              <tr>
                <th scope="col">Method</th>
                <th scope="col">Route</th>
                <th scope="col">Requests</th>
                <th scope="col">Errors</th>
                <th scope="col">Error rate</th>
                <th scope="col">Avg</th>
                <th scope="col">p95</th>
              </tr>
            </thead>
            <tbody>
              {PERFORMANCE_OBSERVED.map((row) => (
                <tr key={row.route}>
                  <td><code>{row.method}</code></td>
                  <td><code>{row.route}</code></td>
                  <td>{row.requests}</td>
                  <td>{row.errors}</td>
                  <td>{row.errorRate}</td>
                  <td>{row.avg}</td>
                  <td>{row.p95}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </>
    );
  }

  return null;
}

export function ReportStory() {
  return (
    <section className="panel engineering-panel">
      <div className="panel-heading">
        <h2>The run, act by act</h2>
        <p className="muted">
          From an empty database to a firing alert. Every payload below was
          captured from the run itself.
        </p>
      </div>

      <ol className="report-acts">
        {ACTS.map((act) => (
          <li
            key={act.id}
            className={`report-act${act.highlight ? " is-highlight" : ""}`}
          >
            <div className="report-act-head">
              <span className="report-act-index">{act.act}</span>
              <h3>{act.title}</h3>
            </div>
            <p className="report-act-lede">{act.lede}</p>

            {act.blocks.map((block) => (
              <ReportBlock key={block.label} block={block} />
            ))}

            <ActExtras actId={act.id} />

            {act.notes.length > 0 && (
              <ul className="report-notes">
                {act.notes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

export default ReportStory;
