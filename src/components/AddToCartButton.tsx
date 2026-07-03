"use client";

import { useDosiCartStore } from '@/store/useDosiCartStore';
import { ShoppingCart } from 'lucide-react';
import { useState } from 'react';
// Type definition for product
export type Product = any;

export default function AddToCartButton({ product }: { product: Product }) {
  const addItem = useDosiCartStore((state) => state.addItem);
  const [added, setAdded] = useState(false);

  const handleAddToCart = () => {
    addItem({
      id: product.id,
      title: product.name || product.title,
      price: Number(product.price || product.currentPrice || 0),
      image: product.image_url || product.image || `https://picsum.photos/seed/${product.id}/300/300`,
    }, 1);
    
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <button 
      onClick={handleAddToCart}
      className="flex items-center justify-center gap-2 w-full md:w-auto bg-primary hover:bg-blue-700 text-white px-8 py-3 rounded text-lg font-semibold transition-colors"
    >
      <ShoppingCart size={20} />
      {added ? 'Added to Cart!' : 'Add to Cart'}
    </button>
  );
}
