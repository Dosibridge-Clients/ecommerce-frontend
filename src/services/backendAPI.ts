import api from './api';
import axios from 'axios';
import { 
  Product, 
  Order, 
  User, 
  Category, 
  Review, 
  Contact, 
  CartItem, 
  OrderItem 
} from '../types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://ecommerce-backend-tau-lemon.vercel.app/api';

/** 
 * Upload a File object to Cloudinary via the backend /api/upload/ endpoint.
 * Returns the secure Cloudinary URL.
 */
export async function uploadImageToCloudinary(file: File, accessToken?: string): Promise<string> {
  const formData = new FormData();
  formData.append('image', file);

  const headers: Record<string, string> = {};
  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }

  const res = await axios.post(`${API_URL}/upload/`, formData, { headers });
  return res.data.url as string;
}

export const backendAPI = {
  // PRODUCTS
  getProducts: async (params?: Record<string, string>): Promise<any> => {
    const res = await api.get('/products/', { params });
    return res.data;
  },
  getProductBySlug: async (slug: string): Promise<Product> => {
    const res = await api.get(`/products/${slug}/`);
    return res.data;
  },
  getProductById: async (id: string | number): Promise<Product> => {
    const res = await api.get(`/products/${id}/`);
    return res.data;
  },

  createProduct: async (data: any): Promise<Product> => {
    if (data.imageFile instanceof File) {
      const formData = new FormData();
      formData.append('image', data.imageFile);
      formData.append('name', data.name || '');
      formData.append('price', String(data.price || 0));
      formData.append('stock', String(data.stock || 0));
      formData.append('description', data.description || '');
      formData.append('is_active', String(data.is_active ?? true));
      formData.append('category_name', data.category_name || 'General');
      if (data.brand_name) formData.append('brand_name', data.brand_name);

      const res = await api.post('/products/', formData);
      return res.data;
    }
    const res = await api.post('/products/', data);
    return res.data;
  },

  updateProduct: async (id: string | number, data: any): Promise<Product> => {
    if (data.imageFile instanceof File) {
      const formData = new FormData();
      formData.append('image', data.imageFile);
      if (data.name !== undefined) formData.append('name', data.name);
      if (data.price !== undefined) formData.append('price', String(data.price));
      if (data.stock !== undefined) formData.append('stock', String(data.stock));
      if (data.description !== undefined) formData.append('description', data.description);
      if (data.is_active !== undefined) formData.append('is_active', String(data.is_active));
      if (data.category_name !== undefined) formData.append('category_name', data.category_name);
      if (data.brand_name !== undefined) formData.append('brand_name', data.brand_name);

      const res = await api.patch(`/products/${id}/`, formData);
      return res.data;
    }
    const res = await api.patch(`/products/${id}/`, data);
    return res.data;
  },

  deleteProduct: async (id: string | number): Promise<boolean> => {
    await api.delete(`/products/${id}/`);
    return true;
  },
  bulkDeleteProducts: async (ids: (string | number)[]): Promise<boolean> => {
    await Promise.all(ids.map(id => api.delete(`/products/${id}/`)));
    return true;
  },

  // ORDERS
  getOrders: async (params?: Record<string, any>): Promise<any> => {
    const res = await api.get('/orders/all/', { params });
    return res.data;
  },
  getOrderById: async (id: string | number): Promise<Order> => {
    const res = await api.get(`/orders/${id}/`);
    return res.data;
  },
  getMyOrders: async (): Promise<Order[]> => {
    const res = await api.get('/orders/myorders/');
    return res.data;
  },
  getDashboardStats: async (): Promise<any> => {
    const res = await api.get('/orders/stats/');
    return res.data;
  },
  createMockOrdersForUser: async (_email: string): Promise<Order[]> => {
    return [];
  },
  createOrder: async (data: any): Promise<Order> => {
    const res = await api.post('/orders/add/', data);
    return res.data;
  },
  updateOrderStatus: async (id: string | number, status: string): Promise<Order> => {
    const res = await api.put(`/orders/${id}/status/`, { status });
    return res.data;
  },
  deleteOrder: async (id: string | number): Promise<boolean> => {
    await api.delete(`/orders/${id}/delete/`);
    return true;
  },
  addOrderItem: async (orderId: string | number, productId: string | number, quantity: number): Promise<OrderItem> => {
    const res = await api.post(`/orders/${orderId}/items/add/`, { product_id: productId, quantity });
    return res.data;
  },
  updateOrderItemQuantity: async (orderId: string | number, itemId: string | number, delta: number): Promise<OrderItem> => {
    const res = await api.put(`/orders/${orderId}/items/${itemId}/quantity/`, { delta });
    return res.data;
  },
  deleteOrderItem: async (orderId: string | number, itemId: string | number): Promise<any> => {
    const res = await api.delete(`/orders/${orderId}/items/${itemId}/delete/`);
    return res.data;
  },

  // ORDER ITEMS (global admin management)
  getAllOrderItems: async (): Promise<OrderItem[]> => {
    const res = await api.get('/orders/items/all/');
    return res.data;
  },
  getOrderItemById: async (itemId: string | number): Promise<OrderItem> => {
    const res = await api.get(`/orders/items/${itemId}/`);
    return res.data;
  },
  updateOrderItemAdmin: async (itemId: string | number, data: any): Promise<OrderItem> => {
    const res = await api.patch(`/orders/items/${itemId}/`, data);
    return res.data;
  },
  deleteOrderItemAdmin: async (itemId: string | number): Promise<boolean> => {
    await api.delete(`/orders/items/${itemId}/`);
    return true;
  },

  // CART
  getCart: async (): Promise<{items: CartItem[], total_price: number}> => {
    const res = await api.get('/orders/cart/');
    return res.data;
  },
  addToCart: async (productId: number | string, quantity = 1, variantId?: number): Promise<any> => {
    const res = await api.post('/orders/cart/add/', { product_id: productId, quantity, variant_id: variantId });
    return res.data;
  },
  updateCartItem: async (itemId: number | string, quantity: number): Promise<any> => {
    const res = await api.put(`/orders/cart/item/${itemId}/`, { quantity });
    return res.data;
  },
  removeFromCart: async (itemId: number | string): Promise<any> => {
    const res = await api.delete(`/orders/cart/item/${itemId}/remove/`);
    return res.data;
  },
  clearCart: async (): Promise<any> => {
    const res = await api.delete('/orders/cart/clear/');
    return res.data;
  },

  // WISHLIST
  getWishlist: async (): Promise<any> => {
    const res = await api.get('/orders/wishlist/');
    return res.data;
  },
  toggleWishlist: async (productId: number | string): Promise<any> => {
    const res = await api.post('/orders/wishlist/toggle/', { product_id: productId });
    return res.data;
  },

  // CUSTOMERS (Users)
  getCustomers: async (params?: Record<string, any>): Promise<any> => {
    const res = await api.get('/users/all/', { params });
    return res.data;
  },
  createCustomer: async (data: any): Promise<User> => {
    const res = await api.post('/users/all/', data);
    return res.data;
  },
  updateCustomer: async (id: string | number, data: any): Promise<User> => {
    const res = await api.patch(`/users/all/${id}/`, data);
    return res.data;
  },
  deleteCustomer: async (id: string | number): Promise<boolean> => {
    await api.delete(`/users/all/${id}/`);
    return true;
  },

  // PROFILE
  getProfile: async (): Promise<User> => {
    const res = await api.get('/users/profile/');
    return res.data;
  },
  updateProfile: async (data: any): Promise<User> => {
    const res = await api.patch('/users/profile/', data);
    return res.data;
  },
  changePassword: async (data: any): Promise<any> => {
    const res = await api.put('/users/change-password/', data);
    return res.data;
  },

  // CATEGORIES
  getCategories: async (params?: Record<string, any>): Promise<any> => {
    const res = await api.get('/products/categories/', { params });
    return res.data;
  },
  createCategory: async (data: any): Promise<Category> => {
    if (data.imageFile instanceof File) {
      const formData = new FormData();
      formData.append('image', data.imageFile);
      if (data.name) formData.append('name', data.name);
      if (data.description) formData.append('description', data.description);

      const res = await api.post('/products/categories/', formData);
      return res.data;
    }
    const res = await api.post('/products/categories/', data);
    return res.data;
  },
  updateCategory: async (id: string | number, data: any): Promise<Category> => {
    if (data.imageFile instanceof File) {
      const formData = new FormData();
      formData.append('image', data.imageFile);
      if (data.name !== undefined) formData.append('name', data.name);
      if (data.description !== undefined) formData.append('description', data.description);

      const res = await api.patch(`/products/categories/${id}/`, formData);
      return res.data;
    }
    const res = await api.patch(`/products/categories/${id}/`, data);
    return res.data;
  },
  deleteCategory: async (id: string | number): Promise<boolean> => {
    await api.delete(`/products/categories/${id}/`);
    return true;
  },

  // REVIEWS
  getReviews: async (params?: Record<string, any>): Promise<any> => {
    const res = await api.get('/products/reviews/', { params });
    return res.data;
  },
  deleteReview: async (id: string | number): Promise<boolean> => {
    await api.delete(`/products/reviews/${id}/`);
    return true;
  },
  updateReviewStatus: async (id: string | number, isApproved: boolean): Promise<Review> => {
    const res = await api.patch(`/products/reviews/${id}/`, { is_approved: isApproved });
    return res.data;
  },
  createReview: async (data: any): Promise<Review> => {
    const res = await api.post(`/products/${data.product_id}/reviews/`, {
      rating: data.rating,
      comment: data.comment
    });
    return res.data;
  },

  // CONTACTS
  getContacts: async (params?: Record<string, any>): Promise<any> => {
    const res = await api.get('/users/contacts/', { params });
    return res.data;
  },
  createContact: async (data: any): Promise<Contact> => {
    const res = await api.post('/users/contacts/', data);
    return res.data;
  },
  deleteContact: async (id: string | number): Promise<boolean> => {
    await api.delete(`/users/contacts/${id}/`);
    return true;
  },
  updateContactStatus: async (id: string | number, status: string): Promise<Contact> => {
    const res = await api.patch(`/users/contacts/${id}/`, { status });
    return res.data;
  },
  replyToContact: async (id: string | number, replyMessage: string): Promise<Contact> => {
    const res = await api.patch(`/users/contacts/${id}/`, { reply_message: replyMessage, status: 'Replied' });
    return res.data;
  },

  // SETTINGS
  getFooterSettings: async (): Promise<any> => {
    const res = await api.get('/products/footer/');
    return res.data;
  }
};
