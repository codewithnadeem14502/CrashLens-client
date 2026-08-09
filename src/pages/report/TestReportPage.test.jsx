import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import TestReportPage from "./TestReportPage";
import { ASSERTION_GROUPS } from "../../features/report/content/e2eReport";

// Public page, same contract as /engineering: renders with no session, no
// workspace sidebar, and surfaces the report's real content rather than an
// empty shell.

vi.mock("../../shared/auth/useAuth", () => ({
  useAuth: () => ({ session: null, isAuthenticated: false }),
}));

vi.mock("mermaid", () => ({
  default: {
    initialize: vi.fn(),
    render: vi.fn().mockResolvedValue({ svg: "<svg></svg>" }),
  },
}));

const renderPage = () =>
  render(
    <MemoryRouter>
      <TestReportPage />
    </MemoryRouter>,
  );

describe("TestReportPage", () => {
  it("renders without an authenticated session", () => {
    renderPage();

    expect(
      screen.getByRole("heading", { level: 1, name: "End-to-end verification" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("navigation", { name: "Workspace navigation" }),
    ).not.toBeInTheDocument();
  });

  it("renders every major section", () => {
    renderPage();

    for (const name of [
      "What was tested",
      "The run, act by act",
      "Results",
      "The bug this run was built to prove",
      "What this run demonstrates",
      "Test environment",
    ]) {
      expect(screen.getByRole("heading", { name })).toBeInTheDocument();
    }
  });

  it("the headline pass rate matches the per-group assertion counts", () => {
    renderPage();

    const total = ASSERTION_GROUPS.reduce((sum, g) => sum + g.count, 0);
    const passed = ASSERTION_GROUPS.reduce((sum, g) => sum + g.passed, 0);

    // The headline number is a claim made to a reader; this fails if it
    // ever drifts from the data backing it. (It already caught one
    // miscount - the groups summed to 42 while the headline said 41.)
    expect(passed).toBe(total);
    expect(screen.getByText(`${passed}/${total}`)).toBeInTheDocument();
    expect(screen.getByText(`${passed} passed`)).toBeInTheDocument();
  });

  it("shows the corrected DSN in the walkthrough", () => {
    renderPage();

    expect(
      screen.getByText(/api\.crashlens\.online\/6a70d948b1d66a9861d566a5/),
    ).toBeInTheDocument();
  });

  it("quotes the old broken DSN only as the bug's symptom", () => {
    renderPage();

    // localhost:3003 SHOULD appear on this page - but only as prose inside
    // the bug write-up's definition list, never in a <pre> sample block
    // presented as current output.
    const mentions = screen.getAllByText(/localhost:3003/);
    expect(mentions.length).toBeGreaterThan(0);
    for (const mention of mentions) {
      expect(mention.closest("dd")).not.toBeNull();
      expect(mention.closest("pre")).toBeNull();
    }
  });

  it("links back to the engineering page", () => {
    renderPage();

    expect(screen.getByRole("link", { name: /how it works/i })).toHaveAttribute(
      "href",
      "/engineering",
    );
  });
});
