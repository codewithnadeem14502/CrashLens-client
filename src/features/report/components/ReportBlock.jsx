const KIND_LABEL = {
  request: "Request",
  response: "Response",
  code: "Code",
  output: "Output",
};

// One request/response/code/output sample inside an act. `kind` drives the
// accent colour of the label chip so a reader can scan for "what went in"
// vs "what came back" without reading the label itself.
export function ReportBlock({ block }) {
  return (
    <figure className={`report-block report-block-${block.kind}`}>
      <figcaption className="report-block-head">
        <span className="report-block-kind">
          {KIND_LABEL[block.kind] ?? block.kind}
        </span>
        <span className="report-block-label">{block.label}</span>
      </figcaption>
      <pre className="stack-trace report-block-code">
        <code>{block.code}</code>
      </pre>
    </figure>
  );
}

export default ReportBlock;
