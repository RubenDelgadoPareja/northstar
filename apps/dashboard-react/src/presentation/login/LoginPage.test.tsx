import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { ApiClientError } from "@northstar/api-client";

import { container } from "@/di/container";
import { LoginPage } from "./LoginPage";
import { renderWithProviders } from "@/test/utils";

vi.mock("@/di/container", () => ({
  container: {
    login: { execute: vi.fn() },
    me: { execute: vi.fn() },
    overview: { execute: vi.fn() },
    listCustomers: { execute: vi.fn() },
    getCustomer: { execute: vi.fn() },
    createCustomer: { execute: vi.fn() },
    updateCustomer: { execute: vi.fn() },
    deleteCustomer: { execute: vi.fn() },
  },
}));

const loginMock = vi.mocked(container.login.execute);

function setup(route = "/login") {
  const user = userEvent.setup();
  const view = renderWithProviders(<div>placeholder</div>, {
    route,
    routes: [
      { path: "/login", element: <LoginPage /> },
      { path: "/", element: <h1>Overview stub</h1> },
    ],
  });
  return { user, ...view };
}

describe("LoginPage", () => {
  it("logs in with the demo credentials and navigates home", async () => {
    loginMock.mockResolvedValue({
      token: "token-123",
      user: { email: "demo@northstar.dev", name: "Demo User" },
    });
    const { user } = setup();

    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByText("Overview stub")).toBeInTheDocument();
    expect(localStorage.getItem("ns-token")).toBe("token-123");
    expect(loginMock).toHaveBeenCalledWith({
      email: "demo@northstar.dev",
      password: "northstar-demo",
    });
  });

  it("shows an error for invalid credentials", async () => {
    loginMock.mockRejectedValue(new ApiClientError(401, "UNAUTHORIZED", "Invalid"));
    const { user } = setup();

    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByText("Invalid email or password.")).toBeInTheDocument();
    expect(localStorage.getItem("ns-token")).toBeNull();
  });

  it("shows an error when the API is unreachable", async () => {
    loginMock.mockRejectedValue(new Error("network down"));
    const { user } = setup();

    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByText("The API is unreachable. Is it running?")).toBeInTheDocument();
  });

  it("redirects to the dashboard when already authenticated", () => {
    localStorage.setItem("ns-token", "existing");
    setup();

    expect(screen.getByText("Overview stub")).toBeInTheDocument();
    expect(screen.queryByLabelText("Email")).not.toBeInTheDocument();
  });

  it("does not call the use case when the form is invalid", async () => {
    loginMock.mockClear();
    const { user } = setup();

    await user.clear(screen.getByLabelText("Email"));
    await user.clear(screen.getByLabelText("Password"));
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(
      await screen.findByText("Enter a valid email and a password of at least 8 characters."),
    ).toBeInTheDocument();
    expect(loginMock).not.toHaveBeenCalled();
  });
});
