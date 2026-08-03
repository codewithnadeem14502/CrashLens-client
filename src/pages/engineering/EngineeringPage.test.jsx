import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import EngineeringPage from "./EngineeringPage";

// Public reference page - this test exists to guard the things that matter
// for an unauthenticated route: it renders without a session, it carries
// its own top bar (no workspace sidebar), and it surfaces the real section
// headings rather than a blank/error shell.

vi.mock("../../shared/auth/useAuth", () => ({
  useAuth: () => ({
    session: null,
    isAuthenticated: false,
  }),
}));

// MermaidDiagram lazy-imports the real mermaid library, which needs a full
// browser layout engine jsdom doesn't have - substitute the module so the
// page test stays about the page, not mermaid's renderer.
vi.mock("mermaid", () => ({
  default: {
    initialize: vi.fn(),
    render: vi.fn().mockResolvedValue({ svg: "<svg></svg>" }),
  },
}));

const renderEngineeringPage = () =>
  render(
    <MemoryRouter>
      <EngineeringPage />
    </MemoryRouter>,
  );

describe("EngineeringPage", () => {
  it("renders without an authenticated session", () => {
    renderEngineeringPage();

    expect(
      screen.getByRole("heading", { level: 1, name: "How CrashLens works" }),
    ).toBeInTheDocument();
  });

  it("renders its own top bar with a sign-in path instead of the sidebar", () => {
    renderEngineeringPage();

    expect(
      screen.getByRole("link", { name: "CrashLens home" }),
    ).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: /Sign in/ })).toHaveAttribute(
      "href",
      "/auth",
    );
    // The workspace sidebar must NOT render here - it links to protected
    // pages and shows session UI.
    expect(
      screen.queryByRole("navigation", { name: "Workspace navigation" }),
    ).not.toBeInTheDocument();
  });

  it("renders every major section", () => {
    renderEngineeringPage();

    expect(
      screen.getByRole("heading", { name: "Key features" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "High-level workflow" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Reading the diagrams" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "System architecture" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Event ingestion, end to end" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Packages" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Technology stack" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Quick start" }),
    ).toBeInTheDocument();
  });
});
