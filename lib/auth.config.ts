import Google from "next-auth/providers/google";
import type { NextAuthConfig } from "next-auth";

/**
 * Edge-safe NextAuth configuration.
 *
 * The middleware needs to read session JWTs in the Edge runtime, where
 * `pg`, `prisma`, and `bcryptjs` cannot run. This file therefore contains
 * ONLY providers and callbacks that don't touch the database. The full
 * configuration (Prisma adapter + Credentials authorize) lives in
 * `lib/auth.ts`, which is imported by Node route handlers.
 */
export const authConfig = {
  session: { strategy: "jwt" },
  secret: process.env.AUTH_SECRET,
  trustHost: true,
  pages: { signIn: "/login" },

  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      allowDangerousEmailAccountLinking: true,
      // Force the Google account chooser on every sign-in so users can
      // actually switch accounts. Without this, Google does silent
      // re-auth (`prompt=none`) and returns the previously consented user
      // even after a sign-out, making the navbar look "stuck" on the
      // old account.
      authorization: {
        params: { prompt: "select_account" },
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user }) {
      // On initial sign-in `user` is populated. Explicitly stamp every
      // identity field so the token is a clean snapshot of the user that
      // just authenticated — no stale data from a previous session can
      // survive into the new JWT.
      if (user) {
        token.id = user.id;
        token.role = user.role ?? "USER";
        token.name = user.name ?? null;
        token.email = user.email ?? null;
        token.picture = user.image ?? null;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id ?? session.user.id;
        session.user.role = token.role ?? "USER";
        session.user.name = token.name ?? session.user.name;
        session.user.email = token.email ?? session.user.email;
        session.user.image = token.picture ?? session.user.image;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
