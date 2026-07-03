import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function FeaturedCategories() {
  const categories = [
    {
      name: "Apparel",
      image: "https://images.unsplash.com/photo-1591369822096-ffd140ec948f?auto=format&fit=crop&w=600&q=80",
      link: "/products?category=apparel"
    },
    {
      name: "Home Decor",
      image: "https://images.unsplash.com/photo-1583847268964-b28e50bc15be?auto=format&fit=crop&w=600&q=80",
      link: "/products?category=home-decor"
    },
    {
      name: "Accessories",
      image: "https://images.unsplash.com/photo-1584916201218-f4242ceb4809?auto=format&fit=crop&w=600&q=80",
      link: "/products?category=accessories"
    }
  ];

  return (
    <section className="py-24 px-4 md:px-8 max-w-[1400px] mx-auto bg-background">
      <div className="flex flex-col md:flex-row justify-between items-end mb-16">
        <div className="space-y-4">
          <h2 className="text-3xl md:text-5xl font-serif font-bold tracking-tight text-foreground">
            Shop by Category
          </h2>
          <div className="w-16 h-0.5 bg-primary"></div>
        </div>
        <Link href="/categories" className="group flex items-center text-sm font-medium hover:text-primary transition-colors mt-6 md:mt-0 uppercase tracking-widest text-muted-foreground">
          View All <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-2" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {categories.map((cat, i) => (
          <Link key={i} href={cat.link} className="group relative aspect-[3/4] overflow-hidden bg-muted">
            <div className="absolute inset-0 bg-black/10 group-hover:bg-black/40 transition-colors duration-500 z-10" />
            <img 
              src={cat.image} 
              alt={cat.name} 
              className="object-cover w-full h-full transition-transform duration-1000 group-hover:scale-105" 
            />
            <div className="absolute bottom-0 left-0 w-full p-8 z-20 flex justify-between items-end">
              <h3 className="text-2xl font-serif text-white font-medium">{cat.name}</h3>
              <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
                <ArrowRight className="text-white w-4 h-4" />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
