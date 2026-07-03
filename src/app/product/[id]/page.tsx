import type { Metadata } from 'next';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { notFound } from 'next/navigation';
import ProductClient from './ProductClient';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://ecommerce-backend-tau-lemon.vercel.app/api';

async function getProduct(id: string) {
  try {
    const res = await fetch(`${API_URL}/products/${id}/`, {
      next: { revalidate: 0 },
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

async function getRelatedProducts(id: string) {
  try {
    const res = await fetch(`${API_URL}/products/`, {
      next: { revalidate: 0 },
    });
    if (!res.ok) return [];
    const data = await res.json();
    const all = Array.isArray(data) ? data : data?.results || data?.value || [];
    return all.filter((p: any) => String(p.id) !== String(id)).slice(0, 6);
  } catch {
    return [];
  }
}

// Dynamic SEO metadata per product
export async function generateMetadata(
  { params }: { params: Promise<{ id: string }> }
): Promise<Metadata> {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    return { title: 'Product Not Found | DosiShop' };
  }

  const title = `${product.name} | DosiShop`;
  const description = product.description
    ? product.description.slice(0, 160)
    : `Buy ${product.name} at the best price on DosiShop. Fast delivery across Bangladesh.`;
  const image = product.image_url || product.image;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: image ? [{ url: image, alt: product.name }] : [],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: image ? [image] : [],
    },
    alternates: {
      canonical: `https://ecommerce-frontend-swart-one-17.vercel.app/product/${id}`,
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  // Fetch product and related in parallel
  const [product, relatedProducts] = await Promise.all([
    getProduct(id),
    getRelatedProducts(id),
  ]);

  if (!product) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-white flex flex-col">
      <Header />
      <ProductClient product={product} relatedProducts={relatedProducts} />
      <Footer />
    </main>
  );
}
