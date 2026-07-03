'use client';

import { useCartStore } from "@/store/cart";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetClose } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ShoppingBag, Trash2, Plus, Minus, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export function CartSheet() {
  const [mounted, setMounted] = useState(false);
  const { items, removeItem, updateQuantity, getCartTotal, getCartCount } = useCartStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Prevent hydration mismatch
  if (!mounted) {
    return (
      <button className="relative p-2 text-foreground hover:text-primary transition-colors">
        <ShoppingBag className="h-5 w-5 stroke-[1.5]" />
        <span className="sr-only">Cart</span>
      </button>
    );
  }

  const itemCount = getCartCount();
  const cartTotal = getCartTotal();

  return (
    <Sheet>
      <SheetTrigger
        render={
          <button className="relative p-2 text-foreground hover:text-primary transition-colors rounded-full hover:bg-muted/50" />
        }
      >
        <ShoppingBag className="h-5 w-5 stroke-[1.5]" />
        {itemCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 h-5 w-5 rounded-full bg-emerald-700 text-white flex items-center justify-center text-[10px] font-bold leading-none pointer-events-none">
            {itemCount > 9 ? '9+' : itemCount}
          </span>
        )}
        <span className="sr-only">Cart ({itemCount})</span>
      </SheetTrigger>

      <SheetContent className="w-full sm:max-w-[420px] flex flex-col bg-background border-l border-border/40 p-0">
        <SheetHeader className="border-b border-border/40 px-6 py-6">
          <SheetTitle className="font-serif text-2xl tracking-tight text-foreground">
            Your Bag
            <span className="ml-2 text-muted-foreground font-light text-lg">({itemCount})</span>
          </SheetTitle>
        </SheetHeader>

        {/* Items List */}
        <div className="flex-1 overflow-y-auto py-4 px-6">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full space-y-4 text-center py-16">
              <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center">
                <ShoppingBag className="h-8 w-8 text-muted-foreground" />
              </div>
              <p className="text-foreground font-serif text-lg">Your bag is empty</p>
              <p className="text-muted-foreground font-light text-sm max-w-[200px]">
                Add items from our collection to get started.
              </p>
              <SheetClose
                render={<Link href="/products" className="mt-2 inline-flex items-center justify-center h-11 px-8 bg-foreground text-background hover:bg-foreground/90 uppercase tracking-widest text-xs font-medium transition-colors" />}
              >
                Shop Now
              </SheetClose>
            </div>
          ) : (
            <div className="space-y-6 py-2">
              {items.map((item) => (
                <div key={item.id} className="flex gap-4 pb-6 border-b border-border/40 last:border-0 group">
                  {/* Product Image */}
                  <div className="relative w-20 h-28 bg-muted shrink-0 overflow-hidden">
                    <img
                      src={item.image || "https://images.unsplash.com/photo-1591369822096-ffd140ec948f?auto=format&fit=crop&w=200&q=80"}
                      alt={item.name}
                      className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>

                  {/* Product Details */}
                  <div className="flex flex-1 flex-col justify-between py-1">
                    <div className="flex justify-between items-start">
                      <div className="flex-1 pr-2">
                        <h3 className="font-serif text-base leading-tight">{item.name}</h3>
                        <p className="text-muted-foreground font-light text-sm mt-1">
                          ${Number(item.price).toFixed(2)}
                        </p>
                        {item.color && (
                          <p className="text-xs text-muted-foreground mt-1">
                            {item.color.name}{item.size ? ` / ${item.size.name}` : ''}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="h-7 w-7 flex items-center justify-center text-muted-foreground hover:text-destructive transition-colors shrink-0"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {/* Quantity Controls + Item Total */}
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center border border-border/40 h-8">
                        <button
                          className="w-8 h-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                        <button
                          className="w-8 h-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="text-sm font-medium">
                        ${(Number(item.price) * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer: Summary + CTA */}
        {items.length > 0 && (
          <div className="border-t border-border/40 px-6 py-6 space-y-4 bg-muted/20">
            <div className="flex justify-between items-center">
              <span className="uppercase tracking-widest text-xs font-medium text-muted-foreground">Subtotal</span>
              <span className="font-serif text-xl font-bold">${Number(cartTotal).toFixed(2)}</span>
            </div>
            <p className="text-xs text-muted-foreground font-light">Shipping &amp; taxes calculated at checkout.</p>
            <div className="space-y-3">
              <SheetClose
                render={
                  <Link
                    href="/checkout"
                    className="flex w-full h-12 items-center justify-center bg-emerald-800 text-white hover:bg-emerald-900 uppercase tracking-widest text-xs font-medium transition-colors gap-2"
                  />
                }
              >
                Checkout <ArrowRight className="w-4 h-4" />
              </SheetClose>
              <SheetClose
                render={
                  <Link
                    href="/cart"
                    className="flex w-full h-12 items-center justify-center border border-border/40 text-foreground hover:bg-muted uppercase tracking-widest text-xs font-medium transition-colors"
                  />
                }
              >
                View Full Cart
              </SheetClose>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
