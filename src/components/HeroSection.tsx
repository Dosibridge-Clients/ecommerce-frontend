'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function HeroSection({ slides }: { slides?: any[] }) {
  // Use provided slides or fallback to a dummy slide if empty
  const validSlides = slides && slides.length > 0 ? slides : [
    {
      id: 1,
      badge: 'BRAND DAY',
      title: 'RFL HOUSEWARE BRAND DAY',
      subtitle: 'Committed to Quality',
      tags: 'Free Delivery, Discount Vouchers',
      discount_badge: 'FLAT 15% OFF',
      button_text: 'Shop Now',
      link: '/products',
      image_url: 'https://images.unsplash.com/photo-1598550476439-6847785fcea6?auto=format&fit=crop&q=80&w=400'
    }
  ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % validSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [validSlides.length, isPaused]);

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % validSlides.length);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + validSlides.length) % validSlides.length);
  };

  if (!validSlides || validSlides.length === 0) return null;

  return (
    <div 
      className="w-full bg-[#f8f9fa] relative overflow-hidden pt-4 pb-12"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="container mx-auto px-4 max-w-[1400px] relative">
        <div className="relative w-full h-[500px] md:h-[450px]  overflow-hidden shadow-sm bg-white">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.5 }}
              className="absolute inset-0 flex flex-col-reverse md:flex-row items-center w-full h-full"
            >
              {/* Left Side: Text Content */}
              <div className="w-full md:w-1/2 h-1/2 md:h-full flex flex-col justify-center px-4 sm:px-8 md:px-16 z-20 bg-white md:bg-transparent">
                {validSlides[currentIndex].badge && (
                  <span className="inline-block bg-blue-50 text-[#044bb6] border border-blue-100 text-xs md:text-sm font-bold px-3 py-1 rounded-md mb-3 md:mb-4 w-fit tracking-wider">
                    {validSlides[currentIndex].badge}
                  </span>
                )}
                
                <h1 className="text-xl md:text-2xl lg:text-4xl font-black text-[#044bb6] leading-tight mb-2 uppercase drop-shadow-sm">
                  {validSlides[currentIndex].title}
                </h1>
                
                {validSlides[currentIndex].subtitle && (
                  <h3 className="text-lg md:text-2xl text-gray-700 font-semibold mb-4 md:mb-6">
                    {validSlides[currentIndex].subtitle}
                  </h3>
                )}

                {validSlides[currentIndex].tags && (
                  <div className="flex flex-wrap gap-2 mb-6 md:mb-8">
                    {validSlides[currentIndex].tags.split(',').map((tag: string, i: number) => (
                      <span key={i} className="bg-blue-50 text-[#044bb6] text-xs font-bold px-3 py-1 rounded-full border border-blue-200">
                        {tag.trim()}
                      </span>
                    ))}
                  </div>
                )}

                <Link href={validSlides[currentIndex].link || '#'} className="bg-[#ffd739] hover:bg-yellow-400 text-black font-bold text-sm md:text-lg px-6 md:px-8 py-2 md:py-3 rounded-full w-fit transition-transform hover:scale-105 shadow-lg shadow-yellow-500/20">
                  {validSlides[currentIndex].button_text || 'Shop Now'}
                </Link>
              </div>

              {/* Center: Circular Badge (Only visible on MD and up) */}
              {validSlides[currentIndex].discount_badge && (
                <div className="absolute left-1/2 top-1/4 -translate-x-1/2 -translate-y-1/2 z-30 hidden md:flex items-center justify-center w-28 h-28 lg:w-32 lg:h-32 bg-[#ffd739] text-[#044bb6] font-black text-lg lg:text-xl text-center rounded-full border-[6px] border-white shadow-xl rotate-12">
                  <span className="leading-tight px-4">{validSlides[currentIndex].discount_badge}</span>
                </div>
              )}

              {/* Right Side: Image */}
              <div className="w-full md:w-1/2 h-1/2 md:h-full relative flex items-center justify-center overflow-hidden bg-transparent">
                {validSlides[currentIndex].image_url && (
                  <img 
                    src={validSlides[currentIndex].image_url} 
                    alt={validSlides[currentIndex].title}
                    className="relative z-10 w-auto h-full max-h-[80%] md:max-h-[90%] object-contain drop-shadow-2xl hover:scale-105 transition-transform duration-500 py-4"
                  />
                )}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Navigation Arrows */}
          {validSlides.length > 1 && (
            <>
              <button 
                onClick={prevSlide}
                className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 z-40 bg-white/80 hover:bg-white text-[#044bb6] w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center shadow-md transition-all hover:scale-110"
              >
                <ChevronLeft size={24} />
              </button>
              <button 
                onClick={nextSlide}
                className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 z-40 bg-white/80 hover:bg-white text-[#044bb6] w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center shadow-md transition-all hover:scale-110"
              >
                <ChevronRight size={24} />
              </button>
            </>
          )}

          {/* Bottom Dots */}
          {validSlides.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-40 flex gap-2">
              {validSlides.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentIndex(i)}
                  className={`w-2 h-2 md:w-3 md:h-3 rounded-full transition-all ${
                    i === currentIndex ? 'bg-[#ffd739] w-6 md:w-8' : 'bg-gray-300 hover:bg-gray-400'
                  }`}
                  aria-label={`Go to slide ${i + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
