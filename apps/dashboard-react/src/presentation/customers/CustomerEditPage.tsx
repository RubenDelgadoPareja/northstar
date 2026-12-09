import { Link, useNavigate, useParams } from "react-router";

import { ErrorState } from "@/presentation/components/ErrorState";
import { LoadingState } from "@/presentation/components/LoadingState";
import { CustomerForm } from "./CustomerForm";
import type { CustomerFormValues } from "./CustomerForm";
import { useCustomerFormViewModel } from "./useCustomerFormViewModel";
import { useCustomerDetailViewModel } from "./useCustomerDetailViewModel";

export function CustomerEditPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const detail = useCustomerDetailViewModel(id ?? "");
  const form = useCustomerFormViewModel();

  if (detail.customer.isPending) {
    return <LoadingState label="Loading customer…" />;
  }

  if (detail.customer.isError || !detail.customer.data) {
    return (
      <div className="mx-auto max-w-md">
        <ErrorState
          title="Customer not found"
          message="It may have been deleted in another tab."
          onRetry={() => void detail.customer.refetch()}
        />
        <p className="text-center">
          <Link to="/customers" className="text-sm text-primary hover:underline">
            Back to customers
          </Link>
        </p>
      </div>
    );
  }

  const { id: _omit, createdAt: _omitToo, ...defaults } = detail.customer.data;

  async function handleSubmit(values: CustomerFormValues): Promise<void> {
    const updated = await form.submitUpdate(id ?? "", values);
    if (updated) {
      navigate(`/customers/${updated.id}`);
    }
  }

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
          pending={form.pending}
          serverError={form.serverError}
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  );
}
