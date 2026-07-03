"use client";

import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Star, Loader2, Filter, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { UnifiedProductCard } from '@/components/ui/UnifiedProductCard';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://ecommerce-backend-tau-lemon.vercel.app/api';

export default function ProductsClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const selectedCategorySlug = searchParams.get('category');
  const selectedBrandSlug = searchParams.get('brand');
  const sortQuery = searchParams.get('sort') || '';
  const searchQuery = searchParams.get('search') || '';
  const minPriceQuery = searchParams.get('minPrice') || '';
  const maxPriceQuery = searchParams.get('maxPrice') || '';
  const pageQuery = searchParams.get('page') || '1';

  const [minPrice, setMinPrice] = useState<string>(minPriceQuery);
  const [maxPrice, setMaxPrice] = useState<string>(maxPriceQuery);
  const [page, setPage] = useState<number>(parseInt(pageQuery) || 1);
  const [totalPages, setTotalPages] = useState<number>(1);

  const [categories, setCategories] = useState<any[]>([]);
  const [brands, setBrands] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // Fetch categories and brands once
  useEffect(() => {
    import('@/lib/categories').then(({ fetchActiveCategories }) => {
      fetchActiveCategories()
        .then(setCategories)
        .catch(console.error);
    });
      
    fetch(`${API_URL}/products/brands/`)
      .then((res) => res.json())
      .then((data) => setBrands(Array.isArray(data) ? data : (data?.results || data?.value || [])))
      .catch(console.error);
  }, []);

  // Fetch products dynamically when URL params change
  useEffect(() => {
    setIsLoading(true);
    const params = new URLSearchParams();
    if (searchQuery) params.set('search', searchQuery);
    if (selectedCategorySlug) params.set('category__slug', selectedCategorySlug);
    if (selectedBrandSlug) params.set('brand__slug', selectedBrandSlug);
    if (sortQuery) params.set('ordering', sortQuery);
    if (minPriceQuery) params.set('price__gte', minPriceQuery);
    if (maxPriceQuery) params.set('price__lte', maxPriceQuery);
    if (pageQuery) params.set('page', pageQuery);

    fetch(`${API_URL}/products/?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        const productList = Array.isArray(data) ? data : (data?.results || data?.value || []);
        
        if (data && data.count !== undefined) {
          setTotalPages(Math.ceil(data.count / 12));
          setProducts(productList);
        } else {
          // Fallback to manual frontend pagination if API returns raw array
          const total = productList.length;
          setTotalPages(Math.ceil(total / 12));
          const currentPageNum = parseInt(pageQuery) || 1;
          const startIndex = (currentPageNum - 1) * 12;
          const endIndex = currentPageNum * 12;
          setProducts(productList.slice(startIndex, endIndex));
        }
        setPage(parseInt(pageQuery) || 1);
      })
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, [searchQuery, selectedCategorySlug, selectedBrandSlug, sortQuery, minPriceQuery, maxPriceQuery, pageQuery]);

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const params = new URLSearchParams(searchParams.toString());
    if (e.target.value) params.set('sort', e.target.value);
    else params.delete('sort');
    params.delete('page');
    router.push(`/products?${params.toString()}`);
  };

  const handleBrandClick = (brandSlug: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (brandSlug) params.set('brand', brandSlug);
    else params.delete('brand');
    params.delete('page');
    router.push(`/products?${params.toString()}`);
    setIsMobileFilterOpen(false);
  };

  const handleCategoryClick = (categorySlug: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (categorySlug) params.set('category', categorySlug);
    else params.delete('category');
    params.delete('page'); // Reset page when category changes
    router.push(`/products?${params.toString()}`);
    setIsMobileFilterOpen(false);
  };

  const handlePriceApply = (min: string, max: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (min) params.set('minPrice', min);
    else params.delete('minPrice');
    
    if (max) params.set('maxPrice', max);
    else params.delete('maxPrice');
    
    params.delete('page'); // Reset page when price filter changes
    router.push(`/products?${params.toString()}`);
    setIsMobileFilterOpen(false);
  };

  const handleClearPrice = () => {
    setMinPrice('');
    setMaxPrice('');
    handlePriceApply('', '');
  };

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', newPage.toString());
    router.push(`/products?${params.toString()}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const categoryNameDisplay = selectedCategorySlug 
    ? categories.find(c => c.slug === selectedCategorySlug)?.name 
    : 'All Products';

  return (
    
    <div className="flex flex-col md:flex-row gap-6">
      
      {/* Mobile Header & Filter Toggle */}
      <div className="md:hidden flex flex-col gap-4 bg-white p-4 rounded shadow-sm mb-2">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-lg font-bold text-gray-800 line-clamp-1">
              {searchQuery ? `Search: "${searchQuery}"` : categoryNameDisplay}
            </h1>
            <span className="text-xs text-gray-500">{products.length} items found</span>
          </div>
        </div>
        
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-1">
            <span className="text-xs font-medium text-gray-600 whitespace-nowrap">Sort:</span>
            <select 
              value={sortQuery}
              onChange={handleSortChange}
              className="w-full border border-gray-300 rounded-md py-1.5 px-2 text-xs focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 bg-white cursor-pointer"
            >
              <option value="">Default</option>
              <option value="-created_at">Newest</option>
              <option value="price">Price: Low to High</option>
              <option value="-price">Price: High to Low</option>
            </select>
          </div>
          
          <button 
            onClick={() => setIsMobileFilterOpen(true)}
            className="flex items-center gap-1.5 text-xs font-bold text-primary border border-primary px-3 py-1.5 rounded shrink-0"
          >
            <Filter size={14} /> Filters
          </button>
        </div>
      </div>

      {/* Sidebar Filters */}
      <div className={`${isMobileFilterOpen ? 'fixed inset-0 z-50 bg-white overflow-y-auto p-4' : 'hidden md:block'} w-full md:w-64 flex-shrink-0 md:sticky md:top-6 md:max-h-[calc(100vh-3rem)] overflow-y-auto custom-scrollbar md:z-auto md:bg-transparent md:p-0 pb-12`}>
        
        {isMobileFilterOpen && (
          <div className="flex justify-between items-center mb-6 md:hidden">
            <h2 className="text-xl font-bold">Filters</h2>
            <button onClick={() => setIsMobileFilterOpen(false)} className="p-2 text-gray-500 hover:bg-gray-100 rounded-full">
              <X size={24} />
            </button>
          </div>
        )}

        <div className="bg-white rounded p-4 shadow-sm">
          <h2 className="font-bold text-gray-800 mb-4 pb-2 border-b">Categories</h2>
          <ul className="space-y-2 max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar">
            <li>
              <button 
                onClick={() => handleCategoryClick(null)}
                className={`w-full text-left text-sm py-1 transition-colors ${!selectedCategorySlug ? 'text-primary font-bold' : 'text-gray-600 hover:text-primary'}`}
              >
                All Products
              </button>
            </li>
            {categories.map(category => (
              <li key={category.id}>
                <button 
                  onClick={() => handleCategoryClick(category.slug)}
                  className={`w-full text-left text-sm py-1 transition-colors ${selectedCategorySlug === category.slug ? 'text-primary font-bold' : 'text-gray-600 hover:text-primary'}`}
                >
                  {category.name}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {brands.length > 0 && (
          <div className="bg-white rounded p-4 shadow-sm mt-6">
            <h2 className="font-bold text-gray-800 mb-4 pb-2 border-b">Brands</h2>
            <ul className="space-y-2 max-h-[40vh] overflow-y-auto pr-2 custom-scrollbar">
              <li>
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input 
                    type="radio" 
                    name="brand" 
                    checked={!selectedBrandSlug}
                    onChange={() => handleBrandClick(null)}
                    className="w-4 h-4 text-primary focus:ring-primary border-gray-300 rounded-full"
                  />
                  <span className={`text-sm transition-colors ${!selectedBrandSlug ? 'text-primary font-medium' : 'text-gray-600 group-hover:text-primary'}`}>
                    All Brands
                  </span>
                </label>
              </li>
              {brands.map(brand => (
                <li key={brand.id}>
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input 
                      type="radio" 
                      name="brand" 
                      checked={selectedBrandSlug === brand.slug}
                      onChange={() => handleBrandClick(brand.slug)}
                      className="w-4 h-4 text-primary focus:ring-primary border-gray-300 rounded-full"
                    />
                    <span className={`text-sm transition-colors ${selectedBrandSlug === brand.slug ? 'text-primary font-medium' : 'text-gray-600 group-hover:text-primary'}`}>
                      {brand.name}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </div>
        )}
        
        <div className="bg-white rounded p-4 shadow-sm mt-6 mb-12 md:mb-0">
          <h2 className="font-bold text-gray-800 mb-4 pb-2 border-b">Price Range</h2>
          
          <div className="space-y-3 mb-5">
            {[
              { label: 'Under ৳1,000', min: '', max: '1000' },
              { label: '৳1,000 - ৳5,000', min: '1000', max: '5000' },
              { label: '৳5,000 - ৳10,000', min: '5000', max: '10000' },
              { label: 'Over ৳10,000', min: '10000', max: '' },
            ].map((range, idx) => {
              const isSelected = minPriceQuery === range.min && maxPriceQuery === range.max;
              return (
                <label key={idx} className="flex items-center gap-2 cursor-pointer group">
                  <div className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${isSelected ? 'border-primary bg-primary' : 'border-gray-300 group-hover:border-primary'}`}>
                    {isSelected && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                  </div>
                  <input 
                    type="radio" 
                    name="price_range" 
                    className="hidden"
                    checked={isSelected}
                    onChange={() => {
                      setMinPrice(range.min);
                      setMaxPrice(range.max);
                      handlePriceApply(range.min, range.max);
                    }}
                  />
                  <span className={`text-sm transition-colors ${isSelected ? 'text-primary font-medium' : 'text-gray-600 group-hover:text-primary'}`}>
                    {range.label}
                  </span>
                </label>
              );
            })}
          </div>

          <div className="flex flex-col gap-3 pt-3 border-t">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Custom Range</span>
            <div className="flex items-center gap-2">
              <div className="relative w-full">
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm">৳</span>
                <input 
                  type="number" 
                  placeholder="Min" 
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg pl-6 pr-2 py-2 outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 text-sm text-black transition-all"
                />
              </div>
              <span className="text-gray-400">-</span>
              <div className="relative w-full">
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm">৳</span>
                <input 
                  type="number" 
                  placeholder="Max" 
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg pl-6 pr-2 py-2 outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 text-sm text-black transition-all"
                />
              </div>
            </div>
            
            <button 
              className="w-full bg-primary text-white py-2 rounded-lg font-medium text-sm hover:bg-blue-700 transition-colors shadow-sm"
              onClick={() => handlePriceApply(minPrice, maxPrice)}
            >
              Apply Filter
            </button>
            
            {(minPriceQuery || maxPriceQuery) && (
              <button 
                className="w-full bg-gray-50 text-gray-600 border border-gray-200 py-2 rounded-lg font-medium text-sm hover:bg-gray-100 transition-colors"
                onClick={handleClearPrice}
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Product Grid */}
      <div className="flex-grow">
        <div className="hidden md:flex bg-white p-4 rounded shadow-sm mb-4 justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-gray-800">
              {searchQuery ? `Search Results for "${searchQuery}"` : categoryNameDisplay}
            </h1>
            <span className="text-sm text-gray-500 mt-1 block">{products.length} items found</span>
          </div>
          
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-gray-600">Sort By:</span>
            <select 
              value={sortQuery}
              onChange={handleSortChange}
              className="border border-gray-300 rounded-md py-1.5 px-3 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 bg-white cursor-pointer"
            >
              <option value="">Default</option>
              <option value="-created_at">Newest Arrivals</option>
              <option value="price">Price: Low to High</option>
              <option value="-price">Price: High to Low</option>
            </select>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-white p-3 rounded flex flex-col gap-3">
                <Skeleton className="w-full aspect-square rounded-md bg-gray-200" />
                <Skeleton className="h-4 w-3/4 bg-gray-200" />
                <Skeleton className="h-4 w-1/2 bg-gray-200" />
                <Skeleton className="h-5 w-1/3 mt-1 bg-gray-200" />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white p-12 text-center rounded shadow-sm">
            <p className="text-gray-500 text-lg">No products found for your criteria.</p>
            <button onClick={() => { router.push('/products'); }} className="mt-4 text-primary hover:underline font-medium">
              View all products
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map((product) => (
              <UnifiedProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {/* Pagination UI */}
        {!isLoading && totalPages > 1 && (
          <div className="flex justify-center mt-10 mb-6 gap-2">
            <button 
              disabled={page === 1}
              onClick={() => handlePageChange(page - 1)}
              className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium"
            >
              Previous
            </button>
            
            <div className="flex gap-1 items-center mx-2">
              {[...Array(totalPages)].map((_, i) => {
                const pageNum = i + 1;
                // Show a few pages around current, plus first and last
                if (
                  pageNum === 1 || 
                  pageNum === totalPages || 
                  (pageNum >= page - 1 && pageNum <= page + 1)
                ) {
                  return (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      className={`w-9 h-9 flex items-center justify-center rounded text-sm font-medium transition-colors ${
                        page === pageNum 
                          ? 'bg-primary text-white' 
                          : 'border border-gray-300 hover:bg-gray-50 text-gray-700'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                }
                
                // Show ellipsis if there's a gap
                if (
                  (pageNum === 2 && page > 3) || 
                  (pageNum === totalPages - 1 && page < totalPages - 2)
                ) {
                  return <span key={pageNum} className="px-1 text-gray-500">...</span>;
                }
                
                return null;
              })}
            </div>

            <button 
              disabled={page === totalPages}
              onClick={() => handlePageChange(page + 1)}
              className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
