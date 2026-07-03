"use client";

import Link from 'next/link';
import { Phone, Mail, MapPin, Send } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function Footer() {
  const [categories, setCategories] = useState<any[]>([]);
  const [settings, setSettings] = useState<any>(null);

  useEffect(() => {
    async function fetchCategories() {
      try {
        const { fetchActiveCategories } = await import('@/lib/categories');
        const data = await fetchActiveCategories();
        setCategories(data.slice(0, 5));
      } catch (error) {
        console.error("Failed to fetch footer categories", error);
      }
    }
    async function fetchSettings() {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://ecommerce-backend-tau-lemon.vercel.app/api'}/products/footer/`);
        const data = await res.json();
        setSettings(data);
      } catch (error) {
        console.error("Failed to fetch footer settings", error);
      }
    }
    fetchCategories();
    fetchSettings();
  }, []);

  return (
    <footer className="w-full bg-[#f8f9fa] border-t border-gray-200">



      {/* --- Middle Section: Main Footer Links --- */}
      <div className="container mx-auto px-4 max-w-[1400px] pt-10 md:pt-16 pb-8 md:pb-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-10">

          {/* Brand & Contact Info */}
          <div className="flex flex-col gap-4">
            <h3 className="text-[#18324e] font-bold text-xl md:text-2xl tracking-wide mb-1 md:mb-2">{settings?.site_name || 'DOSISHOP.'}</h3>
            
            {settings?.about_text && (
              <p className="text-sm text-[#0f136d] leading-relaxed">
                {settings.about_text}
              </p>
            )}

            <div className="flex flex-col gap-3 text-sm text-[#0f136d]">
              <div className="flex items-center gap-3">
                <MapPin size={18} className="text-primary shrink-0" />
                <span className="whitespace-pre-wrap">{settings?.address || '123 Commerce Avenue, Dhaka, BD'}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone size={18} className="text-primary shrink-0" />
                <span className="whitespace-pre-wrap">{settings?.phone || '+880 1234-567890'}</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail size={18} className="text-primary shrink-0" />
                <span className="whitespace-pre-wrap">{settings?.email || 'support@dosishop.com'}</span>
              </div>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-[#18324e] font-semibold text-lg mb-6">Top Categories</h3>
            <ul className="space-y-3 text-sm text-[#0f136d]">
              {categories.map((category: any) => (
                <li key={category.id}>
                  <Link href={`/products?category=${category.slug}`} className="hover:text-primary hover:underline transition-colors w-fit">
                    {category.name}
                  </Link>
                </li>
              ))}
              {categories.length === 0 && (
                <li><Link href="/products" className="hover:text-primary hover:underline transition-colors w-fit">All Products</Link></li>
              )}
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h3 className="text-[#18324e] font-semibold text-lg mb-6">Customer Service</h3>
            <ul className="space-y-3 text-sm text-[#0f136d]">
              <li><Link href="/contact" className="hover:text-primary hover:underline transition-colors w-fit">Contact Us</Link></li>
              <li><Link href="/faq" className="hover:text-primary hover:underline transition-colors w-fit">FAQs</Link></li>
              <li><Link href="/shipping" className="hover:text-primary hover:underline transition-colors w-fit">Shipping & Delivery</Link></li>
              <li><Link href="/returns" className="hover:text-primary hover:underline transition-colors w-fit">Returns & Exchanges</Link></li>
              <li><Link href="/track-order" className="hover:text-primary hover:underline transition-colors w-fit">Track Your Order</Link></li>
            </ul>
          </div>

          {/* Socials & Community */}
          <div>
            <h3 className="text-[#18324e] font-semibold text-lg mb-6">Connect With Us</h3>
            <p className="text-sm text-[#0f136d] mb-4">Follow us on social media for daily inspiration and exclusive offers.</p>
            <div className="flex gap-3">
              <Link href={settings?.facebook_url || '#'} className="w-10 h-10 bg-white border border-gray-200 text-[#18324e] rounded-full flex items-center justify-center hover:bg-primary hover:text-white hover:border-primary transition-all duration-300 shadow-sm">
                <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>
                <span className="sr-only">Facebook</span>
              </Link>
              <Link href={settings?.youtube_url || '#'} className="w-10 h-10 bg-white border border-gray-200 text-[#18324e] rounded-full flex items-center justify-center hover:bg-primary hover:text-white hover:border-primary transition-all duration-300 shadow-sm">
                <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"></path><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"></polygon></svg>
                <span className="sr-only">YouTube</span>
              </Link>
              <Link href={settings?.instagram_url || '#'} className="w-10 h-10 bg-white border border-gray-200 text-[#18324e] rounded-full flex items-center justify-center hover:bg-primary hover:text-white hover:border-primary transition-all duration-300 shadow-sm">
                <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
                <span className="sr-only">Instagram</span>
              </Link>
              {settings?.twitter_url && (
                <Link href={settings.twitter_url} className="w-10 h-10 bg-white border border-gray-200 text-[#18324e] rounded-full flex items-center justify-center hover:bg-primary hover:text-white hover:border-primary transition-all duration-300 shadow-sm">
                  <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"></path></svg>
                  <span className="sr-only">Twitter</span>
                </Link>
              )}
            </div>
          </div>

        </div>
      </div>



    </footer>
  );
}
