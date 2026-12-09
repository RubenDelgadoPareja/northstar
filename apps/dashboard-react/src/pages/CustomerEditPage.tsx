import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";

import { useCustomer, useUpdateCustomer } from "@/api/customers";
import { ErrorState } from "@/components/ErrorState";
import { LoadingState } from "@/components/LoadingState";
import { CustomerForm } from "@/components/CustomerForm";
import type { CustomerFormValues } from "@/components/CustomerForm";

export function CustomerEditPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const customer = useCustomer(id ?? "");
  const update = useUpdateCustomer(id ?? "");
  const [serverError, setServerError] = useState<string | null>(null);

  if (customer.isPending) {
    return <LoadingState label="Loading customer…" />;
  }

  if (customer.isError || !customer.data) {
    return (
      <div className="mx-auto max-w-md">
        <ErrorState
          title="Customer not found"
          message="It may have been deleted in another tab."
          onRetry={() => void customer.refetch()}
        />
        <p className="text-center">
          <Link to="/customers" className="text-sm text-primary hover:underline">
            Back to customers
          </Link>
        </p>
      </div>
    );
  }

  async function handleSubmit(values: CustomerFormValues): Promise<void> {
    setServerError(null);
    try {
      const updated = await update.mutateAsync(values);
      navigate(`/customers/${updated.id}`);
    } catch {
      setServerError("Could not save the customer. Check the API is running.");
    }
  }

  const { id: _omit, createdAt: _omitToo, ...defaults } = customer.data;

  return (
    <div className="mx-auto max-w-md space-y-6">
      <div>
        <Link to="/customers" className="text-sm text-text-muted hover:text-primary">
          ← Back to customers
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">Edit customer</h1>
      </div>

      <div className="rounded-lg border border-border bg-surface p-6 shadow-sm">
        <CustomerForm
          defaultValues={defaults}
          submitLabel="Save changes"
          pending={update.isPending}
          serverError={serverError}
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  );
}
