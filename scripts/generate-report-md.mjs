#!/usr/bin/env node
// Emits CRASHLENS_INTERVIEW_GUIDE.md from the same content modules the
// public /test-report page renders.
//
// The point of generating rather than hand-writing: the page and the
// document can never disagree about a number. A hand-written copy already
// drifted once (it claimed 41 assertions when the groups summed to 42),
// which is exactly the failure this removes.
//
// Usage:  npm run report:md   (or: node scripts/generate-report-md.mjs)

import { writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import {
  ACTS,
  ASSERTION_GROUPS,
  ARCHITECTURE_DIAGRAM,
  BUG_REPORT,
  CREDENTIAL_MODEL,
  DSN_ASSERTIONS,
  ENVIRONMENT,
  ISSUES_OBSERVED,
  PERFORMANCE_OBSERVED,
  QUERY_EXECUTOR_RESULTS,
  REPORT_META,
  SIMULATOR_ACTIONS,
  SUITE_RESULTS,
  SUMMARY,
  TALKING_POINTS,
} from "../src/features/report/content/e2eReport.js";
import {
  ANTICIPATED_QUESTIONS,
  DEMO_SCRIPT,
  HOW_TO_USE,
  NUMBERS_TO_KNOW,
  PITCH_2_MINUTES,
  PITCH_30_SECONDS,
} from "../src/features/report/content/interviewNotes.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

const totalAssertions = ASSERTION_GROUPS.reduce((s, g) => s + g.count, 0);
const passedAssertions = ASSERTION_GROUPS.reduce((s, g) => s + g.passed, 0);
const backendTests = SUITE_RESULTS.filter((s) => !s.suite.includes("client"))
  .reduce((s, r) => s + r.tests, 0);
const totalTests = SUITE_RESULTS.reduce((s, r) => s + r.tests, 0);

// Fail loudly rather than emit a document that contradicts the page.
if (passedAssertions !== totalAssertions) {
  throw new Error(
    `Assertion counts disagree: ${passedAssertions} passed of ${totalAssertions}`,
  );
}

const VERDICT = { pass: "✅ PASS", "by-design": "✅ AS DESIGNED", fail: "❌ FAIL" };

const table = (headers, rows) =>
  [
    `| ${headers.join(" | ")} |`,
    `|${headers.map(() => "---").join("|")}|`,
    ...rows.map((r) => `| ${r.join(" | ")} |`),
  ].join("\n");

const blockLabel = {
  request: "Request",
  response: "Response",
  code: "Code",
  output: "Output",
};

// Fence language from the content, not the block kind: a "request" block
// may hold a JSON body or a bare header line, and mislabelling it makes
// the code fence render badly.
const fenceLang = (block) => {
  if (block.kind === "code") return "js";
  if (block.code.trimStart().startsWith("{")) return "json";
  return "text";
};

// request/response get a kind prefix (the reader is scanning for "what
// went in" vs "what came back"); code/output already carry it in the label.
const heading = (block) =>
  block.kind === "request" || block.kind === "response"
    ? `**${blockLabel[block.kind]} — \`${block.label}\`**`
    : `**${block.label}**`;

const renderBlocks = (blocks) =>
  blocks
    .map((b) => `${heading(b)}\n\n\`\`\`${fenceLang(b)}\n${b.code}\n\`\`\``)
    .join("\n\n");

const actExtras = (actId) => {
  if (actId === "dsn") {
    return `\n\nSeven assertions on that one string, all passing:\n\n${table(
      ["#", "Assertion", "Result"],
      DSN_ASSERTIONS.map((a, i) => [i + 1, a, "✅"]),
    )}`;
  }
  if (actId === "traffic") {
    return `\n\n${table(
      ["Action", "HTTP", "Verdict", "What it exercises"],
      SIMULATOR_ACTIONS.map((r) => [
        `\`${r.action}\``,
        r.http,
        VERDICT[r.verdict],
        r.exercises,
      ]),
    )}`;
  }
  if (actId === "arrive") {
    return `\n\n${table(
      ["Error name", "Severity", "Occurrences", "Fingerprint", "Title"],
      ISSUES_OBSERVED.map((r) => [
        `\`${r.errorName}\``,
        r.severity,
        r.occurrences > 1 ? `**${r.occurrences}**` : r.occurrences,
        `\`${r.fingerprint}\``,
        r.title,
      ]),
    )}\n\n${table(
      ["Method", "Route", "Requests", "Errors", "Error rate", "Avg", "p95"],
      PERFORMANCE_OBSERVED.map((r) => [
        `\`${r.method}\``,
        `\`${r.route}\``,
        r.requests,
        r.errors,
        r.errorRate,
        r.avg,
        r.p95,
      ]),
    )}`;
  }
  return "";
};

const doc = `# CrashLens — Interview Walkthrough & Verification Report

> **What this is.** Everything you need to explain CrashLens and prove it works.
> The factual half is generated from the same content the live report page
> (\`/test-report\`) renders, so the two can never disagree.
>
> **Run date:** ${REPORT_META.runDate} · **Build:** \`${REPORT_META.build}\`
> **Result:** **${passedAssertions} of ${totalAssertions} end-to-end assertions passed**, ${totalTests} automated tests passing.

---

## How to use this document

${HOW_TO_USE.map((line) => `- ${line}`).join("\n")}

---

## 1. The pitch

### 30 seconds

${PITCH_30_SECONDS}

### 2 minutes

${PITCH_2_MINUTES}

### Numbers worth knowing cold

${table(
  ["Number", "What it means"],
  NUMBERS_TO_KNOW.map((n) => [`**${n.number}**`, n.meaning]),
)}

### If you have a screen — demo order

${DEMO_SCRIPT.map((s, i) => `${i + 1}. ${s}`).join("\n")}

---

## 2. What the system is

${SUMMARY.join("\n\n")}

\`\`\`mermaid
${ARCHITECTURE_DIAGRAM}
\`\`\`

Two credential types, deliberately different:

${table(
  ["Path", "Credential", "Why"],
  CREDENTIAL_MODEL.map((r) => [`\`${r.path}\``, `**${r.credential}**`, r.why]),
)}

---

## 3. The proof: an end-to-end run, act by act

**Method.** ${REPORT_META.method}

${ACTS.map(
  (act) =>
    `### ${act.act} — ${act.title}\n\n${act.lede}\n${
      act.blocks.length ? `\n${renderBlocks(act.blocks)}` : ""
    }${actExtras(act.id)}${
      act.notes.length
        ? `\n\n${act.notes.map((n) => `> ${n}`).join("\n>\n")}`
        : ""
    }`,
).join("\n\n---\n\n")}

---

## 4. Results

${table(
  ["Assertion group", "Assertions", "Passed"],
  [
    ...ASSERTION_GROUPS.map((g) => [g.group, g.count, `✅ ${g.passed}`]),
    ["**Total**", `**${totalAssertions}**`, `**✅ ${passedAssertions}**`],
  ],
)}

**Generic query executor** — one primitive backing dashboard widgets, the
query-builder preview and the alert engine:

${table(
  ["Dataset", "Aggregate", "Value"],
  QUERY_EXECUTOR_RESULTS.map((r) => [
    `\`${r.dataset}\``,
    `\`${r.aggregate}\``,
    `**${r.value}**`,
  ]),
)}

**Automated suites** — ${backendTests} backend + ${totalTests - backendTests} frontend = ${totalTests} passing, 0 failing.
ESLint clean, production build green.

${table(
  ["Suite", "Tests"],
  SUITE_RESULTS.map((r) => [`\`${r.suite}\``, r.tests]),
)}

---

## 5. The bug worth talking about

**Symptom.** ${BUG_REPORT.symptom}

**Root cause.** ${BUG_REPORT.rootCause}

**Severity, honestly stated.** ${BUG_REPORT.severity}

**The fix, and why it's the interesting part.** ${BUG_REPORT.fixNarrative}

\`\`\`js
${BUG_REPORT.fixCode}
\`\`\`

**Proof it's safe.** ${BUG_REPORT.proof}

**Regression guard.** ${BUG_REPORT.guard}

---

## 6. Anticipated questions

${ANTICIPATED_QUESTIONS.map(
  (item) => `### “${item.q}”\n\n${item.a}`,
).join("\n\n")}

---

## 7. What this run demonstrates

${TALKING_POINTS.map((p) => `- **${p.title}.** ${p.body}`).join("\n")}

---

## 8. Test environment

${table(["Item", "Value"], ENVIRONMENT.map((r) => [`**${r.key}**`, r.value]))}

Cleanup performed: TripWire's configuration was restored to its production
values, and the temporary project created for DSN verification was archived.

---

*Every number, payload and log line in sections 2–5 was captured from the run
itself — nothing is illustrative. Regenerate with \`npm run report:md\` after
any future run.*
`;

const outPath = resolve(__dirname, "..", "CRASHLENS_INTERVIEW_GUIDE.md");
writeFileSync(outPath, doc);
console.log(
  `Wrote ${outPath}\n  ${passedAssertions}/${totalAssertions} assertions, ${totalTests} automated tests, ${ACTS.length} acts, ${ANTICIPATED_QUESTIONS.length} anticipated questions.`,
);
