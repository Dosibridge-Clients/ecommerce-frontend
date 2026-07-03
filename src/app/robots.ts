import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/checkout/', '/dashboard/', '/profile/', '/api/'],
    },
    sitemap: 'https://ecommerce-frontend-swart-one-17.vercel.app/sitemap.xml',
  };
}
