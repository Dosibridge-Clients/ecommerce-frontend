"use client";

import Link from 'next/link';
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

interface FlashSaleProps {
  products: Product[];
}

export default function FlashSale({ products }: FlashSaleProps) {
  if (!products || products.length === 0) return null;

  const saleProducts = products.slice(0, 6);

  return (
    <div className="w-full bg-[#f5f5f5] pt-6 pb-2">
      <div className="container mx-auto px-4 max-w-[1400px]">


        <h2 className="text-2xl font-semibold text-gray-700 mb-2">Daily Deals</h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 mb-4 mt-4">
          {saleProducts.map((product) => (
            <UnifiedProductCard key={product.id} product={product as any} />
          ))}
        </div>

      </div>
    </div>
  );
}
