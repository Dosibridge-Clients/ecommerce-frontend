'use client';

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { AddToCartButton } from "@/components/product/add-to-cart-button";
import { ProductGallery } from "@/components/product/product-gallery";
import { Star, Truck, ShieldCheck, RefreshCcw, Share2, Heart } from "lucide-react";
import Link from 'next/link';

interface Variant {
  id: string;
  name: string;
  value: string;
  type: 'color' | 'size';
}

interface Review {
  id: number;
  name: string;
  rating: number;
  comment: string;
  date: string;
}

interface Product {
  id: number;
  name: string;
  slug: string;
  price: number;
  description: string;
  category: { name: string };
  image_url: string;
  images: string[];
  colors: Variant[];
  sizes: Variant[];
  stock: number;
}

interface ProductDetailClientProps {
  product: Product;
  reviews: Review[];
}

export function ProductDetailClient({ product: p, reviews }: ProductDetailClientProps) {
  const [selectedColor, setSelectedColor] = useState<Variant | null>(
    p.colors.length > 0 ? p.colors[0] : null
  );
  const [selectedSize, setSelectedSize] = useState<Variant | null>(
    p.sizes.length > 0 ? p.sizes[0] : null
  );

  return (
    <div className="bg-background min-h-screen pb-24 text-foreground">
      {/* Breadcrumb / Back Navigation */}
      <div className="border-b border-border/40">
        <div className="container mx-auto px-4 md:px-8 max-w-[1400px] h-16 flex items-center justify-between">
          <Link href="/products" className="flex items-center text-xs font-medium uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><path d="m12 19-7-7 7-7" /><path d="M19 12H5" /></svg>
            Back to Collection
          </Link>
          <div className="flex gap-6">
            <button className="text-muted-foreground hover:text-primary flex items-center text-xs font-medium uppercase tracking-widest transition-colors">
              <Share2 className="w-4 h-4 mr-2" /> Share
            </button>
            <button className="text-muted-foreground hover:text-destructive flex items-center text-xs font-medium uppercase tracking-widest transition-colors">
              <Heart className="w-4 h-4 mr-2" /> Wishlist
            </button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 md:px-8 max-w-[1400px] pt-12 md:pt-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-24">

          {/* Product Gallery */}
          <div className="md:sticky md:top-32 h-fit">
            <ProductGallery images={p.images} productName={p.name} />
          </div>

          {/* Product Info */}
          <div className="flex flex-col pt-4">
            <div className="space-y-4 mb-8">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-[0.2em]">{p.category?.name || 'Category'}</p>
              <h1 className="text-3xl md:text-5xl font-serif font-bold tracking-tight text-foreground leading-tight">{p.name}</h1>
              <div className="flex items-center gap-6 mt-6">
                <p className="text-3xl font-medium text-foreground">${p.price.toFixed(2)}</p>
                <div className="flex items-center text-muted-foreground text-sm">
                  <div className="flex text-primary mr-2">
                    {[1, 2, 3, 4, 5].map(i => <Star key={i} className="w-4 h-4 fill-current" />)}
                  </div>
                  <span className="text-foreground font-medium mr-1">4.9</span>
                  <span className="font-light">({reviews.length} Reviews)</span>
                </div>
              </div>
            </div>

            <p className="text-muted-foreground font-light leading-relaxed mb-10 text-lg">{p.description}</p>

            {/* Color Selection */}
            {p.colors.length > 0 && (
              <div className="mb-8">
                <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground mb-4">
                  Color: <span className="text-foreground">{selectedColor?.name}</span>
                </p>
                <div className="flex flex-wrap gap-3">
                  {p.colors.map((color) => (
                    <button
                      key={color.id}
                      onClick={() => setSelectedColor(color)}
                      title={color.name}
                      className={`w-9 h-9 rounded-full border-2 transition-all ${selectedColor?.id === color.id
                          ? 'border-foreground scale-110 shadow-md'
                          : 'border-border/40 hover:border-foreground/50'
                        }`}
                      style={{ backgroundColor: color.value }}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Size Selection */}
            {p.sizes.length > 0 && (
              <div className="mb-10">
                <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground mb-4">
                  Size: <span className="text-foreground">{selectedSize?.name}</span>
                </p>
                <div className="flex flex-wrap gap-3">
                  {p.sizes.map((size) => (
                    <button
                      key={size.id}
                      onClick={() => setSelectedSize(size)}
                      className={`h-11 min-w-[3rem] px-4 border text-sm font-medium uppercase tracking-widest transition-all ${selectedSize?.id === size.id
                          ? 'border-foreground bg-foreground text-background'
                          : 'border-border/40 text-foreground hover:border-foreground/50'
                        }`}
                    >
                      {size.value}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Add to Cart / Out of Stock */}
            <div className="mt-4">
              {p.stock > 0 ? (
                <div className="space-y-6">
                  <p className="text-sm text-emerald-600 font-medium flex items-center tracking-wide uppercase">
                    <span className="w-2 h-2 rounded-full bg-emerald-600 mr-3 animate-pulse"></span>
                    Available Online
                  </p>
                  <div className="w-full">
                    <AddToCartButton
                      product={{
                        id: p.id,
                        name: p.name,
                        price: p.price,
                        image: p.image_url,
                      }}
                      selectedColor={selectedColor}
                      selectedSize={selectedSize}
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <p className="text-sm text-destructive font-medium uppercase tracking-wide">Out of Stock</p>
                  <Button disabled className="w-full h-14 rounded-none text-sm uppercase tracking-widest bg-muted text-muted-foreground">
                    Notify Me When Available
                  </Button>
                </div>
              )}
            </div>

            {/* Shipping / Returns / Warranty */}
            <div className="space-y-6 border-t border-border/40 py-10 mt-12">
              {[
                { icon: <Truck className="h-5 w-5" />, title: "Complimentary Delivery", desc: "Free shipping on all orders over $200" },
                { icon: <RefreshCcw className="h-5 w-5" />, title: "Free Returns", desc: "Easy returns within 30 days" },
                { icon: <ShieldCheck className="h-5 w-5" />, title: "Lifetime Warranty", desc: "Our commitment to exceptional quality" },
              ].map((item) => (
                <div key={item.title} className="flex items-center gap-6 text-sm text-muted-foreground">
                  <div className="w-12 h-12 rounded-full bg-muted border border-border/40 flex items-center justify-center text-primary shrink-0">
                    {item.icon}
                  </div>
                  <div>
                    <p className="font-medium text-foreground uppercase tracking-wider text-xs mb-1">{item.title}</p>
                    <p className="font-light text-sm">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Product Details + Reviews */}
        <div className="mt-32 pt-24 border-t border-border/40">
          <div className="max-w-4xl mx-auto space-y-20">
            <section>
              <h3 className="text-3xl font-serif font-bold text-foreground mb-8 text-center">The Details</h3>
              <div className="font-light text-muted-foreground leading-relaxed text-center">
                <p>Meticulously designed with an emphasis on minimalist aesthetics and unparalleled functionality. Each piece is constructed using sustainably sourced materials, ensuring a minimal environmental footprint while delivering maximum durability.</p>
                <ul className="mt-8 space-y-4 list-none p-0 flex flex-col items-center">
                  {["100% Responsibly sourced materials", "Hand-finished details by master artisans", "Designed for longevity and daily utility", "Engineered with precision tolerances"].map((detail) => (
                    <li key={detail} className="border-b border-border/40 pb-2 w-full max-w-md text-center">{detail}</li>
                  ))}
                </ul>
              </div>
            </section>

            <section className="border-t border-border/40 pt-20">
              <h3 className="text-3xl font-serif font-bold text-foreground mb-12 text-center">Client Testimonials</h3>
              <div className="flex flex-col md:flex-row items-center justify-center gap-8 mb-16">
                <div className="text-7xl font-serif font-bold text-foreground">4.9</div>
                <div className="text-center md:text-left">
                  <div className="flex text-primary mb-2 justify-center md:justify-start">
                    {[1, 2, 3, 4, 5].map(i => <Star key={i} className="w-6 h-6 fill-current" />)}
                  </div>
                  <p className="text-muted-foreground font-medium uppercase tracking-widest text-xs">Based on {reviews.length} Reviews</p>
                </div>
              </div>
              <div className="space-y-12">
                {reviews.map((r) => (
                  <div key={r.id} className="border-b border-border/40 pb-12">
                    <div className="flex justify-between items-start mb-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center overflow-hidden shrink-0">
                          <img
                            src={`https://ui-avatars.com/api/?name=${encodeURIComponent(r.name)}&background=random&color=fff`}
                            alt={r.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <p className="font-serif text-xl font-medium text-foreground">{r.name}</p>
                          <div className="flex text-primary mt-2 gap-1">
                            {[1, 2, 3, 4, 5].map(j => (
                              <Star key={j} className={`w-4 h-4 ${j <= r.rating ? "fill-primary text-primary" : "text-border/40"}`} />
                            ))}
                          </div>
                        </div>
                      </div>
                      <span className="text-sm font-light uppercase tracking-widest text-muted-foreground">{r.date}</span>
                    </div>
                    <p className="text-muted-foreground font-light text-lg leading-relaxed italic">"{r.comment}"</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>

        {/* Related Products */}
        <div className="mt-32 pt-20 border-t border-border/40">
          <div className="flex flex-col md:flex-row items-center justify-between mb-12">
            <h2 className="text-4xl font-serif font-bold text-foreground mb-6 md:mb-0">Complete The Look</h2>
            <Link href="/products" className="text-xs font-medium hover:text-primary text-muted-foreground transition-colors uppercase tracking-widest border-b border-muted-foreground pb-1">View Collection</Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
            {[1, 2, 3, 4].map((i) => (
              <Link key={i} href="/products" className="group block">
                <div className="relative aspect-[3/4] bg-muted overflow-hidden mb-6">
                  <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity z-10" />
                  <img
                    src="https://images.unsplash.com/photo-1591369822096-ffd140ec948f?auto=format&fit=crop&w=400&q=80"
                    alt={`Related Product ${i}`}
                    className="object-cover w-full h-full transform group-hover:scale-105 transition-transform duration-1000"
                  />
                </div>
                <div className="text-center space-y-2">
                  <h3 className="font-serif text-lg text-foreground group-hover:text-primary transition-colors">Luxury Essential {i}</h3>
                  <p className="text-foreground mt-1 text-sm font-medium">${(120 + i * 15).toFixed(2)}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
