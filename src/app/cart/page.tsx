"use client";

import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useDosiCartStore } from '@/store/useDosiCartStore';
import { Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function CartPage() {
  const { items, removeItem, updateQuantity, getCartTotal, clearCart } = useDosiCartStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const cartItems = Array.isArray(items) ? items : [];

  if (!mounted) {
    return null;
  }

  return (
    <main className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Header />
      
      <div className="flex-grow container mx-auto px-4 md:px-0 max-w-[1200px] py-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-8 uppercase tracking-wider">Shopping Cart</h1>

        {cartItems.length === 0 ? (
          <div className="border border-gray-200 p-16 text-center flex flex-col items-center max-w-2xl mx-auto">
            <h2 className="text-2xl text-gray-800 mb-4 font-bold">Your cart is currently empty.</h2>
            <p className="text-gray-500 mb-8">Before proceed to checkout you must add some products to your shopping cart. You will find a lot of interesting products on our "Shop" page.</p>
            <Link href="/" className="bg-primary hover:bg-blue-700 text-white font-bold px-10 py-4 text-sm tracking-widest transition-colors">
              RETURN TO SHOP
            </Link>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Cart Items List */}
            <div className="flex-grow bg-white  p-6 md:p-8 shadow-sm border border-gray-100">
              <div className="hidden md:grid grid-cols-12 gap-4 pb-4 border-b border-gray-100 text-gray-400 font-semibold text-xs tracking-widest uppercase">
                <div className="col-span-5">Product</div>
                <div className="col-span-2 text-center">Price</div>
                <div className="col-span-2 text-center">Quantity</div>
                <div className="col-span-3 text-right pr-4">Subtotal</div>
              </div>

              <div className="divide-y divide-gray-50">
                {cartItems.filter(item => item && item.id).map((item) => (
                  <div key={item.id} className="flex flex-col md:grid md:grid-cols-12 gap-4 py-6 md:items-center group">
                    <div className="md:col-span-5 flex gap-4 md:gap-6 items-start md:items-center">

                      <Link href={`/product/${item.id}`} className="w-16 h-16 md:w-24 md:h-24 flex-shrink-0 bg-gray-50 rounded-xl p-2 block border border-gray-100 overflow-hidden group-hover:shadow-md transition-shadow">
                         { }
                        <img src={item.image} alt={item.title} className="w-full h-full object-contain mix-blend-multiply" />
                      </Link>
                      <div className="flex flex-col gap-1">
                        <Link href={`/product/${item.id}`} className="text-gray-800 font-semibold text-sm md:text-base hover:text-primary transition-colors line-clamp-2">
                          {item.title}
                        </Link>
                        <div className="text-primary font-medium md:hidden mt-1">
                          ৳{Number(item.price || 0).toFixed(2)}
                        </div>
                      </div>
                    </div>
                    
                    <div className="md:col-span-2 text-center text-gray-500 hidden md:block font-medium">
                      ৳{Number(item.price || 0).toFixed(2)}
                    </div>
                    
                    <div className="flex items-center justify-between md:col-span-2 md:justify-center mt-2 md:mt-0">
                      <div className="flex items-center bg-gray-50 rounded-full border border-gray-200 h-10 w-28 overflow-hidden">
                        <button 
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          className="w-8 h-full flex items-center justify-center text-gray-600 hover:bg-gray-200 hover:text-black transition-colors disabled:opacity-50"
                        >
                          -
                        </button>
                        <div className="flex-1 flex items-center justify-center text-sm font-semibold text-gray-800 bg-white h-full border-x border-gray-200">
                          {item.quantity}
                        </div>
                        <button 
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="w-8 h-full flex items-center justify-center text-gray-600 hover:bg-gray-200 hover:text-black transition-colors"
                        >
                          +
                        </button>
                      </div>
                      
                      {/* Mobile Delete Button */}
                      <button 
                        onClick={() => removeItem(item.id)}
                        className="text-gray-400 hover:text-red-500 transition-colors flex items-center gap-1 text-sm md:hidden"
                      >
                        <Trash2 size={16} /> <span className="sr-only">Remove</span>
                      </button>
                    </div>
                    
                    <div className="md:col-span-3 justify-end items-center gap-3 text-gray-900 font-bold hidden md:flex text-base pr-2">
                      <span className="truncate">৳{(Number(item.price || 0) * item.quantity).toFixed(2)}</span>
                      <button 
                        onClick={() => removeItem(item.id)}
                        className="text-gray-300 hover:text-red-500 hover:bg-red-50 transition-all w-9 h-9 flex items-center justify-center rounded-full flex-shrink-0"
                        title="Remove item"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-between items-center mt-6 pt-6 border-t border-gray-100">
                <Link href="/products" className="text-primary font-semibold text-sm hover:underline flex items-center gap-2 transition-colors">
                  &larr; Continue Shopping
                </Link>
                <button onClick={clearCart} className="text-red-500 bg-red-50 hover:bg-red-100 hover:shadow-sm px-5 py-2.5 rounded-lg font-semibold text-sm transition-all flex items-center gap-2">
                  <Trash2 size={16} />
                  Clear Cart
                </button>
              </div>
            </div>

            {/* Cart Totals */}
            <div className="w-full lg:w-[400px] flex-shrink-0">
              <div className="bg-white  p-8 shadow-sm border border-gray-100 sticky top-24">
                <h2 className="text-xl font-bold text-gray-900 mb-6 uppercase tracking-wider flex items-center gap-3">
                  <span className="w-1.5 h-6 bg-primary rounded-full inline-block"></span>
                  Cart Totals
                </h2>
                
                <div className="space-y-4">
                  <div className="flex justify-between py-4 border-b border-gray-100/60">
                    <span className="text-gray-500 font-medium">Subtotal</span>
                    <span className="text-gray-900 font-semibold">৳{getCartTotal().toFixed(2)}</span>
                  </div>
                  
                  <div className="py-4 border-b border-gray-100/60 flex justify-between items-start">
                    <span className="text-gray-500 font-medium">Shipping</span>
                    <div className="text-right">
                      <span className="text-emerald-600 font-semibold block mb-1">Free shipping</span>
                      <span className="text-gray-400 text-[11px] uppercase tracking-wider">Calculated at checkout</span>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-end pt-4 pb-6">
                    <span className="font-bold text-gray-900">Total</span>
                    <span className="font-bold text-primary text-3xl tracking-tight">৳{getCartTotal().toFixed(2)}</span>
                  </div>
                </div>
                
                <Link href="/checkout" className="flex items-center justify-center w-full bg-primary hover:bg-blue-700 text-white py-4  font-bold tracking-widest text-sm shadow-lg shadow-primary/30 hover:shadow-primary/50 hover:-translate-y-0.5 transition-all mt-2">
                  PROCEED TO CHECKOUT
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </main>
  );
}
