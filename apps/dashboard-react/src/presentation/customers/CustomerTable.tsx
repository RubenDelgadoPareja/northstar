import { Link } from "react-router";

import type { Customer, Paginated } from "@/domain/entities";

import { StatusBadge } from "@/presentation/components/StatusBadge";
import { formatDate, formatCurrency } from "@/presentation/lib/format";

type SortField = "company" | "mrr" | "createdAt";
type SortOrder = "asc" | "desc";

const COLUMNS: Array<{ field: SortField; label: string }> = [
  { field: "company", label: "Company" },
  { field: "mrr", label: "MRR" },
  { field: "createdAt", label: "Since" },
];

export function CustomerTable({
  page,
  sort,
  order,
  onSortChange,
}: {
  page: Paginated<Customer>;
  sort: SortField;
  order: SortOrder;
  onSortChange: (field: SortField) => void;
}) {
  function ariaSort(field: SortField): "ascending" | "descending" | "none" {
    if (field !== sort) return "none";
    return order === "asc" ? "ascending" : "descending";
  }

  function SortHeader({ field, label }: { field: SortField; label: string }): React.JSX.Element {
    return (
      <th scope="col" aria-sort={ariaSort(field)} className="px-4 py-3 text-left">
        <button
          type="button"
          onClick={() => onSortChange(field)}
          className="inline-flex items-center gap-1 font-medium hover:text-primary"
          aria-label={`Sort by ${label}`}
        >
          {label}
          {sort === field ? <span aria-hidden="true">{order === "asc" ? "↑" : "↓"}</span> : null}
        </button>
      </th>
    );
  }

  return (
    <table className="w-full text-sm">
      <thead className="border-b border-border text-text-muted">
        <tr>
          {COLUMNS.map((column) => (
            <SortHeader key={column.field} field={column.field} label={column.label} />
          ))}
          <th scope="col" className="px-4 py-3 text-left font-medium">
            Status
          </th>
          <th scope="col" className="px-4 py-3 text-right font-medium">
            <span className="sr-only">Actions</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {page.data.map((customer) => (
          <tr
            key={customer.id}
            className="border-b border-border last:border-0 hover:bg-surface-muted"
          >
            <td className="px-4 py-3">
              <Link to={`/customers/${customer.id}`} className="font-medium hover:text-primary">
                {customer.company}
              </Link>
              <p className="text-xs text-text-muted">{customer.contactName}</p>
            </td>
            <td className="px-4 py-3 tabular-nums">{formatCurrency(customer.mrr)}</td>
            <td className="px-4 py-3 text-text-muted">{formatDate(customer.createdAt)}</td>
            <td className="px-4 py-3">
              <StatusBadge status={customer.status} />
            </td>
            <td className="px-4 py-3 text-right">
              <Link
                to={`/customers/${customer.id}`}
                className="text-text-muted hover:text-primary"
                aria-label={`View ${customer.company}`}
              >
                View
              </Link>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
