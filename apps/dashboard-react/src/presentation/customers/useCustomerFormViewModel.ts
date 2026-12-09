import { useState } from "react";

import { ApiClientError } from "@northstar/api-client";

import { DomainError } from "@/domain/errors";
import type { Customer } from "@/domain/entities";
import type { CustomerFormValues } from "./CustomerForm";
import { container } from "@/di/container";

function toMessage(error: unknown): string {
  if (error instanceof DomainError) {
    return error.message;
  }
  if (error instanceof ApiClientError) {
    return `The API rejected the change (${error.code}).`;
  }
  return "Could not save the customer. Is the API running?";
}

/**
 * Customer form view model: submits through the domain use cases and
 * surfaces domain errors (business rules) as readable messages.
 */
export function useCustomerFormViewModel() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submitCreate(values: CustomerFormValues): Promise<Customer | null> {
    setServerError(null);
    setPending(true);
    try {
      return await container.createCustomer.execute(values);
    } catch (error) {
      setServerError(toMessage(error));
      return null;
    } finally {
      setPending(false);
    }
  }

  async function submitUpdate(id: string, values: CustomerFormValues): Promise<Customer | null> {
    setServerError(null);
    setPending(true);
    try {
      return await container.updateCustomer.execute(id, values);
    } catch (error) {
      setServerError(toMessage(error));
      return null;
    } finally {
      setPending(false);
    }
  }

  return { serverError, pending, submitCreate, submitUpdate };
}
