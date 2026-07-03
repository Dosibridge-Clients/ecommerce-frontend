"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export function Hero() {
  return (
    <div className="relative w-full h-[85vh] bg-background overflow-hidden flex items-center">
      {/* Background Image/Video representation */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-black/30 z-10" />
        <img 
          src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1920&q=80" 
          alt="Luxury Fashion and Lifestyle" 
          className="w-full h-full object-cover"
        />
      </div>

      <div className="container relative z-20 mx-auto max-w-[1400px] px-4 md:px-8">
        <div className="max-w-2xl text-white">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-6"
          >
            <span className="uppercase tracking-[0.3em] text-xs font-semibold text-white/80">
              The Spring Collection
            </span>
            <h1 className="text-5xl md:text-7xl font-serif font-bold leading-tight">
              Curate Your <br />
              <span className="italic font-light">Sanctuary</span>
            </h1>
            <p className="text-lg md:text-xl font-light text-white/90 max-w-lg leading-relaxed">
              Discover our latest collection of premium home essentials, crafted to bring timeless elegance to your living space.
            </p>
            <div className="pt-4">
              <Link 
                href="/products" 
                className="inline-flex h-14 items-center justify-center bg-white text-black px-8 font-medium uppercase tracking-widest hover:bg-primary hover:text-white transition-all duration-300"
              >
                Explore Collection <ArrowRight className="ml-3 w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
