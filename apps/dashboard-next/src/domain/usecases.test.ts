import { describe, expect, it, vi } from "vitest";

import { makeCustomer, makeCustomerInput } from "@northstar/test-utils";

import {
  ActiveCustomerDeletionRequiresConfirmationError,
  TrialCustomerCannotHaveRevenueError,
} from "./errors";
import type { AuthRepository } from "./repositories/auth.repository";
import type { CustomersRepository } from "./repositories/customers.repository";
import { CreateCustomerUseCase } from "./usecases/create-customer.usecase";
import { DeleteCustomerUseCase } from "./usecases/delete-customer.usecase";
import { LoginUseCase } from "./usecases/login.usecase";
import { UpdateCustomerUseCase } from "./usecases/update-customer.usecase";

/**
 * Use cases are tested against FAKE repositories implementing the domain
 * contracts — no HTTP, no framework. This is the main payoff of the layer
 * separation: business rules are pure and fast to verify.
 */
function fakeCustomersRepository(
  overrides: Partial<CustomersRepository> = {},
): CustomersRepository {
  return {
    list: vi.fn(),
    get: vi.fn().mockResolvedValue(makeCustomer()),
    create: vi.fn().mockImplementation(async (input) => makeCustomer(input)),
    update: vi.fn(),
    delete: vi.fn().mockResolvedValue({ ok: true }),
    ...overrides,
  };
}

describe("LoginUseCase", () => {
  it("delegates to the auth repository", async () => {
    const login = vi
      .fn()
      .mockResolvedValue({ token: "tok", user: { email: "a@b.test", name: "A" } });
    const auth: AuthRepository = {
      login,
      me: vi.fn(),
    };

    const result = await new LoginUseCase(auth).execute({
      email: "a@b.test",
      password: "password",
    });

    expect(login).toHaveBeenCalledWith({ email: "a@b.test", password: "password" });
    expect(result.token).toBe("tok");
  });
});

describe("CreateCustomerUseCase", () => {
  it("rejects trial customers with revenue before touching the repository", async () => {
    const repo = fakeCustomersRepository();
    const useCase = new CreateCustomerUseCase(repo);

    await expect(
      useCase.execute(makeCustomerInput({ status: "trial", mrr: 500 })),
    ).rejects.toThrowError(TrialCustomerCannotHaveRevenueError);
    expect(repo.create).not.toHaveBeenCalled();
  });

  it("creates valid customers through the repository", async () => {
    const repo = fakeCustomersRepository();
    const useCase = new CreateCustomerUseCase(repo);
    const input = makeCustomerInput({ status: "active", mrr: 300 });

    const created = await useCase.execute(input);

    expect(repo.create).toHaveBeenCalledWith(input);
    expect(created.company).toBe(input.company);
  });
});

describe("UpdateCustomerUseCase", () => {
  it("enforces the trial rule on the MERGED state, not the patch alone", async () => {
    const repo = fakeCustomersRepository({
      get: vi.fn().mockResolvedValue(makeCustomer({ status: "active", mrr: 500 })),
    });
    const useCase = new UpdateCustomerUseCase(repo);

    // Patching to trial while revenue stays is a violation, even though the
    // patch itself never mentions mrr.
    await expect(useCase.execute("id", { status: "trial" })).rejects.toThrowError(
      TrialCustomerCannotHaveRevenueError,
    );
    expect(repo.update).not.toHaveBeenCalled();
  });

  it("allows patches that keep the state valid", async () => {
    const repo = fakeCustomersRepository({
      get: vi.fn().mockResolvedValue(makeCustomer({ status: "active", mrr: 500 })),
    });
    const useCase = new UpdateCustomerUseCase(repo);

    await useCase.execute("id", { mrr: 750 });

    expect(repo.update).toHaveBeenCalledWith("id", { mrr: 750 });
  });
});

describe("DeleteCustomerUseCase", () => {
  it("blocks unconfirmed deletion of active revenue-bearing customers", async () => {
    const repo = fakeCustomersRepository({
      get: vi.fn().mockResolvedValue(makeCustomer({ status: "active", mrr: 500 })),
    });
    const useCase = new DeleteCustomerUseCase(repo);

    await expect(useCase.execute("id", false)).rejects.toThrowError(
      ActiveCustomerDeletionRequiresConfirmationError,
    );
    expect(repo.delete).not.toHaveBeenCalled();
  });

  it("deletes active revenue-bearing customers when confirmed", async () => {
    const repo = fakeCustomersRepository({
      get: vi.fn().mockResolvedValue(makeCustomer({ status: "active", mrr: 500 })),
    });
    const useCase = new DeleteCustomerUseCase(repo);

    await useCase.execute("id", true);

    expect(repo.delete).toHaveBeenCalledWith("id");
  });

  it("deletes non-revenue customers without confirmation", async () => {
    const repo = fakeCustomersRepository({
      get: vi.fn().mockResolvedValue(makeCustomer({ status: "churned", mrr: 0 })),
    });
    const useCase = new DeleteCustomerUseCase(repo);

    await useCase.execute("id");

    expect(repo.delete).toHaveBeenCalledWith("id");
  });
});
