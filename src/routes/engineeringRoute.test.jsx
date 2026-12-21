import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { ToastProvider } from "../shared/components/ToastProvider";
import { AppRoutes } from "./AppRoutes";

// The engineering page is public and lives outside /workspace. These tests
// pin the two things that are easy to break: it must render with no
// session at all, and the pre-move /workspace/engineering URL must keep
// working for anyone who bookmarked or linked it.

vi.mock("../shared/auth/useAuth", () => ({
  useAuth: () => ({ session: null, isAuthenticated: false }),
}));

vi.mock("mermaid", () => ({
  default: {
    initialize: vi.fn(),
    render: vi.fn().mockResolvedValue({ svg: "<svg></svg>" }),
  },
}));

const renderAt = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <ToastProvider>
        <AppRoutes />
      </ToastProvider>
    </MemoryRouter>,
  );

describe("engineering route", () => {
  it("serves /engineering to an unauthenticated visitor", async () => {
    renderAt("/engineering");

    await waitFor(() => {
      expect(
        screen.getByRole("heading", { level: 1, name: "CrashLens" }),
      ).toBeInTheDocument();
    });
  });

  it("redirects the old /workspace/engineering URL to /engineering", async () => {
    renderAt("/workspace/engineering");

    // Renders the page rather than bouncing an unauthenticated visitor to
    // /auth via the catch-all - proof the redirect landed on the public
    // route and not the ProtectedRoute-guarded workspace.
    await waitFor(() => {
      expect(
        screen.getByRole("heading", { level: 1, name: "CrashLens" }),
      ).toBeInTheDocument();
    });
  });
});
