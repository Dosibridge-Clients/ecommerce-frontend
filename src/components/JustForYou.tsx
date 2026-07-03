"use client";

import Link from 'next/link';
import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { UnifiedProductCard } from '@/components/ui/UnifiedProductCard';

interface Product {
  id: number;
  name?: string;
  title?: string;
  price?: number | string;
  image_url?: string;
  image?: string;
  originalPrice?: number;
  discountPercentage?: number;
}

interface JustForYouProps {
  products: Product[];
  hasMoreInitial?: boolean;
}

export default function JustForYou({ products: initialProducts, hasMoreInitial = false }: JustForYouProps) {
  const [products, setProducts] = useState(initialProducts);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(hasMoreInitial || initialProducts.length >= 10);
  const [isLoading, setIsLoading] = useState(false);

  const handleLoadMore = async () => {
    setIsLoading(true);
    try {
      const nextPage = page + 1;
      const url = `${process.env.NEXT_PUBLIC_API_URL || 'https://ecommerce-backend-tau-lemon.vercel.app/api'}/products/?page=${nextPage}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        const newProducts = Array.isArray(data) ? data : (data.results || []);

        // Prevent duplicates
        setProducts(prev => {
          const existingIds = new Set(prev.map(p => p.id));
          const uniqueNewProducts = newProducts.filter((p: Product) => !existingIds.has(p.id));
          return [...prev, ...uniqueNewProducts];
        });

        setPage(nextPage);

        if (!data.next || newProducts.length === 0) {
          setHasMore(false);
        }
      } else if (res.status === 404) {
        setHasMore(false);
      }
    } catch (err) {
      console.error("Failed to load more products", err);
    } finally {
      setIsLoading(false);
    }
  };

  if (!products || products.length === 0) return null;

  return (
    <div className="w-full bg-[#f5f5f5] pt-6 pb-12">
      <div className="container mx-auto px-4 max-w-[1400px]">
        <h2 className="text-2xl font-semibold text-gray-700 mb-4">Just For You</h2>

        {/* Updated from grid-cols-6 to grid-cols-5 so 10 items fit perfectly on two rows */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 mb-8">
          {products.map((product) => (
            <UnifiedProductCard key={product.id} product={product as any} />
          ))}
        </div>

        {hasMore && (
          <div className="flex justify-center mt-8">
            <button
              onClick={handleLoadMore}
              disabled={isLoading}
              className="flex items-center justify-center gap-2 text-primary border border-primary w-full sm:w-auto sm:px-32 px-4 py-2 rounded font-medium hover:bg-primary/5 transition-colors bg-white shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Loading...
                </>
              ) : (
                "Show More"
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
