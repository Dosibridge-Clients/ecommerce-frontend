import Link from "next/link";
import { Button } from "@/components/ui/button";

export function HeroEdc() {
  return (
    <section className="relative w-full h-[80vh] flex items-center bg-zinc-950 overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        { }
        <img
          src="https://images.unsplash.com/photo-1590740924976-189f70281b37?auto=format&fit=crop&w=1920&q=80"
          alt="Everyday Carry Gear"
          className="w-full h-full object-cover opacity-40 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/80 to-transparent" />
      </div>

      {/* Content */}
      <div className="relative z-10 px-6 md:px-12 lg:px-24 max-w-7xl mx-auto w-full">
        <div className="max-w-2xl space-y-6">
          <span className="inline-block text-orange-500 font-bold uppercase tracking-[0.2em] text-sm mb-2">
            New Arrivals
          </span>
          <h1 className="text-5xl md:text-7xl font-extrabold text-white tracking-tight leading-tight">
            PREPARE FOR <br /> ANYTHING.
          </h1>
          <p className="text-zinc-300 text-lg md:text-xl font-light max-w-lg leading-relaxed">
            Premium tactical gear and everyday carry essentials designed for durability and performance.
          </p>
          <div className="pt-6 flex flex-wrap gap-4">
            <Button
              render={<Link href="/products" />}
              size="lg"
              className="bg-orange-600 hover:bg-orange-700 text-white h-14 px-8 rounded-none font-semibold tracking-wide uppercase transition-colors"
            >
              Shop Gear
            </Button>
            <Button
              render={<Link href="/products?category=knives" />}
              size="lg"
              variant="outline"
              className="bg-transparent border-zinc-500 text-white hover:bg-zinc-800 hover:text-white h-14 px-8 rounded-none font-semibold tracking-wide uppercase transition-colors"
            >
              View Knives
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
