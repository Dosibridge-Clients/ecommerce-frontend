import Link from 'next/link';

// Using placeholder images that represent the categories well
const VIBE_CATEGORIES = [
  { id: 1, name: 'Laptop', slug: 'laptops', image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&q=80&w=200&h=200' },
  { id: 2, name: 'Mechanical Keyboard', slug: 'keyboards', image: 'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&q=80&w=200&h=200' },
  { id: 3, name: 'Gaming Headset', slug: 'headphones', image: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&q=80&w=200&h=200' },
  { id: 4, name: 'Gaming Mouse', slug: 'mouse', image: 'https://images.unsplash.com/photo-1527814050087-379381547339?auto=format&fit=crop&q=80&w=200&h=200' },
  { id: 5, name: 'Smart Watch', slug: 'smart-watches', image: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&q=80&w=200&h=200' },
  { id: 6, name: 'Monitor', slug: 'monitors', image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&q=80&w=200&h=200' },
  { id: 7, name: 'TWS', slug: 'tws', image: 'https://images.unsplash.com/photo-1590658268037-6f140166258c?auto=format&fit=crop&q=80&w=200&h=200' },
  { id: 8, name: 'Router', slug: 'routers', image: 'https://images.unsplash.com/photo-1644319409540-348df804d9e0?auto=format&fit=crop&q=80&w=200&h=200' },
];

export default function Categories({ categories }: { categories?: any[] }) {
  const displayCategories = categories && categories.length > 0 ? categories : VIBE_CATEGORIES;

  return (
    <div className="w-full bg-white py-8">
      <div className="container mx-auto px-4 max-w-[1400px]">

        <div className="grid grid-cols-4 md:grid-cols-8 gap-4 md:gap-6">
          {displayCategories.map((category) => (
            <Link
              href={`/products?category=${category.slug}`}
              key={category.id}
              className="flex flex-col items-center group cursor-pointer"
            >
              {/* Circular Icon Container */}
              <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 lg:w-[120px] lg:h-[120px] relative rounded-full mb-3 flex items-center justify-center transition-transform duration-300 group-hover:-translate-y-2 group-hover:shadow-lg bg-gradient-to-br from-[#0a5cff] to-[#044bb6] p-1">
                <div className="w-full h-full rounded-full overflow-hidden bg-white relative">
                  { }
                  <img
                    src={category.image_url || category.image || 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&q=80&w=200&h=200'}
                    alt={category.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    loading="lazy"
                  />
                </div>
              </div>

              <span className="text-center text-xs sm:text-sm font-medium text-gray-800 group-hover:text-[#044bb6] transition-colors leading-tight max-w-[100px]">
                {category.name}
              </span>
            </Link>
          ))}
        </div>

        {/* Daily Deals Banner */}
        <div className="mt-12 w-full h-[60px] md:h-[80px] bg-gradient-to-r from-[#033fa1] via-[#044bb6] to-[#e6d855] rounded flex items-center px-6 md:px-10 overflow-hidden relative shadow-sm">
          <h2 className="text-white font-black text-2xl md:text-3xl italic tracking-widest uppercase z-10 drop-shadow-md transform -skew-x-12">
            DAILY DEALS
          </h2>
          <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-[#ffd739]/30 to-transparent"></div>
        </div>

      </div>
    </div>
  );
}
