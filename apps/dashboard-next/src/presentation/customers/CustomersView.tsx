"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";

import type { CustomersQuery, CustomerStatus, Paginated, Customer } from "@/domain/entities";
import { clientContainer } from "@/di/client";
import { CustomerTable } from "./CustomerTable";
import { EmptyState } from "@/presentation/components/EmptyState";
import { ErrorState } from "@/presentation/components/ErrorState";
import { LoadingState } from "@/presentation/components/LoadingState";
import { useDebouncedValue } from "@/presentation/hooks/useDebouncedValue";

const PAGE_SIZE = 20;

type SortField = NonNullable<CustomersQuery["sort"]>;
type SortOrder = NonNullable<CustomersQuery["order"]>;

/**
 * Customers list view model (client island): same shape as the React SPA's,
 * plus `initialData` streamed from the server so the first paint has rows.
 */
export function useCustomersViewModel(initialData: Paginated<Customer>) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<CustomerStatus | "">("");
  const [sort, setSort] = useState<SortField>("mrr");
  const [order, setOrder] = useState<SortOrder>("desc");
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

  const customers = useQuery({
    queryKey: ["customers", query] as const,
    queryFn: () => clientContainer.listCustomers.execute(query),
    // The server page fetched the DEFAULT query (mrr/desc, page 1, no
    // filters) — initialData only applies to that exact shape.
    initialData:
      pageNumber === 1 && !debouncedSearch && !status && sort === "mrr" && order === "desc"
        ? initialData
        : undefined,
  });

  function handleSearchChange(value: string): void {
    setSearch(value);
    setPageNumber(1);
  }

  function handleStatusChange(value: CustomerStatus | ""): void {
    setStatus(value);
    setPageNumber(1);
  }

  function handleSortChange(field: SortField): void {
    if (field === sort) {
      setOrder((current) => (current === "asc" ? "desc" : "asc"));
    } else {
      setSort(field);
      setOrder("desc");
    }
    setPageNumber(1);
  }

  const totalPages = customers.data ? Math.max(1, Math.ceil(customers.data.total / PAGE_SIZE)) : 1;

  return {
    search,
    handleSearchChange,
    status,
    handleStatusChange,
    sort,
    order,
    handleSortChange,
    pageNumber,
    setPageNumber,
    customers,
    totalPages,
  };
}

export function CustomersView({ initialData }: { initialData: Paginated<Customer> }) {
  const vm = useCustomersViewModel(initialData);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Customers</h1>
          <p className="mt-1 text-sm text-text-muted">
            {vm.customers.data ? `${vm.customers.data.total} total` : "…"}
          </p>
        </div>
        <Link
          href="/customers/new"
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
            value={vm.search}
            onChange={(event) => vm.handleSearchChange(event.target.value)}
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
            value={vm.status}
            onChange={(event) => vm.handleStatusChange(event.target.value as typeof vm.status)}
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
        {vm.customers.isPending ? (
          <LoadingState label="Loading customers…" />
        ) : vm.customers.isError ? (
          <ErrorState
            message="Could not load customers from the API."
            onRetry={() => void vm.customers.refetch()}
          />
        ) : vm.customers.data && vm.customers.data.data.length === 0 ? (
          <EmptyState
            title="No customers match your filters"
            message="Try a different search or status."
          />
        ) : vm.customers.data ? (
          <CustomerTable
            page={vm.customers.data}
            sort={vm.sort}
            order={vm.order}
            onSortChange={vm.handleSortChange}
          />
        ) : null}
      </div>

      {vm.customers.data && vm.customers.data.total > 0 ? (
        <nav aria-label="Pagination" className="flex items-center justify-between">
          <p className="text-sm text-text-muted">
            Page {vm.customers.data.page} of {vm.totalPages}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={vm.customers.data.page <= 1}
              onClick={() => vm.setPageNumber((current) => current - 1)}
              className="rounded-md border border-border px-3 py-1.5 text-sm disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={vm.customers.data.page >= vm.totalPages}
              onClick={() => vm.setPageNumber((current) => current + 1)}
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
