import { useRef } from "react";
import { Link, useNavigate, useParams } from "react-router";

import { useCustomer, useDeleteCustomer } from "@/api/customers";
import { ErrorState } from "@/components/ErrorState";
import { LoadingState } from "@/components/LoadingState";
import { StatusBadge } from "@/components/StatusBadge";
import { formatCurrency, formatDate } from "@/lib/format";

export function CustomerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const customer = useCustomer(id ?? "");
  const remove = useDeleteCustomer();
  const dialogRef = useRef<HTMLDialogElement>(null);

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

  const data = customer.data;

  function confirmDelete(): void {
    dialogRef.current?.showModal();
  }

  function handleDelete(): void {
    remove.mutate(data.id, {
      onSuccess: () => navigate("/customers"),
    });
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Link to="/customers" className="text-sm text-text-muted hover:text-primary">
            ← Back to customers
          </Link>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">{data.company}</h1>
          <p className="mt-1 text-sm text-text-muted">{data.contactName}</p>
        </div>
        <StatusBadge status={data.status} />
      </div>

      <dl className="grid grid-cols-2 gap-4 rounded-lg border border-border bg-surface p-6 shadow-sm">
        <div>
          <dt className="text-sm text-text-muted">Email</dt>
          <dd className="mt-0.5">{data.email}</dd>
        </div>
        <div>
          <dt className="text-sm text-text-muted">Country</dt>
          <dd className="mt-0.5">{data.country}</dd>
        </div>
        <div>
          <dt className="text-sm text-text-muted">MRR</dt>
          <dd className="mt-0.5 tabular-nums">{formatCurrency(data.mrr)}</dd>
        </div>
        <div>
          <dt className="text-sm text-text-muted">Customer since</dt>
          <dd className="mt-0.5">{formatDate(data.createdAt)}</dd>
        </div>
      </dl>

      <div className="flex gap-3">
        <Link
          to={`/customers/${data.id}/edit`}
          className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-on-primary hover:bg-primary-hover"
        >
          Edit
        </Link>
        <button
          type="button"
          onClick={confirmDelete}
          className="rounded-md border border-danger px-4 py-2 text-sm font-semibold text-danger hover:bg-danger/10"
        >
          Delete…
        </button>
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby="delete-title"
        className="rounded-lg border border-border bg-surface p-6 shadow-md backdrop:bg-black/40"
      >
        <h2 id="delete-title" className="font-semibold">
          Delete {data.company}?
        </h2>
        <p className="mt-2 text-sm text-text-muted">
          This removes the customer from the shared API — every dashboard will see it.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="rounded-md border border-border px-4 py-2 text-sm"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={remove.isPending}
            className="rounded-md bg-danger px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            {remove.isPending ? "Deleting…" : "Delete"}
          </button>
        </div>
      </dialog>
    </div>
  );
}
