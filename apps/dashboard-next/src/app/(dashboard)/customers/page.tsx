import { CustomersView } from "@/presentation/customers/CustomersView";
import { createServerDependencies } from "@/di/server";

/**
 * Customers: the server loads page one through the use case and hands it
 * to the client island as `initialData` — the table's filters, sorting and
 * pagination then continue client-side against the same use case.
 */
export default async function CustomersPage() {
  const deps = await createServerDependencies();
  const initialData = await deps.listCustomers.execute({});

  return <CustomersView initialData={initialData} />;
}
