import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockRender = vi.fn();
const mockInitialize = vi.fn();

vi.mock("mermaid", () => ({
  default: {
    initialize: (...args) => mockInitialize(...args),
    render: (...args) => mockRender(...args),
  },
}));

const CODE = "flowchart LR\n  A --> B";

// Imported fresh per test: MermaidDiagram caches the mermaid module
// promise at module scope, so tests that exercise the load-failure path
// must not inherit a resolved cache from an earlier test.
async function renderDiagram(props = {}) {
  vi.resetModules();
  const { MermaidDiagram } = await import("./MermaidDiagram");
  return render(<MermaidDiagram code={CODE} title="Test diagram" {...props} />);
}

describe("MermaidDiagram", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders mermaid's SVG into an accessible container", async () => {
    mockRender.mockResolvedValue({ svg: "<svg data-testid='diagram'></svg>" });

    const { container } = await renderDiagram();

    await waitFor(() => {
      expect(container.querySelector("svg")).toBeTruthy();
    });
    const region = screen.getByRole("img", { name: "Test diagram" });
    // Scrollable (overflow-x: auto) region must be keyboard-reachable.
    expect(region).toHaveAttribute("tabindex", "0");
  });

  it("initializes mermaid with a sanitizing security level", async () => {
    mockRender.mockResolvedValue({ svg: "<svg></svg>" });

    await renderDiagram();

    await waitFor(() => expect(mockInitialize).toHaveBeenCalled());
    const options = mockInitialize.mock.calls[0][0];
    expect(options.securityLevel).toBe("strict");
    // Otherwise mermaid appends its own error graphic to document.body on
    // top of this component's own fallback.
    expect(options.suppressErrorRendering).toBe(true);
  });

  it("falls back to showing the diagram source when rendering fails", async () => {
    mockRender.mockRejectedValue(new Error("bad diagram"));

    await renderDiagram();

    await waitFor(() => {
      expect(screen.getByText(/flowchart LR/)).toBeInTheDocument();
    });
    // Fallback renders the source as text, never as HTML.
    expect(screen.queryByRole("img", { name: "Test diagram" })).toBeNull();
  });
});
