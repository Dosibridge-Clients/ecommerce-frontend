'use client';

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useDosiCartStore } from "@/store/useDosiCartStore";
import { Plus, Minus, Check } from "lucide-react";

interface Variant {
  id: string;
  name: string;
  value: string;
  type: 'color' | 'size';
}

interface AddToCartButtonProps {
  product: {
    id: number;
    name: string;
    price: number;
    image: string;
  };
  selectedColor?: Variant | null;
  selectedSize?: Variant | null;
}

export function AddToCartButton({ product, selectedColor, selectedSize }: AddToCartButtonProps) {
  const addItem = useDosiCartStore((state) => state.addItem);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    // Build a unique cart item ID that includes variant selections
    const variantSuffix = [
      selectedColor ? `c${selectedColor.id}` : '',
      selectedSize ? `s${selectedSize.id}` : '',
    ].filter(Boolean).join('-');

    addItem({
      id: variantSuffix ? `${product.id}-${variantSuffix}` : String(product.id),
      title: product.name,
      price: Number(product.price || 0),
      image: product.image,
    }, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="flex flex-col sm:flex-row gap-4 w-full">
      {/* Quantity Selector */}
      <div className="flex items-center border border-border/40 bg-transparent h-14 w-full sm:w-32 shrink-0">
        <button
          type="button"
          className="flex-1 h-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          onClick={() => setQuantity(Math.max(1, quantity - 1))}
        >
          <Minus className="w-4 h-4" />
        </button>
        <div className="w-10 text-center font-medium text-foreground">{quantity}</div>
        <button
          type="button"
          className="flex-1 h-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          onClick={() => setQuantity(quantity + 1)}
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Add to Bag Button */}
      <Button
        onClick={handleAdd}
        className={`flex-1 h-14 rounded-none transition-all duration-300 ${
          added
            ? 'bg-emerald-700 hover:bg-emerald-800'
            : 'bg-foreground hover:bg-foreground/90'
        } text-background text-sm font-medium uppercase tracking-widest`}
      >
        {added ? (
          <>
            <Check className="w-4 h-4 mr-2" />
            Added to Bag
          </>
        ) : (
          'Add to Bag'
        )}
      </Button>
    </div>
  );
}
