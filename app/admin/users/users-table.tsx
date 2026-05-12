"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { type ColumnDef } from "@tanstack/react-table";
import { ShieldCheck, ShieldOff, UserCog, UserX } from "lucide-react";
import { toast } from "sonner";

import { AdminTable } from "@/components/admin/admin-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export interface AdminUserRow {
  id: string;
  email: string;
  name: string;
  role: "USER" | "ADMIN";
  isBlocked: boolean;
  isVerified: boolean;
  orders: number;
  createdAt: string;
}

function UserActions({ user }: { user: AdminUserRow }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const patch = (body: Record<string, unknown>, successMsg: string) => {
    startTransition(async () => {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Update failed");
        return;
      }
      toast.success(successMsg);
      router.refresh();
    });
  };

  return (
    <div className="flex items-center gap-1">
      <Button
        variant="glass"
        size="sm"
        disabled={pending}
        onClick={() =>
          patch(
            { role: user.role === "ADMIN" ? "USER" : "ADMIN" },
            `Role set to ${user.role === "ADMIN" ? "USER" : "ADMIN"}`
          )
        }
        className="h-8 px-3 text-xs"
      >
        {user.role === "ADMIN" ? (
          <>
            <UserCog className="h-3.5 w-3.5" />
            Demote
          </>
        ) : (
          <>
            <ShieldCheck className="h-3.5 w-3.5" />
            Promote
          </>
        )}
      </Button>
      <Button
        variant={user.isBlocked ? "glass" : "destructive"}
        size="sm"
        disabled={pending}
        onClick={() =>
          patch(
            { isBlocked: !user.isBlocked },
            user.isBlocked ? "User unblocked" : "User blocked"
          )
        }
        className="h-8 px-3 text-xs"
      >
        {user.isBlocked ? (
          <>
            <ShieldOff className="h-3.5 w-3.5" />
            Unblock
          </>
        ) : (
          <>
            <UserX className="h-3.5 w-3.5" />
            Block
          </>
        )}
      </Button>
    </div>
  );
}

const columns: ColumnDef<AdminUserRow>[] = [
  {
    accessorKey: "name",
    header: "Customer",
    cell: ({ row }) => (
      <div>
        <p className="text-sm font-semibold">{row.original.name}</p>
        <p className="text-xs text-on-surface-variant/70">
          {row.original.email}
        </p>
      </div>
    ),
  },
  {
    accessorKey: "role",
    header: "Role",
    cell: ({ getValue }) => (
      <Badge variant={getValue<string>() === "ADMIN" ? "primary" : "default"}>
        {getValue<string>()}
      </Badge>
    ),
  },
  {
    accessorKey: "orders",
    header: "Orders",
    cell: ({ getValue }) => (
      <span className="tabular-nums">{getValue<number>()}</span>
    ),
  },
  {
    accessorKey: "isBlocked",
    header: "Status",
    cell: ({ row }) =>
      row.original.isBlocked ? (
        <Badge variant="danger">Blocked</Badge>
      ) : (
        <Badge variant="tertiary">Active</Badge>
      ),
  },
  {
    accessorKey: "createdAt",
    header: "Joined",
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
  {
    id: "actions",
    header: "",
    cell: ({ row }) => <UserActions user={row.original} />,
    enableSorting: false,
  },
];

export function UsersTable({ rows }: { rows: AdminUserRow[] }) {
  return (
    <AdminTable
      data={rows}
      columns={columns}
      globalFilterPlaceholder="Search by name, email…"
      emptyMessage="No customers yet."
    />
  );
}
