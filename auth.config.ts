// auth.config.ts
// Configuration "edge-safe" : aucune dependance Node (bcrypt, Prisma) ici.
// Elle est partagee entre le middleware (Edge Runtime) et auth.ts (Node).
import type { NextAuthConfig } from "next-auth";

/** Pages accessibles sans etre connecte. */
const PUBLIC_ROUTES = ["/login", "/register"];

export const authConfig = {
  // Vercel place l'app derriere un proxy : necessaire pour que NextAuth
  // reconstruise correctement l'URL de callback.
  trustHost: true,
  pages: { signIn: "/login" },
  session: { strategy: "jwt" },
  providers: [], // Les providers sont ajoutes dans auth.ts (runtime Node)
  callbacks: {
    // Appele par le middleware : protege toutes les pages sauf PUBLIC_ROUTES.
    authorized({ request, auth }) {
      const { pathname } = request.nextUrl;
      if (PUBLIC_ROUTES.some((route) => pathname.startsWith(route))) return true;
      return Boolean(auth?.user);
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id as string;
        token.role = (user as { role: "USER" | "ADMIN" }).role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as "USER" | "ADMIN";
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
