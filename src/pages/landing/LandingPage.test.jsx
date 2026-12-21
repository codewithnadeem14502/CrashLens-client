import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { LandingPage } from "./LandingPage";

const mockUseAuth = vi.fn();

vi.mock("../../shared/auth/useAuth", () => ({
  useAuth: () => mockUseAuth(),
}));

// DemoLoginButton (rendered in the hero for logged-out visitors) reaches
// for the toast context, which this page test doesn't mount a provider for.
vi.mock("../../shared/components/useToast", () => ({
  useToast: () => ({ notify: vi.fn() }),
}));

function renderLanding() {
  return render(
    <MemoryRouter initialEntries={["/"]}>
      <LandingPage />
    </MemoryRouter>,
  );
}

describe("LandingPage", () => {
  it("renders a product-focused pitch and start-monitoring CTA for logged-out visitors", () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: false });

    renderLanding();

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /full story behind every production issue/i,
      }),
    ).toBeInTheDocument();
    const startMonitoringLinks = screen.getAllByRole("link", {
      name: /start monitoring/i,
    });
    expect(startMonitoringLinks[0]).toHaveAttribute("href", "/auth");
    expect(screen.getAllByRole("link", { name: /sign in/i }).length).toBeGreaterThan(0);
    expect(
      screen.getByRole("button", { name: /try the live demo/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /how it works/i }),
    ).toHaveAttribute("href", "#workflow");
    expect(
      screen.getByRole("link", { name: /engineering/i }),
    ).toHaveAttribute("href", "/engineering");
    expect(
      screen.getByRole("link", { name: /^verification$/i }),
    ).toHaveAttribute("href", "/verification");
  });

  it("renders for an authenticated visitor with a dashboard CTA, no sign-in link", () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: true });

    renderLanding();

    const dashboardLinks = screen.getAllByRole("link", { name: /open dashboard/i });
    expect(dashboardLinks[0]).toHaveAttribute("href", "/workspace/projects");
    expect(screen.queryByRole("link", { name: /^sign in$/i })).not.toBeInTheDocument();
    // The demo entry point is for visitors, not signed-in users.
    expect(
      screen.queryByRole("button", { name: /try the live demo/i }),
    ).not.toBeInTheDocument();
  });

  it("uses the shared current-year footer and social profile links", () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: false });

    renderLanding();

    expect(
      screen.getByText(
        `© ${new Date().getFullYear()} CrashLens. All rights reserved.`,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Nadeem on LinkedIn" }),
    ).toHaveAttribute("href", "https://www.linkedin.com/in/codewithnadeem/");
    expect(
      screen.getByRole("link", { name: "Nadeem on GitHub" }),
    ).toHaveAttribute("href", "https://github.com/codewithnadeem14502");
  });

  it("explains the workflow and the shipped observability capabilities", () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: false });

    renderLanding();

    expect(
      screen.getByRole("heading", { name: /clearer next step when production breaks/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/errors & issue grouping/i)).toBeInTheDocument();
    expect(screen.getByText(/performance tracing/i)).toBeInTheDocument();
    expect(screen.getByText(/logs, dashboards & alerts/i)).toBeInTheDocument();
    expect(screen.getByText(/cron & uptime monitoring/i)).toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: /signals unified by CrashLens/i }),
    ).toHaveTextContent(/one prioritized issue queue/i);
  });

  it("does not pitch planned AI assistance as a shipped capability", () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: false });

    renderLanding();

    expect(
      screen.queryByText(/ai-assisted issue resolution|upcoming/i),
    ).not.toBeInTheDocument();
  });

  it("still shows the decorative live issue stream", () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: false });

    renderLanding();

    expect(screen.getByText(/live issue stream/i)).toBeInTheDocument();
  });
});
