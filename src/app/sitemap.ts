import { MetadataRoute } from 'next';

const SITE_URL = 'https://ecommerce-frontend-swart-one-17.vercel.app';
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://ecommerce-backend-tau-lemon.vercel.app/api';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Base routes
  const routes = [
    '',
    '/products',
    '/cart',
    '/contact',
    '/track-order',
  ].map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: new Date().toISOString(),
    changeFrequency: 'daily' as const,
    priority: route === '' ? 1 : 0.8,
  }));

  try {
    // Fetch all active products for dynamic routes
    const res = await fetch(`${API_URL}/products/`);
    const data = await res.json();
    const productList = Array.isArray(data) ? data : data?.results || data?.value || [];

    const productRoutes = productList.map((product: any) => ({
      url: `${SITE_URL}/product/${product.id}`,
      lastModified: new Date(product.updated_at || product.created_at || Date.now()).toISOString(),
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    }));

    return [...routes, ...productRoutes];
  } catch (error) {
    // Fallback to basic routes if API fails
    return routes;
  }
}
