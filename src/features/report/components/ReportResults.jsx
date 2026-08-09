import { VerdictPill } from "./VerdictPill";
import {
  ASSERTION_GROUPS,
  QUERY_EXECUTOR_RESULTS,
  SUITE_RESULTS,
} from "../content/e2eReport";

export function ReportResults() {
  const totalAssertions = ASSERTION_GROUPS.reduce((sum, g) => sum + g.count, 0);
  const totalPassed = ASSERTION_GROUPS.reduce((sum, g) => sum + g.passed, 0);
  const totalTests = SUITE_RESULTS.reduce((sum, s) => sum + s.tests, 0);

  return (
    <section className="panel engineering-panel">
      <div className="panel-heading">
        <h2>Results</h2>
        <p className="muted">
          End-to-end assertions from this run, plus the automated suites that
          ran alongside it.
        </p>
      </div>

      <div className="report-table-wrap">
        <table className="report-table">
          <thead>
            <tr>
              <th scope="col">Assertion group</th>
              <th scope="col">Assertions</th>
              <th scope="col">Passed</th>
            </tr>
          </thead>
          <tbody>
            {ASSERTION_GROUPS.map((group) => (
              <tr key={group.group}>
                <td>{group.group}</td>
                <td>{group.count}</td>
                <td>
                  <VerdictPill
                    verdict={group.passed === group.count ? "pass" : "fail"}
                  />
                </td>
              </tr>
            ))}
            <tr className="report-table-total">
              <td><strong>Total</strong></td>
              <td><strong>{totalAssertions}</strong></td>
              <td>
                <strong className="report-emphasis">
                  {totalPassed} passed
                </strong>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="report-two-col">
        <div>
          <h3>Generic query executor</h3>
          <p className="muted">
            One primitive backs three surfaces - dashboard widgets, the
            query-builder preview, and the alert engine.
          </p>
          <div className="report-table-wrap">
            <table className="report-table">
              <thead>
                <tr>
                  <th scope="col">Dataset</th>
                  <th scope="col">Aggregate</th>
                  <th scope="col">Value</th>
                </tr>
              </thead>
              <tbody>
                {QUERY_EXECUTOR_RESULTS.map((row) => (
                  <tr key={`${row.dataset}-${row.aggregate}`}>
                    <td><code>{row.dataset}</code></td>
                    <td><code>{row.aggregate}</code></td>
                    <td><strong>{row.value}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h3>Automated suites</h3>
          <p className="muted">
            {totalTests} tests passing, 0 failing. ESLint clean, production
            build green.
          </p>
          <div className="report-table-wrap">
            <table className="report-table">
              <thead>
                <tr>
                  <th scope="col">Suite</th>
                  <th scope="col">Tests</th>
                </tr>
              </thead>
              <tbody>
                {SUITE_RESULTS.map((row) => (
                  <tr key={row.suite}>
                    <td><code>{row.suite}</code></td>
                    <td>{row.tests}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ReportResults;
