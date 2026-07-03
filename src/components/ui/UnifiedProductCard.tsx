import Link from 'next/link';
import { Star } from 'lucide-react';

export interface Product {
  id: number | string;
  name?: string;
  title?: string;
  price?: number | string;
  currentPrice?: number | string;
  originalPrice?: number | string;
  discountPercentage?: number;
  image_url?: string;
  image?: string;
  rating?: number;
  reviews?: number;
  slug?: string;
}

interface UnifiedProductCardProps {
  product: Product;
  className?: string;
}

export function UnifiedProductCard({ product, className = '' }: UnifiedProductCardProps) {
  const displayName = product.name || product.title;
  const displayPrice = Number(product.price || product.currentPrice || 0);
  const displayOriginalPrice = Number(product.originalPrice || 0);
  const displayImage = product.image_url || product.image || `https://picsum.photos/seed/${product.id}/300/300`;
  const productUrl = `/product/${product.slug || product.id}`;

  return (
    <Link 
      href={productUrl} 
      className={`bg-white rounded overflow-hidden hover:shadow-lg transition-all duration-300 group flex flex-col h-full border border-transparent hover:border-gray-100 ${className}`}
    >
      <div className="relative aspect-square w-full bg-gray-50 overflow-hidden">
        <img
          src={displayImage}
          alt={displayName}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        {(product.discountPercentage || 0) > 0 && (
          <div className="absolute top-2 right-2 bg-[#044bb6] text-white text-xs font-bold px-2 py-1 rounded shadow-sm z-10">
            -{product.discountPercentage}%
          </div>
        )}
      </div>
      
      <div className="p-3 flex flex-col flex-grow">
        <h3 className="text-sm font-medium text-gray-800 line-clamp-2 mb-2 group-hover:text-[#044bb6] transition-colors">
          {displayName}
        </h3>
        
        <div className="mt-auto">
          <div className="flex items-baseline gap-2 mb-1 flex-wrap">
            <span className="text-[#044bb6] text-lg font-bold">
              ৳{displayPrice.toLocaleString()}
            </span>
            {displayOriginalPrice > 0 && (
              <span className="text-gray-400 text-xs font-medium line-through">
                ৳{displayOriginalPrice.toLocaleString()}
              </span>
            )}
          </div>
          
          {product.rating !== undefined && (
            <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    size={12} 
                    className={i < Math.floor(product.rating!) ? "fill-[#ffd739] text-[#ffd739]" : "fill-gray-200 text-gray-200"} 
                  />
                ))}
              </div>
              {product.reviews !== undefined && (
                <span className="ml-1 font-medium">({product.reviews})</span>
              )}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
