import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import VerificationPage from "./VerificationPage";
import {
  ASSERTION_GROUPS,
  SIMULATOR_ACTIONS,
  SUITE_RESULTS,
} from "../../features/report/content/e2eReport";

vi.mock("../../shared/auth/useAuth", () => ({
  useAuth: () => ({ session: null, isAuthenticated: false }),
}));

const renderPage = () =>
  render(
    <MemoryRouter>
      <VerificationPage />
    </MemoryRouter>,
  );

describe("VerificationPage", () => {
  it("renders a concise public verification summary without workspace navigation", () => {
    renderPage();

    expect(
      screen.getByRole("heading", { level: 1, name: "Verification report" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Executive summary" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Validation coverage" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Engineering finding" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Run context & limits" })).toBeInTheDocument();
    expect(
      screen.queryByRole("navigation", { name: "Workspace navigation" }),
    ).not.toBeInTheDocument();
  });

  it("reports counts derived from the underlying test and assertion data", () => {
    renderPage();

    const backendTestCount = SUITE_RESULTS
      .filter((suite) => suite.suite !== "crashLens-client (vitest)")
      .reduce((total, suite) => total + suite.tests, 0);
    const dashboardSuite = SUITE_RESULTS.find(
      (suite) => suite.suite === "crashLens-client (vitest)",
    );
    const assertionCount = ASSERTION_GROUPS.reduce(
      (total, group) => total + group.count,
      0,
    );
    const passedAssertionCount = ASSERTION_GROUPS.reduce(
      (total, group) => total + group.passed,
      0,
    );
    const simulatorActionsAsDesigned = SIMULATOR_ACTIONS.filter(
      (action) => action.verdict === "pass" || action.verdict === "by-design",
    ).length;

    expect(screen.getByText(String(backendTestCount))).toBeInTheDocument();
    expect(screen.getByText(String(dashboardSuite.tests))).toBeInTheDocument();
    expect(
      screen.getByText(`${passedAssertionCount}/${assertionCount}`),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        `${simulatorActionsAsDesigned}/${SIMULATOR_ACTIONS.length}`,
      ),
    ).toBeInTheDocument();
  });

  it("keeps test-only account identifiers and raw payload walkthroughs off the public page", () => {
    renderPage();

    expect(screen.queryByText(/testcrashlens@gmail\.com/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/test crashlens org/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "The run, act by act" })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Test environment" })).not.toBeInTheDocument();
  });

  it("links back to the engineering page", () => {
    renderPage();

    expect(screen.getByRole("link", { name: /engineering/i })).toHaveAttribute(
      "href",
      "/engineering",
    );
  });
});
