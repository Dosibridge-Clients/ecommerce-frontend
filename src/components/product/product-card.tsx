import Link from "next/link";
import { AddToCartButton } from "@/components/product/add-to-cart-button";

export function ProductCard({ product: p }: { product: any }) {
  return (
    <div className="group flex flex-col justify-between">
      <div className="space-y-4">
        <Link href={`/products/${p.slug || p.id}`} className="block relative aspect-[4/5] bg-muted overflow-hidden">
          <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity z-10" />
          <img 
            src={p.image_url || 'https://via.placeholder.com/600x800?text=No+Image'} 
            alt={p.name} 
            className="object-cover w-full h-full transition-transform duration-700 group-hover:scale-105" 
          />
        </Link>
        <div className="space-y-1">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            {p.category?.name || 'Category'}
          </span>
          <Link href={`/products/${p.slug || p.id}`}>
            <h3 className="font-serif text-lg leading-tight text-foreground group-hover:text-primary transition-colors">{p.name}</h3>
          </Link>
          <p className="text-foreground font-medium text-sm mt-2">${parseFloat(p.price).toFixed(2)}</p>
        </div>
      </div>
      <div className="mt-6">
        <AddToCartButton product={{
          id: p.id,
          name: p.name,
          price: p.price,
          image: p.image_url
        }} />
      </div>
    </div>
  );
}
