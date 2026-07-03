"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";

interface Variant {
  id: string;
  name: string;
  value: string;
  type: "color" | "size";
}

interface ProductOptionsProps {
  colors: Variant[];
  sizes: Variant[];
  onVariantChange: (variant: { color: Variant | null; size: Variant | null }) => void;
}

export function ProductOptions({ colors, sizes, onVariantChange }: ProductOptionsProps) {
  const [selectedColor, setSelectedColor] = useState<Variant | null>(colors[0] || null);
  const [selectedSize, setSelectedSize] = useState<Variant | null>(sizes[0] || null);

  const handleColorSelect = (color: Variant) => {
    setSelectedColor(color);
    onVariantChange({ color, size: selectedSize });
  };

  const handleSizeSelect = (size: Variant) => {
    setSelectedSize(size);
    onVariantChange({ color: selectedColor, size });
  };

  return (
    <div className="space-y-8 py-6 border-t border-b border-border/40">
      {/* Colors */}
      {colors.length > 0 && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-semibold text-white">Color</h3>
            <span className="text-sm text-muted-foreground">{selectedColor?.name}</span>
          </div>
          <div className="flex flex-wrap gap-3">
            {colors.map((color) => {
              const isSelected = selectedColor?.id === color.id;
              return (
                <button
                  key={color.id}
                  onClick={() => handleColorSelect(color)}
                  className={cn(
                    "relative w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all cursor-pointer",
                    isSelected ? "border-primary scale-110" : "border-transparent hover:border-border hover:scale-105"
                  )}
                  style={{ backgroundColor: color.value }}
                  title={color.name}
                  aria-label={`Select ${color.name} color`}
                >
                  {isSelected && <Check className={cn("w-4 h-4", color.value === '#FFFFFF' ? "text-black" : "text-white")} />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Sizes */}
      {sizes.length > 0 && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-semibold text-white">Size</h3>
            <button className="text-sm text-primary underline underline-offset-4 hover:text-white transition-colors">
              Size Guide
            </button>
          </div>
          <div className="flex flex-wrap gap-3">
            {sizes.map((size) => {
              const isSelected = selectedSize?.id === size.id;
              return (
                <button
                  key={size.id}
                  onClick={() => handleSizeSelect(size)}
                  className={cn(
                    "w-14 h-12 rounded-lg border font-semibold text-sm transition-all flex items-center justify-center cursor-pointer",
                    isSelected 
                      ? "border-primary bg-primary text-white shadow-md shadow-primary/20" 
                      : "border-border/40 bg-card text-white hover:border-border hover:bg-muted"
                  )}
                >
                  {size.name}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
