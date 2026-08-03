import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DemoLoginButton } from "./DemoLoginButton";

const mockDemoLogin = vi.fn();
const mockPersistSession = vi.fn();
const mockNotify = vi.fn();
const mockNavigate = vi.fn();

vi.mock("../api/authService", () => ({
  demoLogin: () => mockDemoLogin(),
}));

vi.mock("../../../shared/auth/useAuth", () => ({
  useAuth: () => ({ persistSession: mockPersistSession }),
}));

vi.mock("../../../shared/components/useToast", () => ({
  useToast: () => ({ notify: mockNotify }),
}));

vi.mock("react-router-dom", async (importOriginal) => ({
  ...(await importOriginal()),
  useNavigate: () => mockNavigate,
}));

const renderButton = () =>
  render(
    <MemoryRouter>
      <DemoLoginButton />
    </MemoryRouter>,
  );

describe("DemoLoginButton", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("persists the demo session and navigates into the workspace on success", async () => {
    const payload = { data: { accessToken: "a", refreshToken: "b" } };
    mockDemoLogin.mockResolvedValue(payload);

    renderButton();
    await userEvent.click(
      screen.getByRole("button", { name: /try the live demo/i }),
    );

    await waitFor(() => {
      expect(mockPersistSession).toHaveBeenCalledWith(payload);
    });
    expect(mockNavigate).toHaveBeenCalledWith("/workspace/issues");
    expect(mockNotify).toHaveBeenCalledWith(
      expect.objectContaining({ tone: "success" }),
    );
  });

  it("surfaces a toast and does not navigate when demo login fails", async () => {
    mockDemoLogin.mockRejectedValue(new Error("network down"));

    renderButton();
    await userEvent.click(
      screen.getByRole("button", { name: /try the live demo/i }),
    );

    await waitFor(() => {
      expect(mockNotify).toHaveBeenCalledWith(
        expect.objectContaining({ tone: "danger" }),
      );
    });
    expect(mockPersistSession).not.toHaveBeenCalled();
    expect(mockNavigate).not.toHaveBeenCalled();
  });
});
