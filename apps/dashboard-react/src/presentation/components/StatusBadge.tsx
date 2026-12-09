import type { CustomerStatus } from "@northstar/api-client";

const styles: Record<CustomerStatus, { label: string; className: string }> = {
  active: { label: "Active", className: "bg-accent-100 text-accent-700" },
  trial: { label: "Trial", className: "bg-accent-50 text-accent-800" },
  churned: { label: "Churned", className: "bg-danger/10 text-danger" },
};

export function StatusBadge({ status }: { status: CustomerStatus }) {
  const style = styles[status];
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${style.className}`}
    >
      {style.label}
    </span>
  );
}
