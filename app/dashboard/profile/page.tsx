import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ProfileForm } from "./profile-form";
import { Card } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const session = await auth();
  const user = await prisma.user.findUnique({
    where: { id: session!.user.id },
    select: {
      email: true,
      firstName: true,
      lastName: true,
      image: true,
      createdAt: true,
    },
  });

  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <Card>
        <h2 className="font-display text-lg font-semibold">Profile</h2>
        <p className="mt-1 text-sm text-on-surface-variant/80">
          Personal information shown on orders and reviews.
        </p>
        <ProfileForm
          defaultValues={{
            firstName: user?.firstName ?? "",
            lastName: user?.lastName ?? "",
          }}
          email={user?.email ?? ""}
        />
      </Card>

      <Card>
        <h3 className="font-display text-base font-semibold">Account</h3>
        <dl className="mt-4 flex flex-col gap-3 text-sm">
          <div>
            <dt className="text-xs uppercase tracking-[0.15em] text-on-surface-variant/60">
              Email
            </dt>
            <dd className="text-on-surface">{user?.email}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-[0.15em] text-on-surface-variant/60">
              Member since
            </dt>
            <dd className="text-on-surface">
              {user?.createdAt
                ? new Date(user.createdAt).toLocaleDateString("en-US", {
                    month: "long",
                    year: "numeric",
                  })
                : "—"}
            </dd>
          </div>
        </dl>
      </Card>
    </div>
  );
}
