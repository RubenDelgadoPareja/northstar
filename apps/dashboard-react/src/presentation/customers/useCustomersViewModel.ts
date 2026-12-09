import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import type { CustomersQuery, CustomerStatus } from "@/domain/entities";
import { container } from "@/di/container";
import { useDebouncedValue } from "@/presentation/hooks/useDebouncedValue";

const PAGE_SIZE = 20;

type SortField = NonNullable<CustomersQuery["sort"]>;
type SortOrder = NonNullable<CustomersQuery["order"]>;

/**
 * Customers list view model: owns filter/sort/pagination state and derives
 * the query object that keys the server-state cache.
 */
export function useCustomersViewModel() {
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
    queryFn: () => container.listCustomers.execute(query),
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
