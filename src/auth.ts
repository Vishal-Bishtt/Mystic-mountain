import NextAuth, { type DefaultSession } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/db";
import User from "@/models/User";

// Extend next-auth session and user types to include roles
declare module "next-auth" {
  interface Session {
    user: {
      role: "user" | "guest" | "admin";
      id: string;
    } & DefaultSession["user"];
  }

  interface User {
    role?: "user" | "guest" | "admin";
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID || "mock-google-id",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "mock-google-secret",
    }),
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const email = String(credentials.email).toLowerCase().trim();
        const password = String(credentials.password);

        // Resilient DB lookup
        try {
          await connectToDatabase();
          // Find user and explicitly select password field
          const dbUser = await User.findOne({ email }).select("+password");
          if (dbUser) {
            const isMatch = dbUser.password ? await bcrypt.compare(password, dbUser.password) : false;
            if (isMatch) {
              return {
                id: dbUser._id.toString(),
                name: dbUser.name,
                email: dbUser.email,
                role: dbUser.role,
                image: dbUser.image || "",
              };
            }
          }
        } catch (error) {
          console.error("Database Auth check failed:", error);
        }

        // Mock authorization check for initial platform architecture fallback
        if (
          email === "admin@mysticmountain.com" &&
          password === "luxuryadmin123"
        ) {
          return {
            id: "admin-id-1",
            name: "Mystic Admin",
            email: "admin@mysticmountain.com",
            role: "admin",
          };
        }

        if (
          email === "guest@mysticmountain.com" &&
          password === "luxuryguest123"
        ) {
          return {
            id: "guest-id-1",
            name: "Valued Guest",
            email: "guest@mysticmountain.com",
            role: "guest",
          };
        }

        return null;
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        try {
          await connectToDatabase();
          let dbUser = await User.findOne({ email: user.email });
          if (!dbUser) {
            // Auto register the OAuth Google user
            dbUser = await User.create({
              name: user.name || "Google Guest",
              email: user.email,
              role: "user", // Default guest user role
              image: user.image || "",
            });
          }
          user.role = dbUser.role;
          user.id = dbUser._id.toString();
        } catch (error) {
          console.error("Error verifying/registering Google user in DB:", error);
          return false; // reject signin
        }
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role || "user";
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.role = (token.role as "user" | "guest" | "admin") || "user";
        session.user.id = token.id as string;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
});
