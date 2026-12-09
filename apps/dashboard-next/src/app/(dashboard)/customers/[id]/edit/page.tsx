import { notFound } from "next/navigation";

import { CustomerEditView } from "@/presentation/customers/CustomerEditView";
import { createServerDependencies } from "@/di/server";

/** Edit page: server loads the record; the form island submits changes. */
export default async function CustomerEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const deps = await createServerDependencies();

  const customer = await deps.getCustomer.execute(id).catch(() => null);
  if (!customer) {
    notFound();
  }

  return <CustomerEditView customer={customer} />;
}
