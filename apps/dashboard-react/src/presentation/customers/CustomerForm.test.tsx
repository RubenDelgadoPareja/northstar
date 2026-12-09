import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { CustomerForm } from "./CustomerForm";

const EMPTY = {
  company: "",
  contactName: "",
  email: "",
  country: "",
  status: "trial" as const,
  mrr: 0,
};

function setup(onSubmit = vi.fn()) {
  const user = userEvent.setup();
  const view = render(
    <CustomerForm
      defaultValues={EMPTY}
      submitLabel="Save"
      pending={false}
      serverError={null}
      onSubmit={async (values) => {
        onSubmit(values);
      }}
    />,
  );
  return { user, view, onSubmit };
}

describe("CustomerForm", () => {
  it("blocks submission and reports errors for empty required fields", async () => {
    const onSubmit = vi.fn();
    const { user, view } = setup(onSubmit);

    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(view.container.querySelector("#company-error")).not.toBeNull();
    expect(view.container.querySelector("#email-error")).not.toBeNull();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("submits parsed values that satisfy the shared contract", async () => {
    const onSubmit = vi.fn();
    const { user } = setup(onSubmit);

    await user.type(screen.getByLabelText("Company"), "Acme Corp");
    await user.type(screen.getByLabelText("Contact name"), "Ada Lovelace");
    await user.type(screen.getByLabelText("Email"), "ada@acme.test");
    await user.type(screen.getByLabelText("Country"), "US");
    await user.click(screen.getByRole("button", { name: "Save" }));

    await vi.waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({
        company: "Acme Corp",
        contactName: "Ada Lovelace",
        email: "ada@acme.test",
        country: "US",
        status: "trial",
        mrr: 0,
      }),
    );
  });

  it("rejects an invalid email", async () => {
    const onSubmit = vi.fn();
    const { user, view } = setup(onSubmit);

    await user.type(screen.getByLabelText("Company"), "Acme");
    await user.type(screen.getByLabelText("Contact name"), "Ada");
    await user.type(screen.getByLabelText("Email"), "not-an-email");
    await user.type(screen.getByLabelText("Country"), "US");
    await user.click(screen.getByRole("button", { name: "Save" }));

    await vi.waitFor(() => expect(view.container.querySelector("#email-error")).not.toBeNull());
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
