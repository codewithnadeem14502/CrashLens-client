import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { ToastProvider } from "../../shared/components/ToastProvider";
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
      <ToastProvider>
        <EngineeringPage />
      </ToastProvider>
    </MemoryRouter>,
  );

describe("EngineeringPage", () => {
  it("renders without an authenticated session", () => {
    renderEngineeringPage();

    expect(
      screen.getByRole("heading", { level: 1, name: "CrashLens" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Turn production failures into clear, actionable issues."),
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

  it("shows the footer with the supplied social profiles", () => {
    renderEngineeringPage();

    expect(
      screen.getByText(
        `© ${new Date().getFullYear()} CrashLens. All rights reserved.`,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Nadeem").closest(".site-footer-credit"),
    ).toHaveTextContent("Made with JavaScript by Nadeem");
    expect(
      screen.getByRole("link", { name: "Nadeem on LinkedIn" }),
    ).toHaveAttribute("href", "https://www.linkedin.com/in/codewithnadeem/");
    expect(
      screen.getByRole("link", { name: "Nadeem on GitHub" }),
    ).toHaveAttribute("href", "https://github.com/codewithnadeem14502");
  });

  it("presents the project purpose, key capabilities, and delivery flows", () => {
    renderEngineeringPage();

    expect(
      screen.getByTitle("CrashLens engineering demo"),
    ).toHaveAttribute(
      "src",
      "https://drive.google.com/file/d/1DB5bKsM9FHf403SGB3jhtedCxcbz1oLI/preview",
    );
    expect(
      screen.getByRole("heading", { name: "Key features" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "How an event becomes an issue" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "System architecture" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Event ingestion, end to end" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Dashboards & alerts" })).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "CrashLens project at a glance" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Engineering FAQ" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Packages" })).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Technology stack" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Supporting flows" })).not.toBeInTheDocument();
  });

  it("shows a prioritized logo-only stack and offers a concise SDK quick start", () => {
    renderEngineeringPage();

    const logos = within(
      screen.getByRole("list", { name: "CrashLens technology logos" }),
    )
      .getAllByRole("img")
      .map((logo) => logo.getAttribute("aria-label"));
    expect(logos.slice(0, 6)).toEqual([
      "React 19",
      "Node.js",
      "Express",
      "MongoDB and Mongoose",
      "RabbitMQ",
      "Redis",
    ]);
    expect(logos).toContain("AWS");
    expect(logos).toContain("Hostinger");
    expect(screen.queryByText("React 19")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Quick start" })).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "View crashlens on npm" }),
    ).toHaveAttribute("href", "https://www.npmjs.com/package/crashlens");
    expect(
      screen.getByRole("article", { name: "server.js code example" }),
    ).toHaveTextContent("crashlens.errorHandler()");
  });

  it("copies the SDK install command and confirms the action", async () => {
    const clipboardDescriptor = Object.getOwnPropertyDescriptor(
      navigator,
      "clipboard",
    );
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });

    try {
      renderEngineeringPage();
      fireEvent.click(
        screen.getByRole("button", { name: "Copy npm install command" }),
      );

      await waitFor(() => {
        expect(writeText).toHaveBeenCalledWith("npm install crashlens");
        expect(
          screen.getByRole("button", { name: "Install command copied" }),
        ).toBeInTheDocument();
      });
    } finally {
      if (clipboardDescriptor) {
        Object.defineProperty(navigator, "clipboard", clipboardDescriptor);
      } else {
        Reflect.deleteProperty(navigator, "clipboard");
      }
    }
  });

  it("keeps FAQ answers collapsed until their question is selected", () => {
    renderEngineeringPage();

    const question = screen.getByRole("button", {
      name: /What happens when message processing fails/,
    });
    expect(question).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByText(
        /event-service does not currently have a publisher retry\/DLQ wrapper/,
      ),
    ).not.toBeInTheDocument();

    fireEvent.click(question);

    expect(question).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getByText(
        /event-service does not currently have a publisher retry\/DLQ wrapper/,
      ),
    ).toBeVisible();
  });

  it("provides independent zoom and reset controls for both diagrams", () => {
    renderEngineeringPage();

    expect(screen.getAllByText("68%")).toHaveLength(1);
    expect(screen.getAllByText("100%")).toHaveLength(1);

    fireEvent.click(screen.getByRole("button", { name: "Zoom in System architecture" }));

    expect(screen.getByText("120%")).toBeInTheDocument();
    expect(screen.getAllByText("68%")).toHaveLength(1);

    fireEvent.click(screen.getByRole("button", { name: "Reset System architecture view" }));

    expect(screen.getAllByText("100%")).toHaveLength(1);
    expect(screen.getAllByText("68%")).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Zoom in Event ingestion" })).toBeInTheDocument();

    fireEvent.wheel(
      screen.getByRole("img", { name: /CrashLens system architecture/ }),
      { deltaY: -300, clientX: 100, clientY: 100 },
    );

    expect(screen.getByText("135%")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Reset Event ingestion view" }));

    expect(screen.getAllByText("68%")).toHaveLength(1);
  });
});
