"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { ApiClientError } from "@northstar/api-client";

import { DomainError } from "@/domain/errors";
import type { Customer } from "@/domain/entities";
import { clientContainer } from "@/di/client";
import { CustomerForm, type CustomerFormValues } from "./CustomerForm";

function toMessage(error: unknown): string {
  if (error instanceof DomainError) {
    return error.message;
  }
  if (error instanceof ApiClientError) {
    return `The API rejected the change (${error.code}).`;
  }
  return "Could not save the customer. Is the API running?";
}

export function CustomerEditView({ customer }: { customer: Customer }) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const defaults: CustomerFormValues = {
    company: customer.company,
    contactName: customer.contactName,
    email: customer.email,
    country: customer.country,
    status: customer.status,
    mrr: customer.mrr,
  };

  async function handleSubmit(values: CustomerFormValues): Promise<void> {
    setServerError(null);
    setPending(true);
    try {
      const updated: Customer = await clientContainer.updateCustomer.execute(customer.id, values);
      router.push(`/customers/${updated.id}`);
      router.refresh();
    } catch (error) {
      setServerError(toMessage(error));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-auto max-w-md space-y-6">
      <div>
        <Link href="/customers" className="text-sm text-text-muted hover:text-primary">
          ← Back to customers
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">Edit customer</h1>
      </div>

      <div className="rounded-lg border border-border bg-surface p-6 shadow-sm">
        <CustomerForm
          defaultValues={defaults}
          submitLabel="Save changes"
          pending={pending}
          serverError={serverError}
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  );
}
