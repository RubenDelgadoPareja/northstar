import { Link, useNavigate } from "react-router";

import { CustomerForm } from "./CustomerForm";
import type { CustomerFormValues } from "./CustomerForm";
import { useCustomerFormViewModel } from "./useCustomerFormViewModel";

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
  const vm = useCustomerFormViewModel();

  async function handleSubmit(values: CustomerFormValues): Promise<void> {
    const created = await vm.submitCreate(values);
    if (created) {
      navigate(`/customers/${created.id}`);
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
          pending={vm.pending}
          serverError={vm.serverError}
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  );
}
