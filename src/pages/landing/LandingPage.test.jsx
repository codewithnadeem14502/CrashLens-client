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
  it("renders for a logged-out visitor with a sign-in CTA to /auth", () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: false });

    renderLanding();

    expect(
      screen.getByRole("heading", { level: 1, name: /fix it/i }),
    ).toBeInTheDocument();
    const getStartedLinks = screen.getAllByRole("link", { name: /get started/i });
    expect(getStartedLinks[0]).toHaveAttribute("href", "/auth");
    expect(screen.getAllByRole("link", { name: /sign in/i }).length).toBeGreaterThan(0);
    expect(
      screen.getByRole("button", { name: /try the live demo/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /how it works/i }),
    ).toHaveAttribute("href", "/engineering");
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

  it("showcases all three capability groups", () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: false });

    renderLanding();

    expect(screen.getByText(/error monitoring & issue tracking/i)).toBeInTheDocument();
    expect(screen.getByText(/performance monitoring & tracing/i)).toBeInTheDocument();
    expect(screen.getByText(/ai-assisted issue resolution/i)).toBeInTheDocument();
  });

  it("marks AI-Assisted Issue Resolution as upcoming, not shipped", () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: false });

    renderLanding();

    expect(screen.getByText(/^upcoming$/i)).toBeInTheDocument();
  });

  it("still shows the decorative live issue stream", () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: false });

    renderLanding();

    expect(screen.getByText(/live issue stream/i)).toBeInTheDocument();
  });
});
