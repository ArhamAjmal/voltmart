"use client";

import Link from "next/link";
import Image from "next/image";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { type ColumnDef } from "@tanstack/react-table";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { AdminTable } from "@/components/admin/admin-table";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";

export interface AdminProductRow {
  id: string;
  slug: string;
  name: string;
  price: number;
  stock: number;
  isActive: boolean;
  featured: boolean;
  category: string;
  brand: string;
  image: string | null;
}

function RowActions({ row }: { row: AdminProductRow }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const remove = () => {
    if (!confirm(`Delete "${row.name}"? This cannot be undone.`)) return;
    startTransition(async () => {
      const res = await fetch(`/api/products/${row.slug}`, { method: "DELETE" });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        toast.error(d.error ?? "Delete failed");
        return;
      }
      toast.success("Product deleted");
      router.refresh();
    });
  };

  return (
    <div className="flex items-center gap-1">
      <Link
        href={`/admin/products/${row.slug}`}
        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-on-surface-variant hover:bg-[var(--c-glass)] hover:text-on-surface"
        aria-label="Edit"
      >
        <Pencil className="h-3.5 w-3.5" />
      </Link>
      <button
        type="button"
        aria-label="Delete"
        disabled={pending}
        onClick={remove}
        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-on-surface-variant hover:bg-[var(--c-glass)] hover:text-error disabled:opacity-50"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

const columns: ColumnDef<AdminProductRow>[] = [
  {
    accessorKey: "name",
    header: "Product",
    cell: ({ row }) => (
      <div className="flex items-center gap-3">
        <div className="relative h-10 w-10 overflow-hidden rounded-lg bg-[var(--c-surface-low)]">
          {row.original.image ? (
            <Image
              src={row.original.image}
              alt=""
              fill
              sizes="40px"
              className="object-cover"
            />
          ) : (
            <div className="h-full w-full bg-[image:var(--grad-brand)] opacity-70" />
          )}
        </div>
        <div className="min-w-0">
          <Link
            href={`/admin/products/${row.original.slug}`}
            className="line-clamp-1 text-sm font-semibold hover:text-primary"
          >
            {row.original.name}
          </Link>
          <p className="text-[11px] text-on-surface-variant/70">
            {row.original.slug}
          </p>
        </div>
      </div>
    ),
  },
  {
    accessorKey: "category",
    header: "Category",
    cell: ({ row }) => (
      <span className="text-on-surface-variant">{row.original.category}</span>
    ),
  },
  {
    accessorKey: "brand",
    header: "Brand",
    cell: ({ row }) => (
      <span className="text-on-surface-variant">{row.original.brand}</span>
    ),
  },
  {
    accessorKey: "price",
    header: "Price",
    cell: ({ getValue }) => (
      <span className="font-display font-semibold tabular-nums">
        {formatCurrency(getValue<number>())}
      </span>
    ),
  },
  {
    accessorKey: "stock",
    header: "Stock",
    cell: ({ getValue }) => {
      const stock = getValue<number>();
      return (
        <span
          className={
            stock <= 5
              ? "tabular-nums text-error"
              : "tabular-nums text-on-surface"
          }
        >
          {stock}
        </span>
      );
    },
  },
  {
    accessorKey: "isActive",
    header: "Status",
    cell: ({ row }) => (
      <div className="flex items-center gap-1">
        {row.original.isActive ? (
          <Badge variant="tertiary">Live</Badge>
        ) : (
          <Badge variant="danger">Draft</Badge>
        )}
        {row.original.featured && <Badge variant="primary">★</Badge>}
      </div>
    ),
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => <RowActions row={row.original} />,
    enableSorting: false,
  },
];

export function ProductsTable({ rows }: { rows: AdminProductRow[] }) {
  return (
    <AdminTable
      data={rows}
      columns={columns}
      globalFilterPlaceholder="Search products by name, slug, brand…"
      emptyMessage="No products yet — create your first product."
    />
  );
}
