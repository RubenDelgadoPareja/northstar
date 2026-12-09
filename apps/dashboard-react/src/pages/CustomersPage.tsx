import { useState } from "react";
import { Link } from "react-router";

import type { CustomersQuery, CustomerStatus } from "@northstar/api-client";

import { useCustomers } from "@/api/customers";
import { CustomerTable } from "@/components/CustomerTable";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { LoadingState } from "@/components/LoadingState";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";

const PAGE_SIZE = 20;

export function CustomersPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<CustomerStatus | "">("");
  const [sort, setSort] = useState<NonNullable<CustomersQuery["sort"]>>("mrr");
  const [order, setOrder] = useState<NonNullable<CustomersQuery["order"]>>("desc");
  const [pageNumber, setPageNumber] = useState(1);

  const debouncedSearch = useDebouncedValue(search);

  const query = {
    query: debouncedSearch || undefined,
    status: status || undefined,
    sort,
    order,
    page: pageNumber,
    pageSize: PAGE_SIZE,
  };

  const customers = useCustomers(query);

  function handleSortChange(field: NonNullable<CustomersQuery["sort"]>): void {
    if (field === sort) {
      setOrder((current) => (current === "asc" ? "desc" : "asc"));
    } else {
      setSort(field);
      setOrder("desc");
    }
    setPageNumber(1);
  }

  const totalPages = customers.data ? Math.max(1, Math.ceil(customers.data.total / PAGE_SIZE)) : 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Customers</h1>
          <p className="mt-1 text-sm text-text-muted">
            {customers.data ? `${customers.data.total} total` : "…"}
          </p>
        </div>
        <Link
          to="/customers/new"
          className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-on-primary hover:bg-primary-hover"
        >
          New customer
        </Link>
      </div>

      <form className="flex flex-wrap items-end gap-3" role="search">
        <div className="grow">
          <label htmlFor="customer-search" className="block text-sm font-medium">
            Search
          </label>
          <input
            id="customer-search"
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPageNumber(1);
            }}
            placeholder="Company or contact name"
            className="mt-1 w-full max-w-xs rounded-md border border-border bg-surface px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="customer-status" className="block text-sm font-medium">
            Status
          </label>
          <select
            id="customer-status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as CustomerStatus | "");
              setPageNumber(1);
            }}
            className="mt-1 rounded-md border border-border bg-surface px-3 py-2 text-sm"
          >
            <option value="">All</option>
            <option value="active">Active</option>
            <option value="trial">Trial</option>
            <option value="churned">Churned</option>
          </select>
        </div>
      </form>

      <div className="overflow-x-auto rounded-lg border border-border bg-surface shadow-sm">
        {customers.isPending ? (
          <LoadingState label="Loading customers…" />
        ) : customers.isError ? (
          <ErrorState
            message="Could not load customers from the API."
            onRetry={() => void customers.refetch()}
          />
        ) : customers.data && customers.data.data.length === 0 ? (
          <EmptyState
            title="No customers match your filters"
            message="Try a different search or status."
          />
        ) : customers.data ? (
          <CustomerTable
            page={customers.data}
            sort={sort}
            order={order}
            onSortChange={handleSortChange}
          />
        ) : null}
      </div>

      {customers.data && customers.data.total > 0 ? (
        <nav aria-label="Pagination" className="flex items-center justify-between">
          <p className="text-sm text-text-muted">
            Page {customers.data.page} of {totalPages}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={customers.data.page <= 1}
              onClick={() => setPageNumber((current) => current - 1)}
              className="rounded-md border border-border px-3 py-1.5 text-sm disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={customers.data.page >= totalPages}
              onClick={() => setPageNumber((current) => current + 1)}
              className="rounded-md border border-border px-3 py-1.5 text-sm disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </nav>
      ) : null}
    </div>
  );
}
