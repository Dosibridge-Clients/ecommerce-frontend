import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/product/product-card";

export function TrendingProducts({ products }: { products: any[] }) {
  if (!products || products.length === 0) return null;

  return (
    <section className="py-24 px-4 md:px-8 max-w-[1400px] mx-auto border-t border-border/40 bg-background">
      <div className="flex flex-col md:flex-row justify-between items-end mb-16">
        <div className="space-y-4">
          <h2 className="text-3xl md:text-5xl font-serif font-bold tracking-tight text-foreground">
            Trending Now
          </h2>
          <div className="w-16 h-0.5 bg-primary"></div>
        </div>
        <Link href="/products" className="group flex items-center text-sm font-medium hover:text-primary transition-colors mt-6 md:mt-0 uppercase tracking-widest text-muted-foreground">
          View All <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-2" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
        {products.map((p: any) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}
