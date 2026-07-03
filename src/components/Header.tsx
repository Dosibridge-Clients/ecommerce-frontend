'use client';

import Link from 'next/link';
import { Search, ShoppingCart, User, Menu, X, ChevronDown, Phone, Loader2 } from 'lucide-react';
import { useDosiCartStore } from '@/store/useDosiCartStore';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useState, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Header() {
  const cartCount = useDosiCartStore((state) => state.getCartCount());

  const [mounted, setMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const searchRef = useRef<HTMLDivElement>(null);

  const router = useRouter();
  const { data: session, status } = useSession();

  const accountLink = status === 'unauthenticated' 
    ? '/login' 
    : (session?.user as any)?.isStaff 
      ? '/dashboard/profile' 
      : '/profile';

  useEffect(() => {
    setMounted(true);

    import('@/lib/categories').then(({ fetchActiveCategories }) => {
      fetchActiveCategories()
        .then(data => {
          setCategories(data.slice(0, 7));
        })
        .catch(err => console.error("Error fetching categories", err));
    });
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    if (searchQuery.trim() === '') {
      setShowDropdown(false);
      setSearchResults([]);
      return;
    }

    const timeoutId = setTimeout(async () => {
      setIsSearching(true);
      setShowDropdown(true);
      try {
        const url = `${process.env.NEXT_PUBLIC_API_URL || 'https://ecommerce-backend-tau-lemon.vercel.app/api'}/products/?search=${encodeURIComponent(searchQuery)}&page_size=5`;
        const res = await fetch(url);
        if (res.ok) {
          const data = await res.json();
          const results = Array.isArray(data) ? data : (data.results || []);
          setSearchResults(results.slice(0, 5));
        }
      } catch (err) {
        console.error("Search error", err);
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchQuery, mounted]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setShowDropdown(false);
    if (searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery)}`);
    } else {
      router.push(`/products`);
    }
  };

  const handleResultClick = () => {
    setShowDropdown(false);
    setSearchQuery('');
  };

  return (
    <header className="w-full bg-[#044bb6] z-50">
      {/* Top Row */}
      <div className="container mx-auto px-4 max-w-[1400px]">
        <div className="flex items-center justify-between h-[80px] gap-4 md:gap-8">

          {/* Logo & Mobile Menu */}
          <div className="flex items-center gap-4">
            <button
              className="lg:hidden text-white p-1 hover:bg-white/10 rounded-md transition-colors"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <Menu size={24} />
            </button>
            <Link href="/" className="flex-shrink-0 flex items-center gap-2">
              {/* Logo SVG */}
              <div className="w-8 h-8 relative flex items-center justify-center">
                <svg viewBox="0 0 100 100" className="w-full h-full fill-[#ffd739]">
                  <polygon points="50,5 95,25 95,75 50,95 5,75 5,25" />
                  <polygon points="50,15 85,30 85,70 50,85 15,70 15,30" className="fill-white" />
                  <polygon points="35,35 65,35 50,65" className="fill-[#044bb6]" />
                </svg>
              </div>
              <span className="font-bold text-2xl tracking-wide text-white font-sans">
                DosiShop
              </span>
            </Link>
          </div>

          {/* Search Bar - Desktop */}
          <div className="hidden md:block flex-grow max-w-[700px] relative" ref={searchRef}>
            <form onSubmit={handleSearch} className="flex w-full bg-white h-11 relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => { if (searchQuery.trim()) setShowDropdown(true); }}
                placeholder="Search for products"
                className="w-full px-4 text-sm text-black outline-none placeholder:text-gray-400"
              />
              <button type="submit" className="px-5 flex items-center justify-center text-[#044bb6] hover:bg-gray-50 transition-colors border-l border-gray-200">
                <Search size={20} strokeWidth={2.5} />
              </button>
            </form>

            {/* Desktop Search Dropdown */}
            <AnimatePresence>
              {showDropdown && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 5 }}
                  className="absolute top-full mt-1 w-full bg-white shadow-xl border border-gray-200 z-[100]"
                >
                  {isSearching ? (
                    <div className="p-4 flex items-center justify-center text-gray-500">
                      <Loader2 className="w-5 h-5 animate-spin mr-2" />
                      <span className="text-sm">Searching...</span>
                    </div>
                  ) : searchResults.length > 0 ? (
                    <div className="flex flex-col">
                      {searchResults.map((product) => (
                        <Link
                          key={product.id}
                          href={`/product/${product.id}`}
                          onClick={handleResultClick}
                          className="flex items-center gap-3 p-3 hover:bg-gray-50 border-b border-gray-100 transition-colors group"
                        >
                          <div className="w-10 h-10 bg-gray-100 flex-shrink-0 relative">
                            <img src={product.image_url || product.image || `https://picsum.photos/seed/${product.id}/100/100`} alt={product.name} className="w-full h-full object-contain" />
                          </div>
                          <div className="flex flex-col flex-grow overflow-hidden">
                            <span className="text-sm text-gray-900 font-medium truncate group-hover:text-[#044bb6]">{product.name}</span>
                          </div>
                          <span className="text-sm text-gray-900 font-bold whitespace-nowrap">৳{Number(product.price).toLocaleString()}</span>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4 text-center text-sm text-gray-500">
                      No matching products found.
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-6">
            <Link
              href={accountLink}
              className="hidden md:flex items-center justify-center bg-[#ffd739] text-black font-bold text-xs uppercase px-6 h-10 hover:bg-yellow-400 transition-colors"
            >
              MY ACCOUNT
            </Link>

            {/* Cart Icon */}
            <Link href="/cart" className="flex items-center gap-2 relative text-white group">
              <ShoppingCart size={28} strokeWidth={2} />
              {mounted && cartCount >= 0 && (
                <span className="absolute -top-2 -right-3 bg-[#ffd739] text-black text-[11px] font-bold w-[18px] h-[18px] flex items-center justify-center rounded-full border-2 border-[#044bb6]">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Nav Row */}
      <div className="hidden lg:block border-t border-blue-500/30">
        <div className="container mx-auto px-4 max-w-[1400px]">
          <nav className="flex items-center justify-between h-14 w-full">

            {/* Left Side: Track & Filters */}
            <div className="flex flex-1 items-center text-[13px] font-bold text-white uppercase tracking-tight gap-8 overflow-hidden mr-4">

              <Link href="/track-order" className="flex-shrink-0 flex items-center gap-2 hover:text-[#ffd739] transition-colors pr-8 border-r border-blue-500/30 h-8">
                <Menu size={16} />
                TRACK
              </Link>

              <div className="flex-1 flex items-center gap-8 overflow-x-auto scrollbar-hide pb-1 -mb-1">
                <Link href="/products" className="hover:text-[#ffd739] transition-colors whitespace-nowrap">ALL PRODUCTS</Link>
                {categories.map((category) => (
                  <Link key={category.id} href={`/products?category=${category.slug}`} className="hover:text-[#ffd739] transition-colors whitespace-nowrap uppercase">
                    {category.name}
                  </Link>
                ))}
              </div>
            </div>

            {/* Right Side: Recently Viewed & Mobile Number */}
            <div className="flex flex-shrink-0 items-center gap-8 text-[13px] font-bold text-white">
            
              <div className="flex items-center gap-2 text-[#ffd739]">
                <Phone size={14} />
                +8801765034196
              </div>
            </div>

          </nav>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm lg:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 left-0 bottom-0 w-72 bg-white shadow-2xl z-[101] flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-5 border-b border-gray-100 bg-[#044bb6] text-white">
                <span className="font-extrabold text-xl">DosiShop</span>
                <button onClick={() => setIsMobileMenuOpen(false)} className="hover:bg-white/20 p-2 rounded-full transition-colors">
                  <X size={20} />
                </button>
              </div>
              <div className="p-4 flex flex-col gap-4 overflow-y-auto">

                {/* Mobile Search */}
                <form onSubmit={handleSearch} className="flex w-full bg-gray-100 h-10 border border-gray-200">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search for products"
                    className="w-full px-3 text-sm text-black outline-none bg-transparent"
                  />
                  <button type="submit" className="px-3 text-[#044bb6]">
                    <Search size={18} />
                  </button>
                </form>

                <div className="flex flex-col gap-3 mt-2">
                  <Link href="/products" onClick={() => setIsMobileMenuOpen(false)} className="text-gray-900 font-bold text-sm uppercase">ALL PRODUCTS</Link>
                  {categories.map((category) => (
                    <Link key={category.id} href={`/products?category=${category.slug}`} onClick={() => setIsMobileMenuOpen(false)} className="text-gray-900 font-bold text-sm uppercase">
                      {category.name}
                    </Link>
                  ))}
                </div>

                <hr className="border-gray-100 my-2" />

                <Link
                  href={accountLink}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center justify-center bg-[#ffd739] text-black font-bold py-3 uppercase"
                >
                  MY ACCOUNT
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
