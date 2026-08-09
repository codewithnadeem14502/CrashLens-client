const VERDICTS = {
  pass: { label: "PASS", tone: "success" },
  "by-design": { label: "AS DESIGNED", tone: "info" },
  fail: { label: "FAIL", tone: "danger" },
};

export function VerdictPill({ verdict }) {
  const entry = VERDICTS[verdict] ?? VERDICTS.fail;

  return (
    <span className={`report-verdict report-verdict-${entry.tone}`}>
      {entry.label}
    </span>
  );
}

export default VerdictPill;
