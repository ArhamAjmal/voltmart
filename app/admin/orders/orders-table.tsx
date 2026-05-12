"use client";

import Link from "next/link";
import { type ColumnDef } from "@tanstack/react-table";
import { AdminTable } from "@/components/admin/admin-table";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";

export interface AdminOrderRow {
  id: string;
  orderNumber: string;
  customerEmail: string;
  customerName: string;
  status: string;
  total: number;
  itemCount: number;
  createdAt: string;
}

const STATUS_COLORS: Record<
  string,
  "default" | "primary" | "tertiary" | "success" | "danger"
> = {
  PENDING: "default",
  PROCESSING: "primary",
  SHIPPED: "tertiary",
  DELIVERED: "success",
  CANCELLED: "danger",
  REFUNDED: "danger",
};

const columns: ColumnDef<AdminOrderRow>[] = [
  {
    accessorKey: "orderNumber",
    header: "Order",
    cell: ({ row }) => (
      <Link
        href={`/admin/orders/${row.original.id}`}
        className="font-display font-semibold text-on-surface hover:text-primary"
      >
        {row.original.orderNumber}
      </Link>
    ),
  },
  {
    accessorKey: "customerName",
    header: "Customer",
    cell: ({ row }) => (
      <div>
        <p className="font-medium">{row.original.customerName}</p>
        <p className="text-xs text-on-surface-variant/70">
          {row.original.customerEmail}
        </p>
      </div>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ getValue }) => (
      <Badge variant={STATUS_COLORS[getValue<string>()] ?? "default"}>
        {getValue<string>()}
      </Badge>
    ),
  },
  {
    accessorKey: "itemCount",
    header: "Items",
    cell: ({ getValue }) => (
      <span className="text-on-surface-variant">{getValue<number>()}</span>
    ),
  },
  {
    accessorKey: "total",
    header: "Total",
    cell: ({ getValue }) => (
      <span className="font-display font-semibold tabular-nums">
        {formatCurrency(getValue<number>())}
      </span>
    ),
  },
  {
    accessorKey: "createdAt",
    header: "Placed",
    cell: ({ getValue }) => (
      <span className="text-xs text-on-surface-variant/70">
        {new Date(getValue<string>()).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })}
      </span>
    ),
  },
];

export function OrdersTable({ rows }: { rows: AdminOrderRow[] }) {
  return (
    <AdminTable
      data={rows}
      columns={columns}
      globalFilterPlaceholder="Search by order number, email, status…"
      emptyMessage="No orders yet."
    />
  );
}
