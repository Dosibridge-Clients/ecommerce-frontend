import axios from 'axios';
import { getSession } from 'next-auth/react';

// Backend URL
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://ecommerce-backend-tau-lemon.vercel.app/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to add auth token safely
api.interceptors.request.use(
  async (config) => {
    try {
      if (typeof window !== 'undefined') {
        const session = await getSession();
        if (session && (session as any).accessToken) {
          config.headers.Authorization = `Bearer ${(session as any).accessToken}`;
        }
      }
    } catch {
      // Session not available — continue without auth token (public endpoints still work)
    }

    // Allow browser to set the correct multipart/form-data boundary
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor to handle 401 — only sign out if user was actually logged in
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      try {
        const session = await getSession();
        if (session?.user) {
          const { signOut } = await import('next-auth/react');
          await signOut({ callbackUrl: '/' });
        }
      } catch {
        // ignore
      }
    }
    return Promise.reject(error);
  }
);

export default api;
