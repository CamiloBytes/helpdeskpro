import NextAuth from "next-auth"
import { PrismaAdapter } from "@auth/prisma-adapter"
import { db } from "@/lib/db"
import authConfig from "@/auth.config"


// NextAuth configuration
export const {
  handlers: { GET, POST },
  auth,
  signIn,
  signOut,
} = NextAuth({
  adapter: PrismaAdapter(db) as any,

  session: { strategy: "jwt" },
  ...authConfig,
  callbacks: {
    // Extend session with user ID and Role
    async session({ token, session }) {
      if (token.sub && session.user) {
        session.user.id = token.sub;
      }

      if (token.role && session.user) {
        session.user.role = token.role as "CLIENT" | "AGENT";
      }

      return session;
    },
    // Add role to JWT token
    async jwt({ token }) {
      if (!token.sub) return token;

      // Assuming getUserById is defined elsewhere and fetches user details
      // const existingUser = await getUserById(token.sub);

      // if (!existingUser) return token;

      // token.role = existingUser.role;

      return token;
    },
  },
});