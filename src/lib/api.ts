import axios from 'axios';
import { getSession } from 'next-auth/react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://ecommerce-backend-tau-lemon.vercel.app/api';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT token to authenticated requests
api.interceptors.request.use(async (config) => {
  try {
    const session = await getSession();
    if (session?.accessToken) {
      config.headers.Authorization = `Bearer ${session.accessToken}`;
    }
  } catch {
    // no session available (e.g. SSR)
  }
  return config;
});

// ─── PRODUCTS ────────────────────────────────────────────────────────────────

export const fetchProducts = async (params?: Record<string, string>) => {
  try {
    const response = await api.get('/products/', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching products:', error);
    return { results: [], count: 0 };
  }
};

export const fetchProduct = async (slug: string) => {
  try {
    const response = await api.get(`/products/${slug}/`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching product ${slug}:`, error);
    return null;
  }
};

export const fetchCategories = async () => {
  try {
    const response = await api.get('/products/categories/');
    return response.data;
  } catch (error) {
    console.error('Error fetching categories:', error);
    return [];
  }
};

// ─── CART ────────────────────────────────────────────────────────────────────

export const getServerCart = async () => {
  try {
    const response = await api.get('/orders/cart/');
    return response.data;
  } catch {
    return null;
  }
};

export const addToServerCart = async (productId: number, quantity: number, variantId?: number) => {
  const response = await api.post('/orders/cart/add/', {
    product_id: productId,
    quantity,
    variant_id: variantId ?? null,
  });
  return response.data;
};

export const updateServerCartItem = async (itemId: number, quantity: number) => {
  const response = await api.put(`/orders/cart/item/${itemId}/`, { quantity });
  return response.data;
};

export const removeFromServerCart = async (itemId: number) => {
  const response = await api.delete(`/orders/cart/item/${itemId}/remove/`);
  return response.data;
};

export const clearServerCart = async () => {
  const response = await api.delete('/orders/cart/clear/');
  return response.data;
};

// ─── COUPONS ─────────────────────────────────────────────────────────────────

export const validateCoupon = async (code: string, orderTotal: number) => {
  const response = await api.post('/orders/coupons/validate/', {
    code,
    order_total: orderTotal,
  });
  return response.data;
};

// ─── ORDERS ──────────────────────────────────────────────────────────────────

export const createOrder = async (orderData: {
  orderItems: any[];
  shippingAddress: any;
  paymentMethod: string;
  taxPrice: number;
  shippingPrice: number;
  totalPrice: number;
  couponCode?: string;
}) => {
  const response = await api.post('/orders/add/', orderData);
  return response.data;
};

export const getMyOrders = async () => {
  const response = await api.get('/orders/myorders/');
  return response.data;
};

export const getOrderById = async (id: string) => {
  const response = await api.get(`/orders/${id}/`);
  return response.data;
};

// ─── WISHLIST ────────────────────────────────────────────────────────────────

export const getWishlist = async () => {
  const response = await api.get('/orders/wishlist/');
  return response.data;
};

export const toggleWishlist = async (productId: number) => {
  const response = await api.post('/orders/wishlist/toggle/', { product_id: productId });
  return response.data;
};

// ─── USER PROFILE ────────────────────────────────────────────────────────────

export const getProfile = async () => {
  const response = await api.get('/users/profile/');
  return response.data;
};

export const updateProfile = async (data: { first_name?: string; last_name?: string; phone_number?: string }) => {
  const response = await api.patch('/users/profile/', data);
  return response.data;
};

export const getAddresses = async () => {
  const response = await api.get('/users/addresses/');
  return response.data;
};

export const createAddress = async (data: any) => {
  const response = await api.post('/users/addresses/', data);
  return response.data;
};

export const deleteAddress = async (id: number) => {
  const response = await api.delete(`/users/addresses/${id}/`);
  return response.data;
};

// ─── REVIEWS ─────────────────────────────────────────────────────────────────

export const addReview = async (productSlug: string, data: { rating: number; comment: string }) => {
  const response = await api.post(`/products/${productSlug}/reviews/`, data);
  return response.data;
};
