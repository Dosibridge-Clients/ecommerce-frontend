export interface User {
  id: string | number;
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  phone_number?: string;
  is_staff?: boolean;
  is_email_verified?: boolean;
  addresses?: any[];
  created_at?: string;
  role?: string;
}

export interface Product {
  id: string | number;
  name: string;
  slug?: string;
  description: string;
  price: number | string;
  stock: number;
  image?: string;
  is_active?: boolean;
  category_name?: string;
  brand_name?: string;
  created_at?: string;
  updated_at?: string;
  rating?: number;
  reviews_count?: number;
}

export interface Category {
  id: string | number;
  name: string;
  slug?: string;
  description?: string;
  image_url?: string;
  image?: string;
  imageFile?: File | null;
}

export interface OrderItem {
  order_id?: string | number;
  subtotal?: number;
  order_status?: string;
  customer_name?: string;
  customer_email?: string;
  customer_phone?: string;
  id?: string | number;
  name?: string;
  product_name?: string;
  image_url?: string;
  image?: string;
  product_image?: string;
  quantity: number;
  price?: number;
  unit_price?: number;
  product_id?: string | number;
}

export interface Order {
  id: string | number;
  status: string;
  created_at: string;
  total_price: number | string;
  items?: OrderItem[];
  order_items?: OrderItem[];
  user?: User;
  user_email?: string;
  shipping_address?: any;
}

export interface Review {
  product_id?: string | number;
  product_image?: string;
  customer_name?: string;
  customer_email?: string;
  customer_phone?: string;
  id: string | number;
  product: string | number;
  product_name?: string;
  user?: string | number;
  user_name?: string;
  rating: number;
  comment: string;
  is_approved: boolean;
  created_at: string;
}

export interface Contact {
  id: string | number;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  reply_message?: string;
  status: 'New' | 'Read' | 'Replied' | 'Closed';
  created_at: string;
}

export interface CartItem {
  id?: number | string;
  product_id: number | string;
  name?: string;
  price: number;
  image?: string;
  quantity: number;
  variant_id?: number | string;
}
