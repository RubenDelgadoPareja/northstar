import { useState } from "react";
import { Link, useNavigate } from "react-router";

import { useCreateCustomer } from "@/api/customers";
import { CustomerForm } from "@/components/CustomerForm";
import type { CustomerFormValues } from "@/components/CustomerForm";

const EMPTY: CustomerFormValues = {
  company: "",
  contactName: "",
  email: "",
  country: "",
  status: "trial",
  mrr: 0,
};

export function CustomerCreatePage() {
  const navigate = useNavigate();
  const create = useCreateCustomer();
  const [serverError, setServerError] = useState<string | null>(null);

  async function handleSubmit(values: CustomerFormValues): Promise<void> {
    setServerError(null);
    try {
      const created = await create.mutateAsync(values);
      navigate(`/customers/${created.id}`);
    } catch {
      setServerError("Could not create the customer. Check the API is running.");
    }
  }

  return (
    <div className="mx-auto max-w-md space-y-6">
      <div>
        <Link to="/customers" className="text-sm text-text-muted hover:text-primary">
          ← Back to customers
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">New customer</h1>
      </div>

      <div className="rounded-lg border border-border bg-surface p-6 shadow-sm">
        <CustomerForm
          defaultValues={EMPTY}
          submitLabel="Create customer"
          pending={create.isPending}
          serverError={serverError}
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  );
}
