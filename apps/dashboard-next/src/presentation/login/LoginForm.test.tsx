import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { ApiClientError } from "@northstar/api-client";

import { clientContainer } from "@/di/client";
import { LoginForm } from "./LoginForm";

vi.mock("@/di/client", () => ({
  clientContainer: {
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

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    replace: vi.fn(),
    push: vi.fn(),
    refresh: vi.fn(),
  }),
}));

const loginMock = vi.mocked(clientContainer.login.execute);

function setup() {
  const user = userEvent.setup();
  const view = render(<LoginForm />);
  return { user, ...view };
}

describe("LoginForm", () => {
  it("logs in with the demo credentials", async () => {
    loginMock.mockResolvedValue({
      token: "token-123",
      user: { email: "demo@northstar.dev", name: "Demo User" },
    });
    const { user } = setup();

    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(loginMock).toHaveBeenCalledWith({
      email: "demo@northstar.dev",
      password: "northstar-demo",
    });
  });

  it("shows an error for invalid credentials without storing a cookie", async () => {
    loginMock.mockRejectedValue(new ApiClientError(401, "UNAUTHORIZED", "Invalid"));
    const { user } = setup();

    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByText("Invalid email or password.")).toBeInTheDocument();
    expect(document.cookie).not.toContain("ns-token");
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
