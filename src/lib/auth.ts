import bcrypt from "bcryptjs";
import { getServerSession, type NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { z } from "zod";

import { connectToDatabase } from "@/lib/db";
import { getRolePermissions } from "@/lib/permissions";
import User from "@/models/User";
import { Permission } from "@/types/auth";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);

        if (!parsed.success) {
          return null;
        }

        await connectToDatabase();

        const user = await User.findOne({
          email: parsed.data.email.toLowerCase(),
        })
          .select("+password name email role permissions")
          .lean();

        if (!user || !user.password) {
          return null;
        }

        const passwordMatches = await bcrypt.compare(
          parsed.data.password,
          user.password,
        );

        if (!passwordMatches) {
          return null;
        }

        const role = typeof user.role === "string" ? user.role : "tenant";

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role,
          permissions: (user.permissions as Permission[]) ?? getRolePermissions(role),
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = typeof user.role === "string" ? user.role : "tenant";
        token.permissions =
          (user.permissions as Permission[] | undefined) ??
          getRolePermissions(typeof user.role === "string" ? user.role : "tenant");
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = typeof token.id === "string" ? token.id : "";
        session.user.role = typeof token.role === "string" ? token.role : "tenant";
        session.user.permissions =
          (token.permissions as Permission[] | undefined) ??
          getRolePermissions("tenant");
      }

      return session;
    },
  },
};

export function auth() {
  return getServerSession(authOptions);
}
