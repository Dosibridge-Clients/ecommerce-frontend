"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface ProductGalleryProps {
  images: string[];
  productName: string;
}

export function ProductGallery({ images, productName }: ProductGalleryProps) {
  const [activeImage, setActiveImage] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isZoomed) return;
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setMousePos({ x, y });
  };

  return (
    <div className="space-y-4">
      <div 
        className="relative aspect-[3/4] bg-card rounded-2xl overflow-hidden cursor-zoom-in shadow-sm group border border-border/40"
        onMouseEnter={() => setIsZoomed(true)}
        onMouseLeave={() => setIsZoomed(false)}
        onMouseMove={handleMouseMove}
      >
        <AnimatePresence mode="wait">
          <motion.img
            key={activeImage}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            src={images[activeImage]}
            alt={`${productName} - View ${activeImage + 1}`}
            className={cn(
              "object-cover w-full h-full transition-transform duration-200",
              isZoomed ? "scale-150" : "scale-100"
            )}
            style={isZoomed ? {
              transformOrigin: `${mousePos.x}% ${mousePos.y}%`
            } : undefined}
          />
        </AnimatePresence>
        
        {/* Hover overlay hint */}
        <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
      </div>

      <div className="grid grid-cols-4 md:grid-cols-5 gap-3">
        {images.map((img, idx) => (
          <button
            key={idx}
            onClick={() => setActiveImage(idx)}
            className={cn(
              "relative aspect-square bg-card rounded-xl overflow-hidden border-2 transition-all duration-300 cursor-pointer",
              activeImage === idx 
                ? "border-primary ring-2 ring-primary/20 ring-offset-1" 
                : "border-transparent hover:border-border opacity-70 hover:opacity-100"
            )}
          >
            { }
            <img 
              src={img} 
              alt={`${productName} thumbnail ${idx + 1}`}
              className="object-cover w-full h-full"
            />
          </button>
        ))}
      </div>
    </div>
  );
}
