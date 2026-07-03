import type { Metadata } from 'next';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ProductsClient from './ProductsClient';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: 'All Products — Shop Electronics, Fashion, Beauty & More',
  description:
    'Browse our full collection of products including Electronics, Fashion, Beauty, Books, Toys and Home goods. Fast delivery across Bangladesh.',
  openGraph: {
    title: 'All Products | DosiShop',
    description: 'Shop the best products at DosiShop. Electronics, Fashion, Beauty and more.',
    type: 'website',
  },
  alternates: {
    canonical: 'https://ecommerce-frontend-swart-one-17.vercel.app/products',
  },
};

export default function ProductsPage() {
  return (
    <main className="min-h-screen bg-[#f5f5f5] flex flex-col">
      <Header />
      <div className="flex-grow container mx-auto px-4 max-w-[1400px] py-8">
        <Suspense fallback={<div className="text-center py-20">Loading products...</div>}>
          <ProductsClient />
        </Suspense>
      </div>
      <Footer />
    </main>
  );
}
