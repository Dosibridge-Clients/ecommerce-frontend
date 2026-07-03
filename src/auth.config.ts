import type { NextAuthConfig } from 'next-auth';
import { NextResponse } from 'next/server';

export const authConfig = {
  providers: [], // This will be populated in auth.ts
  pages: {
    signIn: '/login',
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      console.log("AUTHORIZED MIDDLEWARE AUTH:", JSON.stringify(auth));
      const isLoggedIn = !!auth?.user;
      // @ts-expect-error injected by our callback
      const isStaff = !!auth?.user?.isStaff;
      const isDashboard = nextUrl.pathname.startsWith('/dashboard');
      const isLoginPage = nextUrl.pathname === '/login' || nextUrl.pathname === '/register' || nextUrl.pathname === '/admin-login';

      // If user is already logged in and visits login/register, redirect them away
      if (isLoggedIn && isLoginPage) {
        if (isStaff) {
          return NextResponse.redirect(new URL('/dashboard', nextUrl));
        }
        return NextResponse.redirect(new URL('/', nextUrl));
      }

      // Dashboard routes: only allow staff users
      if (isDashboard) {
        if (!isLoggedIn) {
          return false; // Redirect to login page
        }
        if (!isStaff) {
          // Logged in but not staff — redirect to profile, NOT to login
          return NextResponse.redirect(new URL('/', nextUrl));
        }
        return true; // Staff user — allow access
      }

      return true;
    },
    async jwt({ token, user, account }) {
      // Handle Google Login
      if (account?.provider === 'google' && account.id_token) {
        try {
          const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://ecommerce-backend-tau-lemon.vercel.app/api";
          const res = await fetch(`${API_URL}/users/google-login/`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id_token: account.id_token })
          });
          if (res.ok) {
            const data = await res.json();
            token.accessToken = data.access;
            token.refreshToken = data.refresh;
            token.isStaff = data.user.is_staff;
            token.first_name = data.user.first_name;
            token.last_name = data.user.last_name;
          } else {
            const errorData = await res.text();
            console.error("Backend Google Login Failed:", res.status, errorData);
          }
        } catch (e) {
          console.error("Failed to exchange Google token with backend", e);
        }
      }
      // Handle Credentials Login
      else if (user) {
        console.log("USER IN JWT:", user);
        token.accessToken = (user as any).accessToken;
        token.refreshToken = (user as any).refreshToken;
        token.isStaff = (user as any).isStaff;
        token.first_name = (user as any).first_name;
        token.last_name = (user as any).last_name;
      }
      return token;
    },
    async session({ session, token }) {
      (session as any).accessToken = token.accessToken;
      (session as any).error = token.error;
      if (session.user) {
        (session.user as any).isStaff = token.isStaff;
        (session.user as any).first_name = token.first_name;
        (session.user as any).last_name = token.last_name;
      }
      console.log("SESSION IN NEXTAUTH:", JSON.stringify(session, null, 2));
      return session;
    }
  },
} satisfies NextAuthConfig;
