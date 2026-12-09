import Link from "next/link";
import { notFound } from "next/navigation";

import { DeleteButton } from "@/presentation/customers/DeleteButton";
import { StatusBadge } from "@/presentation/components/StatusBadge";
import { createServerDependencies } from "@/di/server";
import { formatCurrency, formatDate } from "@/presentation/lib/format";

/**
 * Customer detail: a SERVER page — the record arrives via the use case with
 * the request's token; deletion is a small client island. A missing record
 * is a real 404 here (Next's not-found flow), not an in-page error state.
 */
export default async function CustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const deps = await createServerDependencies();

  const customer = await deps.getCustomer.execute(id).catch(() => null);
  if (!customer) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Link href="/customers" className="text-sm text-text-muted hover:text-primary">
            ← Back to customers
          </Link>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">{customer.company}</h1>
          <p className="mt-1 text-sm text-text-muted">{customer.contactName}</p>
        </div>
        <StatusBadge status={customer.status} />
      </div>

      <dl className="grid grid-cols-2 gap-4 rounded-lg border border-border bg-surface p-6 shadow-sm">
        <div>
          <dt className="text-sm text-text-muted">Email</dt>
          <dd className="mt-0.5">{customer.email}</dd>
        </div>
        <div>
          <dt className="text-sm text-text-muted">Country</dt>
          <dd className="mt-0.5">{customer.country}</dd>
        </div>
        <div>
          <dt className="text-sm text-text-muted">MRR</dt>
          <dd className="mt-0.5 tabular-nums">{formatCurrency(customer.mrr)}</dd>
        </div>
        <div>
          <dt className="text-sm text-text-muted">Customer since</dt>
          <dd className="mt-0.5">{formatDate(customer.createdAt)}</dd>
        </div>
      </dl>

      <div className="flex gap-3">
        <Link
          href={`/customers/${customer.id}/edit`}
          className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-on-primary hover:bg-primary-hover"
        >
          Edit
        </Link>
        <DeleteButton customer={customer} />
      </div>
    </div>
  );
}
