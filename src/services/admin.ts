import { auth } from '@/auth';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://ecommerce-backend-tau-lemon.vercel.app/api';

async function getAuthHeaders() {
  const session = await auth();
  const token = (session as any)?.accessToken;
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function getDashboardStats() {
  try {
    const res = await fetch(`${API_URL}/orders/stats/`, {
      headers: await getAuthHeaders(),
      cache: 'no-store'
    });
    if (!res.ok) throw new Error('Failed to fetch stats');
    return await res.json();
  } catch (error) {
    console.error(error);
    return null;
  }
}

export async function getAdminUsers() {
  try {
    const res = await fetch(`${API_URL}/users/all/`, {
      headers: await getAuthHeaders(),
      cache: 'no-store'
    });
    if (!res.ok) throw new Error('Failed to fetch users');
    return await res.json();
  } catch (error) {
    console.error(error);
    return [];
  }
}

export async function getAdminOrders() {
  try {
    const res = await fetch(`${API_URL}/orders/all/`, {
      headers: await getAuthHeaders(),
      cache: 'no-store'
    });
    if (!res.ok) {
      const errText = await res.text();
      console.error(`getAdminOrders failed: ${res.status} - ${errText}`);
      throw new Error('Failed to fetch orders');
    }
    return await res.json();
  } catch (error) {
    console.error("Caught error in getAdminOrders:", error);
    return [];
  }
}

export async function getProducts() {
  try {
    let res = await fetch(`${API_URL}/products/`, {
      headers: await getAuthHeaders(),
      cache: 'no-store'
    });
    
    // If token is expired (401), try fetching without token so products at least show
    if (res.status === 401) {
      res = await fetch(`${API_URL}/products/`, {
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store'
      });
    }
    
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Failed to fetch products: ${res.status} - ${errText}`);
    }
    return await res.json();
  } catch (error) {
    console.error("getProducts error:", error);
    return [];
  }
}

export async function getCategories() {
  try {
    const res = await fetch(`${API_URL}/products/categories/`, {
      headers: await getAuthHeaders(),
      cache: 'no-store'
    });
    if (!res.ok) throw new Error('Failed to fetch categories');
    return await res.json();
  } catch (error) {
    console.error(error);
    return [];
  }
}

export async function getReviews() {
  try {
    const res = await fetch(`${API_URL}/products/reviews/`, {
      headers: await getAuthHeaders(),
      cache: 'no-store'
    });
    if (!res.ok) throw new Error('Failed to fetch reviews');
    return await res.json();
  } catch (error) {
    console.error(error);
    return [];
  }
}

export async function getContacts() {
  try {
    const res = await fetch(`${API_URL}/contacts/`, {
      headers: await getAuthHeaders(),
      cache: 'no-store'
    });
    if (!res.ok) throw new Error('Failed to fetch contacts');
    return await res.json();
  } catch (error) {
    console.error(error);
    return [];
  }
}

export async function getFooterSettings() {
  try {
    const res = await fetch(`${API_URL}/products/footer/`, {
      cache: 'no-store'
    });
    if (!res.ok) throw new Error('Failed to fetch footer settings');
    return await res.json();
  } catch (error) {
    console.error(error);
    return null;
  }
}

export async function updateFooterSettings(formData: FormData, token?: string) {
  try {
    const res = await fetch(`${API_URL}/products/footer/`, {
      method: 'PUT',
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: formData,
    });
    
    if (!res.ok) {
      const errText = await res.text();
      console.error(`updateFooterSettings failed: ${res.status} - ${errText}`);
      return { error: `Failed to update: ${res.status} ${errText}` };
    }
    return await res.json();
  } catch (error) {
    console.error('updateFooterSettings exception:', error);
    return { error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

export async function getHeroSlides() {
  try {
    const res = await fetch(`${API_URL}/products/hero-slides/`, {
      cache: 'no-store'
    });
    if (!res.ok) throw new Error('Failed to fetch hero slides');
    return await res.json();
  } catch (error) {
    console.error(error);
    return [];
  }
}
