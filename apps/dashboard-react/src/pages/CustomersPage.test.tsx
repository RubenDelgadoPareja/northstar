import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { makeCustomer } from "@northstar/test-utils";

import { apiClient } from "@/api/client";
import { CustomersPage } from "./CustomersPage";
import { renderWithProviders } from "@/test/utils";

vi.mock("@/api/client", () => ({
  apiClient: {
    login: vi.fn(),
    me: vi.fn(),
    overview: vi.fn(),
    listCustomers: vi.fn(),
  },
}));

const listMock = vi.mocked(apiClient.listCustomers);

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

describe("CustomersPage", () => {
  it("renders the customer rows", async () => {
    listMock.mockResolvedValue(pageOfCustomers());

    renderWithProviders(<CustomersPage />, { routes: [{ path: "*", element: <CustomersPage /> }] });

    expect(await screen.findByText("Acme Corp")).toBeInTheDocument();
    expect(screen.getByText("Globex LLC")).toBeInTheDocument();
    expect(screen.getByText("2 total")).toBeInTheDocument();
  });

  it("debounces the search term into the query", async () => {
    listMock.mockResolvedValue(pageOfCustomers());
    const user = userEvent.setup();

    renderWithProviders(<CustomersPage />, { routes: [{ path: "*", element: <CustomersPage /> }] });
    await screen.findByText("Acme Corp");

    await user.type(screen.getByLabelText("Search"), "Globex");

    await waitFor(
      () => expect(listMock).toHaveBeenLastCalledWith(expect.objectContaining({ query: "Globex" })),
      { timeout: 2_000 },
    );
  });

  it("shows an empty state when nothing matches", async () => {
    listMock.mockResolvedValue({ data: [], page: 1, pageSize: 20, total: 0 });

    renderWithProviders(<CustomersPage />, { routes: [{ path: "*", element: <CustomersPage /> }] });

    expect(await screen.findByText("No customers match your filters")).toBeInTheDocument();
  });

  it("offers a retry when the API fails", async () => {
    listMock.mockRejectedValue(new Error("boom"));

    renderWithProviders(<CustomersPage />, { routes: [{ path: "*", element: <CustomersPage /> }] });

    expect(await screen.findByText("Something went wrong")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
  });
});
