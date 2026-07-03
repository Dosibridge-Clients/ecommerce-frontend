import Link from "next/link";
import { ArrowRight } from "lucide-react";

const categories = [
  {
    name: "Knives",
    slug: "knives",
    image: "https://images.unsplash.com/photo-1585834884279-d19e0b8cc12c?auto=format&fit=crop&w=600&q=80",
    itemCount: 42,
  },
  {
    name: "Flashlights",
    slug: "flashlights",
    image: "https://images.unsplash.com/photo-1520697960301-44755a90d8be?auto=format&fit=crop&w=600&q=80",
    itemCount: 18,
  },
  {
    name: "Multi-tools",
    slug: "multi-tools",
    image: "https://images.unsplash.com/photo-1586522074360-1e5f8845fc88?auto=format&fit=crop&w=600&q=80",
    itemCount: 24,
  },
  {
    name: "Wallets & Bags",
    slug: "wallets-bags",
    image: "https://images.unsplash.com/photo-1621508643801-1b9134a6fb7b?auto=format&fit=crop&w=600&q=80",
    itemCount: 36,
  },
];

export function CategoryGridEdc() {
  return (
    <section className="py-24 px-4 md:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-end mb-12">
        <div className="space-y-2">
          <h2 className="text-3xl md:text-4xl font-black tracking-tight text-zinc-900 dark:text-white uppercase">
            Essential Gear Categories
          </h2>
          <div className="w-20 h-1 bg-orange-600"></div>
        </div>
        <Link
          href="/products"
          className="group flex items-center text-sm font-bold hover:text-orange-600 text-zinc-500 dark:text-zinc-400 transition-colors mt-6 md:mt-0 uppercase tracking-widest"
        >
          View All Categories
          <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-2" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {categories.map((category) => (
          <Link
            key={category.slug}
            href={`/products?category=${category.slug}`}
            className="group relative h-72 sm:h-80 md:h-96 w-full overflow-hidden block bg-zinc-900"
          >
            {/* Background Image */}
            { }
            <img
              src={category.image}
              alt={category.name}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-70 group-hover:opacity-100"
            />
            {/* Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent transition-opacity duration-300 group-hover:opacity-80"></div>
            
            {/* Content */}
            <div className="absolute bottom-0 left-0 p-6 w-full flex justify-between items-end">
              <div>
                <h3 className="text-xl font-bold text-white uppercase tracking-wider">
                  {category.name}
                </h3>
                <p className="text-orange-500 text-sm font-semibold mt-1">
                  {category.itemCount} Items
                </p>
              </div>
              <div className="bg-white/10 backdrop-blur-md p-2 text-white group-hover:bg-orange-600 transition-colors">
                <ArrowRight className="w-5 h-5" />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
