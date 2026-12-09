import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { makeCustomer } from "@northstar/test-utils";

import { container } from "@/di/container";
import { CustomersPage } from "./CustomersPage";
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

const listMock = vi.mocked(container.listCustomers.execute);

function pageOfCustomers() {
  return {
    data: [
      makeCustomer({ id: "11111111-1111-4111-8111-111111111111", company: "Acme Corp", mrr: 900 }),
      makeCustomer({ id: "22222222-2222-4222-8222-222222222222", company: "Globex LLC", mrr: 300 }),
    ],
    page: 1,
    pageSize: 20,
    total: 2,
  };
}

function setup() {
  const user = userEvent.setup();
  renderWithProviders(<CustomersPage />, { routes: [{ path: "*", element: <CustomersPage /> }] });
  return user;
}

describe("CustomersPage", () => {
  it("renders the customer rows", async () => {
    listMock.mockResolvedValue(pageOfCustomers());

    setup();

    expect(await screen.findByText("Acme Corp")).toBeInTheDocument();
    expect(screen.getByText("Globex LLC")).toBeInTheDocument();
    expect(screen.getByText("2 total")).toBeInTheDocument();
  });

  it("debounces the search term into the query", async () => {
    listMock.mockResolvedValue(pageOfCustomers());
    const user = setup();
    await screen.findByText("Acme Corp");

    await user.type(screen.getByLabelText("Search"), "Globex");

    await waitFor(
      () => expect(listMock).toHaveBeenLastCalledWith(expect.objectContaining({ query: "Globex" })),
      { timeout: 2_000 },
    );
  });

  it("shows an empty state when nothing matches", async () => {
    listMock.mockResolvedValue({ data: [], page: 1, pageSize: 20, total: 0 });

    setup();

    expect(await screen.findByText("No customers match your filters")).toBeInTheDocument();
  });

  it("offers a retry when the API fails", async () => {
    listMock.mockRejectedValue(new Error("boom"));

    setup();

    expect(await screen.findByText("Something went wrong")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
  });
});
