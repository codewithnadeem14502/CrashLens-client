import { BUG_REPORT } from "../content/e2eReport";

const FIELDS = [
  { key: "symptom", label: "Symptom" },
  { key: "rootCause", label: "Root cause" },
  { key: "severity", label: "Severity, honestly stated" },
];

export function ReportBugSection() {
  return (
    <section className="panel engineering-panel">
      <div className="panel-heading">
        <h2>The bug this run was built to prove</h2>
        <p className="muted">
          Found in review, fixed before the run, then verified by it.
        </p>
      </div>

      <dl className="report-bug-fields">
        {FIELDS.map((field) => (
          <div key={field.key}>
            <dt>{field.label}</dt>
            <dd>{BUG_REPORT[field.key]}</dd>
          </div>
        ))}
      </dl>

      <div className="report-bug-fix">
        <h3>The fix, and why it&apos;s the interesting part</h3>
        <p className="muted">{BUG_REPORT.fixNarrative}</p>
        <pre className="stack-trace report-block-code">
          <code>{BUG_REPORT.fixCode}</code>
        </pre>
        <p className="muted">
          <strong>Proof it&apos;s safe. </strong>
          {BUG_REPORT.proof}
        </p>
        <p className="muted">
          <strong>Regression guard. </strong>
          {BUG_REPORT.guard}
        </p>
      </div>
    </section>
  );
}

export default ReportBugSection;
