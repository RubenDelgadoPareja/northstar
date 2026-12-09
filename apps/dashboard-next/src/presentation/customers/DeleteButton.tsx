"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { ActiveCustomerDeletionRequiresConfirmationError } from "@/domain/errors";
import type { Customer } from "@/domain/entities";
import { clientContainer } from "@/di/client";

/**
 * Delete island: the domain decides whether confirmation is needed; the
 * view just obeys — same rule, same flow as the React and Angular apps.
 */
export function DeleteButton({ customer }: { customer: Customer }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  async function handleDeleteClick(): Promise<void> {
    try {
      await clientContainer.deleteCustomer.execute(customer.id, false);
      router.push("/customers");
      router.refresh();
    } catch (error) {
      if (error instanceof ActiveCustomerDeletionRequiresConfirmationError) {
        dialogRef.current?.showModal();
        return;
      }
      throw error;
    }
  }

  async function handleConfirmedDelete(): Promise<void> {
    setDeleting(true);
    try {
      await clientContainer.deleteCustomer.execute(customer.id, true);
      router.push("/customers");
      router.refresh();
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => void handleDeleteClick()}
        disabled={deleting}
        className="rounded-md border border-danger px-4 py-2 text-sm font-semibold text-danger hover:bg-danger/10 disabled:opacity-60"
      >
        Delete
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="delete-title"
        className="rounded-lg border border-border bg-surface p-6 shadow-md backdrop:bg-black/40"
      >
        <h2 id="delete-title" className="font-semibold">
          Delete {customer.company}?
        </h2>
        <p className="mt-2 text-sm text-text-muted">
          This customer is active and generates revenue. Deleting removes it from the shared API —
          every dashboard will see it.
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
            onClick={() => void handleConfirmedDelete()}
            disabled={deleting}
            className="rounded-md bg-danger px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            {deleting ? "Deleting…" : "Yes, delete"}
          </button>
        </div>
      </dialog>
    </>
  );
}
