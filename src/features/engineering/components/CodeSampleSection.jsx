import { useEffect, useRef, useState } from "react";
import { FiCheck, FiCopy } from "react-icons/fi";
import { SiNpm } from "react-icons/si";
import { useToast } from "../../../shared/components/useToast";
import { CODE_SAMPLES } from "../content/codeSample";
import { CRASHLENS_PACKAGE_URL } from "../content/packages";

const JAVASCRIPT_TOKEN_PATTERN =
  /(\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:const|let|var|new|async|await|return)\b|\b(?:require|process)\b|\b(?:init|setupGlobalHandlers|requestHandler|errorHandler|listen)\b|\b\d+\b)/g;

const JAVASCRIPT_KEYWORDS = new Set([
  "const",
  "let",
  "var",
  "new",
  "async",
  "await",
  "return",
]);
const JAVASCRIPT_GLOBALS = new Set(["require", "process"]);
const JAVASCRIPT_METHODS = new Set([
  "init",
  "setupGlobalHandlers",
  "requestHandler",
  "errorHandler",
  "listen",
]);

function getJavaScriptTokenClass(token) {
  if (token.startsWith("//")) return "comment";
  if (/^["']/.test(token)) return "string";
  if (JAVASCRIPT_KEYWORDS.has(token)) return "keyword";
  if (JAVASCRIPT_GLOBALS.has(token)) return "builtin";
  if (/^\d+$/.test(token)) return "number";
  if (JAVASCRIPT_METHODS.has(token)) return "function";
  return null;
}

function HighlightedCode({ code, language }) {
  if (language === "sh") {
    return code.split(/(npm|install|crashlens)/g).map((token, index) => {
      const tokenClass = {
        npm: "command",
        install: "keyword",
        crashlens: "package",
      }[token];

      return tokenClass ? (
        <span className={`engineering-code-token-${tokenClass}`} key={index}>
          {token}
        </span>
      ) : (
        token
      );
    });
  }

  return code.split(JAVASCRIPT_TOKEN_PATTERN).map((token, index) => {
    const tokenClass = getJavaScriptTokenClass(token);

    return tokenClass ? (
      <span className={`engineering-code-token-${tokenClass}`} key={index}>
        {token}
      </span>
    ) : (
      token
    );
  });
}

export function CodeSampleSection() {
  const { notify } = useToast();
  const [copied, setCopied] = useState(false);
  const copyResetTimeout = useRef(null);

  useEffect(
    () => () => window.clearTimeout(copyResetTimeout.current),
    [],
  );

  const copyInstallCommand = async (command) => {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      notify({
        title: "Copied",
        description: "Install command copied to clipboard.",
        tone: "success",
      });
      window.clearTimeout(copyResetTimeout.current);
      copyResetTimeout.current = window.setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      window.clearTimeout(copyResetTimeout.current);
      setCopied(false);
      console.error("Unable to copy the CrashLens install command.", error);
      notify({
        title: "Copy failed",
        description: "Could not copy the command. Select and copy it manually.",
        tone: "danger",
      });
    }
  };

  return (
    <section
      className="engineering-quick-start"
      id="quick-start"
      aria-labelledby="engineering-quick-start-title"
    >
      <div className="engineering-quick-start-intro">
        <p className="engineering-eyebrow">TRY THE SDK</p>
        <h2 id="engineering-quick-start-title">Quick start</h2>
        <p>
          Install the SDK, set your project DSN, and register the request and
          error handlers around your Express routes.
        </p>
        <a
          className="engineering-package-link"
          href={CRASHLENS_PACKAGE_URL}
          target="_blank"
          rel="noreferrer"
        >
          <SiNpm aria-hidden="true" />
          <span>View crashlens on npm</span>
        </a>
      </div>

      <div className="engineering-quick-start-samples">
        {CODE_SAMPLES.map((sample) => (
          <article
            aria-label={`${sample.label} code example`}
            className="engineering-quick-start-sample"
            key={sample.label}
          >
            <div className="engineering-code-window">
              <header className="engineering-code-window-header">
                <span className="engineering-code-window-tab">
                  {sample.label}
                </span>
                {sample.lang === "sh" ? (
                  <button
                    aria-label={
                      copied ? "Install command copied" : "Copy npm install command"
                    }
                    className="engineering-code-copy"
                    onClick={() => copyInstallCommand(sample.code)}
                    type="button"
                  >
                    {copied ? <FiCheck aria-hidden="true" /> : <FiCopy aria-hidden="true" />}
                    <span>{copied ? "Copied" : "Copy"}</span>
                  </button>
                ) : (
                  <span className="engineering-code-language">JavaScript</span>
                )}
              </header>
              <pre className="engineering-code-preview">
                <code>
                  {sample.lang === "sh" && (
                    <span aria-hidden="true" className="engineering-code-prompt">
                      ${" "}
                    </span>
                  )}
                  <HighlightedCode code={sample.code} language={sample.lang} />
                </code>
              </pre>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default CodeSampleSection;
