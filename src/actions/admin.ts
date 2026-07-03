'use server'

import { auth } from '@/auth';
import { revalidatePath } from 'next/cache';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://ecommerce-backend-tau-lemon.vercel.app/api';

async function getAuthHeaders() {
  const session = await auth();
  const token = (session as any)?.accessToken;
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function deleteProduct(slug: string) {
  try {
    const res = await fetch(`${API_URL}/products/${slug}/`, {
      method: 'DELETE',
      headers: await getAuthHeaders(),
    });
    if (!res.ok) throw new Error('Failed to delete product');
    revalidatePath('/dashboard/products');
    return { success: true };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to delete product' };
  }
}

export async function deleteOrder(id: string) {
  try {
    const res = await fetch(`${API_URL}/orders/${id}/delete/`, {
      method: 'DELETE',
      headers: await getAuthHeaders(),
    });
    if (!res.ok) throw new Error('Failed to delete order');
    revalidatePath('/dashboard/orders');
    return { success: true };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to delete order' };
  }
}

export async function updateOrderStatus(id: string, status: string) {
  try {
    const res = await fetch(`${API_URL}/orders/${id}/status/`, {
      method: 'PUT',
      headers: await getAuthHeaders(),
      body: JSON.stringify({ status })
    });
    if (!res.ok) throw new Error('Failed to update order status');
    revalidatePath('/dashboard/orders');
    return { success: true };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to update order status' };
  }
}

export async function deleteCustomer(id: string) {
  try {
    const res = await fetch(`${API_URL}/users/all/${id}/`, {
      method: 'DELETE',
      headers: await getAuthHeaders(),
    });
    if (!res.ok) throw new Error('Failed to delete customer');
    revalidatePath('/dashboard/customers');
    return { success: true };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to delete customer' };
  }
}
