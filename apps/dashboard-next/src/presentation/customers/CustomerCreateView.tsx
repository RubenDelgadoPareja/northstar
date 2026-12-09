"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { ApiClientError } from "@northstar/api-client";

import { DomainError } from "@/domain/errors";
import type { Customer } from "@/domain/entities";
import { clientContainer } from "@/di/client";
import { CustomerForm, type CustomerFormValues } from "./CustomerForm";

const EMPTY: CustomerFormValues = {
  company: "",
  contactName: "",
  email: "",
  country: "",
  status: "trial",
  mrr: 0,
};

function toMessage(error: unknown): string {
  if (error instanceof DomainError) {
    return error.message;
  }
  if (error instanceof ApiClientError) {
    return `The API rejected the change (${error.code}).`;
  }
  return "Could not save the customer. Is the API running?";
}

export function CustomerCreateView() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(values: CustomerFormValues): Promise<void> {
    setServerError(null);
    setPending(true);
    try {
      const created: Customer = await clientContainer.createCustomer.execute(values);
      router.push(`/customers/${created.id}`);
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
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">New customer</h1>
      </div>

      <div className="rounded-lg border border-border bg-surface p-6 shadow-sm">
        <CustomerForm
          defaultValues={EMPTY}
          submitLabel="Create customer"
          pending={pending}
          serverError={serverError}
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  );
}
