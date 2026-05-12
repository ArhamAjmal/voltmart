/**
 * Wipes auth-related tables (Account / Session / non-admin User rows) so the
 * next OAuth sign-in creates a fresh, correctly-linked user. Keeps products,
 * categories, brands, and the seeded admin user.
 *
 *   npx tsx prisma/reset-auth.ts
 */

import "dotenv/config";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("⚠  Resetting auth tables…");

  // Before-counts
  const [userCount, accountCount, sessionCount] = await Promise.all([
    prisma.user.count(),
    prisma.account.count(),
    prisma.session.count(),
  ]);
  console.log(
    `  before: ${userCount} user(s), ${accountCount} account(s), ${sessionCount} session(s)`
  );

  // Wipe sessions and accounts unconditionally; they'll regenerate on next sign-in.
  await prisma.session.deleteMany({});
  await prisma.account.deleteMany({});

  // Delete every non-admin user. Cascades to Wishlist / CartItem / Address.
  // Orders are preserved because they have audit value, but their user link
  // becomes orphaned (since onDelete is default = SetNull would be needed —
  // we instead exclude users who have orders to keep referential integrity).
  const deletableUsers = await prisma.user.findMany({
    where: {
      role: "USER",
      orders: { none: {} },
    },
    select: { id: true, email: true },
  });

  for (const u of deletableUsers) {
    await prisma.user.delete({ where: { id: u.id } });
    console.log(`  • deleted user ${u.email}`);
  }

  const remainingUsers = await prisma.user.findMany({
    select: { email: true, role: true },
  });
  console.log(`  after: ${remainingUsers.length} user(s) remain`);
  remainingUsers.forEach((u) => console.log(`    - ${u.email} (${u.role})`));
  console.log("✓ Done. Sign in fresh with Google.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
