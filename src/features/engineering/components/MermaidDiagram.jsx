import { useEffect, useRef, useState } from "react";

// mermaid is ~large; load it once, lazily, only when a diagram actually
// mounts - Vite code-splits the dynamic import so it never lands in the
// main bundle. Initialization is themed off the app's own design tokens
// (app.css :root) so the diagrams read as part of the product, not an
// embedded third-party widget.
let mermaidPromise = null;

function loadMermaid() {
  if (!mermaidPromise) {
    mermaidPromise = import("mermaid").then(({ default: mermaid }) => {
      mermaid.initialize({
        startOnLoad: false,
        // "strict" sanitizes the rendered SVG (no scripts/click handlers);
        // the diagram sources are static app-authored strings from
        // content/diagrams.js, never user input.
        securityLevel: "strict",
        // On a render error mermaid otherwise appends its own error SVG to
        // document.body in addition to rejecting - this component has its
        // own <pre> fallback, so keep mermaid's graphic out of the page.
        suppressErrorRendering: true,
        theme: "base",
        fontFamily: '"Rubik", "Avenir Next", "Helvetica Neue", sans-serif',
        themeVariables: {
          darkMode: true,
          background: "#2e2936", // --page
          primaryColor: "#35303d", // --surface
          primaryBorderColor: "#7553ff", // --accent-primary
          primaryTextColor: "#e7e5ea", // --text
          secondaryColor: "#2f2a45", // --orange-soft (accent wash)
          tertiaryColor: "#24202b", // --app-surface
          lineColor: "#958e9f", // --text-tertiary
          textColor: "#e7e5ea",
          fontSize: "14px",
          // sequenceDiagram-specific
          actorBkg: "#35303d",
          actorBorder: "#7553ff",
          actorTextColor: "#e7e5ea",
          signalColor: "#b5b0bd", // --text-soft
          signalTextColor: "#e7e5ea",
          activationBkgColor: "#2f2a45",
          activationBorderColor: "#aba8f8", // --accent-soft
          noteBkgColor: "#24202b",
          noteBorderColor: "rgba(231, 229, 234, 0.14)", // --border
          noteTextColor: "#b5b0bd",
          labelBoxBkgColor: "#24202b",
          labelBoxBorderColor: "#7553ff",
          labelTextColor: "#e7e5ea",
          loopTextColor: "#e7e5ea",
          sequenceNumberColor: "#1f1633", // --text-inverse, on accent circles
          // flowchart cluster (subgraph) styling
          clusterBkg: "#24202b",
          clusterBorder: "rgba(231, 229, 234, 0.14)",
          edgeLabelBackground: "#24202b",
        },
      });
      return mermaid;
    });
  }
  return mermaidPromise;
}

let renderSequence = 0;

export function MermaidDiagram({ code, title }) {
  const containerRef = useRef(null);
  // Stores *which* source failed rather than a bare boolean, so a new
  // `code` clears the fallback on its own - no synchronous reset in the
  // effect body (which would be a set-state-during-effect).
  const [failedCode, setFailedCode] = useState(null);
  const failed = failedCode === code;

  useEffect(() => {
    let cancelled = false;

    loadMermaid()
      .then((mermaid) =>
        // mermaid.render needs a unique element id per call.
        mermaid.render(`engineering-diagram-${++renderSequence}`, code),
      )
      .then(({ svg }) => {
        if (!cancelled && containerRef.current) {
          // Safe sink: `svg` is mermaid's sanitized (securityLevel:
          // "strict") render of a static, app-authored diagram string -
          // no user-controlled input can reach this.
          containerRef.current.innerHTML = svg;
        }
      })
      .catch(() => {
        // A rejected import (e.g. stale chunk across a deploy) must not
        // stick for the rest of the session - drop the cached promise so
        // the next mount retries the load.
        mermaidPromise = null;
        if (!cancelled) {
          setFailedCode(code);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [code]);

  if (failed) {
    // Fail safe: if mermaid can't load/render (offline chunk load failure,
    // old browser), show the diagram source instead of an empty gap.
    return (
      <pre className="stack-trace engineering-mermaid-fallback">
        <code>{code}</code>
      </pre>
    );
  }

  return (
    <div
      ref={containerRef}
      className="engineering-mermaid"
      role="img"
      aria-label={title}
      // Wide diagrams scroll horizontally (overflow-x: auto) - focusable
      // so keyboard-only users can scroll them too.
      tabIndex={0}
    />
  );
}

export default MermaidDiagram;
