import NextAuth from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import GoogleProvider from "next-auth/providers/google"
import { authConfig } from "./auth.config"

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    }),
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        try {
          const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://ecommerce-backend-tau-lemon.vercel.app/api";
          // 1. Get tokens
          const tokenRes = await fetch(`${API_URL}/token/`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: credentials.email, password: credentials.password }),
          });

          if (!tokenRes.ok) return null;
          const tokens = await tokenRes.json();

          // 2. Get user profile
          const userRes = await fetch(`${API_URL}/users/profile/`, {
            method: "GET",
            headers: { "Authorization": `Bearer ${tokens.access}` },
          });

          if (!userRes.ok) return null;
          const user = await userRes.json();
          console.log("PROFILE FETCHED:", user);

          return {
            id: String(user.id),
            email: user.email,
            name: `${user.first_name} ${user.last_name}`,
            first_name: user.first_name,
            last_name: user.last_name,
            accessToken: tokens.access,
            refreshToken: tokens.refresh,
            isStaff: user.is_staff,
          };
        } catch (e) {
          return null;
        }
      }
    })
  ],
  callbacks: {
    ...authConfig.callbacks,
  },
  session: { strategy: "jwt" }
})
