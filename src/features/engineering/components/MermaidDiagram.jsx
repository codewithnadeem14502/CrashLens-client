import { useEffect, useRef, useState } from "react";

const MIN_SCALE = 0.5;
const MAX_SCALE = 3;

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

function clampScale(scale) {
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale));
}

function applyView(viewport, view) {
  const svg = viewport?.querySelector("svg");
  if (svg) {
    svg.style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.scale})`;
  }
}

export function MermaidDiagram({ code, title, label, initialScale = 1 }) {
  const containerRef = useRef(null);
  const dragRef = useRef(null);
  const viewRef = useRef({ scale: initialScale, x: 0, y: 0 });
  const [view, setView] = useState({ scale: initialScale, x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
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
          applyView(containerRef.current, viewRef.current);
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

  useEffect(() => {
    viewRef.current = view;
    applyView(containerRef.current, view);
  }, [view]);

  useEffect(() => {
    const viewport = containerRef.current;
    if (!viewport) return undefined;

    function handleWheel(event) {
      event.preventDefault();
      const currentView = viewRef.current;
      const nextScale = clampScale(
        currentView.scale * Math.exp(-event.deltaY * 0.001),
      );
      if (nextScale === currentView.scale) return;

      const svg = viewport.querySelector("svg");
      const bounds = svg?.getBoundingClientRect();
      const x = bounds
        ? currentView.x + (event.clientX - bounds.left) * (1 - nextScale / currentView.scale)
        : currentView.x;
      const y = bounds
        ? currentView.y + (event.clientY - bounds.top) * (1 - nextScale / currentView.scale)
        : currentView.y;
      const nextView = { scale: nextScale, x, y };
      viewRef.current = nextView;
      setView(nextView);
    }

    viewport.addEventListener("wheel", handleWheel, { passive: false });
    return () => viewport.removeEventListener("wheel", handleWheel);
  }, []);

  function updateView(nextView) {
    viewRef.current = nextView;
    setView(nextView);
  }

  function zoomTo(scale, clientX, clientY) {
    const currentView = viewRef.current;
    const nextScale = clampScale(scale);
    if (nextScale === currentView.scale) return;

    const svg = containerRef.current?.querySelector("svg");
    const bounds = svg?.getBoundingClientRect();
    const x = bounds
      ? currentView.x + (clientX - bounds.left) * (1 - nextScale / currentView.scale)
      : currentView.x;
    const y = bounds
      ? currentView.y + (clientY - bounds.top) * (1 - nextScale / currentView.scale)
      : currentView.y;

    updateView({ scale: nextScale, x, y });
  }

  function zoomFromCenter(factor) {
    const bounds = containerRef.current?.getBoundingClientRect();
    if (!bounds) return;
    zoomTo(
      viewRef.current.scale * factor,
      bounds.left + bounds.width / 2,
      bounds.top + bounds.height / 2,
    );
  }

  function handlePointerDown(event) {
    if (event.button !== 0) return;
    dragRef.current = {
      pointerId: event.pointerId,
      clientX: event.clientX,
      clientY: event.clientY,
    };
    setIsPanning(true);
    event.currentTarget.setPointerCapture?.(event.pointerId);
  }

  function handlePointerMove(event) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    const currentView = viewRef.current;
    updateView({
      ...currentView,
      x: currentView.x + event.clientX - drag.clientX,
      y: currentView.y + event.clientY - drag.clientY,
    });
    dragRef.current = {
      ...drag,
      clientX: event.clientX,
      clientY: event.clientY,
    };
  }

  function stopDragging(event) {
    if (dragRef.current?.pointerId === event.pointerId) {
      dragRef.current = null;
      setIsPanning(false);
      if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    }
  }

  function handleKeyDown(event) {
    const currentView = viewRef.current;
    const panStep = 40;
    const pan = {
      ArrowLeft: { x: panStep, y: 0 },
      ArrowRight: { x: -panStep, y: 0 },
      ArrowUp: { x: 0, y: panStep },
      ArrowDown: { x: 0, y: -panStep },
    }[event.key];

    if (pan) {
      event.preventDefault();
      updateView({ ...currentView, x: currentView.x + pan.x, y: currentView.y + pan.y });
    } else if (event.key === "+" || event.key === "=") {
      event.preventDefault();
      zoomFromCenter(1.2);
    } else if (event.key === "-") {
      event.preventDefault();
      zoomFromCenter(1 / 1.2);
    } else if (event.key === "Home") {
      event.preventDefault();
      updateView({ scale: initialScale, x: 0, y: 0 });
    }
  }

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
    <div className="engineering-diagram-viewer">
      <div
        className="engineering-diagram-controls"
        role="group"
        aria-label={`${label} diagram controls`}
      >
        <button
          type="button"
          aria-label={`Zoom out ${label}`}
          title="Zoom out"
          disabled={view.scale <= MIN_SCALE}
          onClick={() => zoomFromCenter(1 / 1.2)}
        >
          −
        </button>
        <output className="engineering-diagram-zoom" aria-live="polite">
          {Math.round(view.scale * 100)}%
        </output>
        <button
          type="button"
          aria-label={`Zoom in ${label}`}
          title="Zoom in"
          disabled={view.scale >= MAX_SCALE}
          onClick={() => zoomFromCenter(1.2)}
        >
          +
        </button>
        <button
          type="button"
          className="engineering-diagram-reset"
          aria-label={`Reset ${label} view`}
          onClick={() => updateView({ scale: initialScale, x: 0, y: 0 })}
        >
          Reset
        </button>
        <span className="engineering-diagram-hint">
          Drag to move · Scroll to zoom · Arrow keys to pan
        </span>
      </div>
      <div
        ref={containerRef}
        className={`engineering-mermaid${isPanning ? " is-panning" : ""}`}
        role="img"
        aria-label={title}
        aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown + - Home"
        tabIndex={0}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={stopDragging}
        onPointerCancel={stopDragging}
        onKeyDown={handleKeyDown}
      />
    </div>
  );
}

export default MermaidDiagram;
