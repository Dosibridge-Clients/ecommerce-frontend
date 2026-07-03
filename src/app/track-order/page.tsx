"use client";

import React, { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { backendAPI } from "@/services/backendAPI";
import { Search, Package, Clock, Truck, CheckCircle2, AlertTriangle, Calendar, CreditCard, Loader2 } from "lucide-react";

export default function TrackOrderPage() {
  const [orderId, setOrderId] = useState("");
  const [email, setEmail] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [searched, setSearched] = useState(false);
  const [orderData, setOrderData] = useState<any>(null);
  const [errorText, setErrorText] = useState("");

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderId.trim() || !email.trim()) return;

    setIsSearching(true);
    setSearched(false);
    setErrorText("");
    setOrderData(null);

    try {
      const allOrders = await backendAPI.getOrders();
      const found = allOrders.find(
        (o: any) => 
          String(o.id).toLowerCase() === orderId.trim().toLowerCase() &&
          String(o.user?.email).toLowerCase() === email.trim().toLowerCase()
      );

      if (found) {
        setOrderData(found);
      } else {
        setErrorText("Order not found. Please verify the Order ID and Email Address.");
      }
    } catch (err) {
      console.error("Order tracking error:", err);
      setErrorText("An error occurred while tracking your order. Please try again.");
    } finally {
      setIsSearching(false);
      setSearched(true);
    }
  };

  const getStatusStep = (status: string) => {
    const s = status.toLowerCase();
    if (s === 'pending') return 1;
    if (s === 'processing') return 2;
    if (s === 'shipped') return 3;
    if (s === 'delivered') return 4;
    return 1; // Fallback or cancelled
  };

  const statusStep = orderData ? getStatusStep(orderData.status) : 1;
  const isCancelled = orderData && orderData.status.toLowerCase() === 'cancelled';

  return (
    <main className="min-h-screen bg-[#f8f9fa] flex flex-col font-sans">
      <Header />

      <div className="flex-grow container mx-auto px-4 md:px-0 max-w-[800px] py-12">
        
        {/* Title */}
        <div className="text-center max-w-xl mx-auto mb-12">
          <h1 className="text-4xl font-bold text-gray-900 tracking-tight font-serif mb-4">Track Your Order</h1>
          <p className="text-gray-500 text-sm leading-relaxed">
            Check the shipping status of your parcel. Enter the unique Order ID from your receipt invoice and your billing email address below.
          </p>
        </div>

        {/* Tracking Input Card */}
        <div className="bg-white p-6 md:p-8 rounded-2xl border border-gray-100 shadow-[0_10px_40px_rgba(0,0,0,0.02)] mb-8">
          <form onSubmit={handleTrack} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1.5">
                <label htmlFor="order-id" className="block text-xs font-semibold text-gray-700">Order ID *</label>
                <input
                  id="order-id"
                  type="text"
                  required
                  placeholder="e.g. ORD-1000"
                  value={orderId}
                  onChange={(e) => setOrderId(e.target.value)}
                  className="w-full bg-white border border-gray-200 focus:border-black text-sm rounded-xl p-3 focus:outline-none transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="email" className="block text-xs font-semibold text-gray-700">Billing Email *</label>
                <input
                  id="email"
                  type="email"
                  required
                  placeholder="e.g. customer@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white border border-gray-200 focus:border-black text-sm rounded-xl p-3 focus:outline-none transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSearching}
              className="bg-black hover:bg-gray-800 text-white font-bold px-8 py-3.5 rounded-xl text-xs tracking-wider flex items-center justify-center gap-2 transition-colors disabled:opacity-50 w-full md:w-auto"
            >
              {isSearching ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  SEARCHING SYSTEM...
                </>
              ) : (
                <>
                  <Search size={16} />
                  TRACK ORDER
                </>
              )}
            </button>
          </form>
        </div>

        {/* Tracking Status Result */}
        {searched && orderData && (
          <div className="bg-white p-6 md:p-8 rounded-2xl border border-gray-100 shadow-[0_10px_45px_rgba(0,0,0,0.03)] space-y-8 animate-fade-in">
            
            {/* Order Brief Info */}
            <div className="flex flex-wrap items-center justify-between border-b border-gray-100 pb-6 gap-4">
              <div>
                <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Tracking Order</span>
                <h2 className="text-2xl font-bold text-gray-900 mt-1">{orderData.id}</h2>
              </div>
              <div className="flex gap-4 text-sm">
                <div>
                  <div className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Order Date</div>
                  <div className="font-semibold text-gray-800 mt-0.5 flex items-center gap-1.5">
                    <Calendar size={14} className="text-gray-400" />
                    {new Date(orderData.created_at).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    })}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Total Value</div>
                  <div className="font-bold text-gray-900 mt-0.5 flex items-center gap-1.5">
                    <CreditCard size={14} className="text-gray-400" />
                    ৳{parseFloat(orderData.total_price).toFixed(2)}
                  </div>
                </div>
              </div>
            </div>

            {/* Cancelled State */}
            {isCancelled ? (
              <div className="bg-rose-50 border border-rose-100 p-4 rounded-xl flex items-center gap-3 text-rose-900">
                <AlertTriangle size={20} className="shrink-0" />
                <span className="text-sm font-medium">This order was cancelled. Please contact our support team for details.</span>
              </div>
            ) : (
              /* Progress Tracker Chart */
              <div className="space-y-6">
                <h3 className="font-bold text-gray-900 text-sm">Shipment Stage</h3>
                
                {/* Horizontal Progress bar for desktop, vertical for mobile */}
                <div className="relative flex flex-col md:flex-row justify-between items-start md:items-center gap-8 md:gap-0">
                  {/* Progress Line */}
                  <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-100 -translate-y-1/2 hidden md:block z-0" />
                  <div 
                    className="absolute top-1/2 left-0 h-1 bg-emerald-500 -translate-y-1/2 hidden md:block z-0 transition-all duration-500" 
                    style={{ width: `${((statusStep - 1) / 3) * 100}%` }}
                  />

                  {/* Step 1: Placed */}
                  <div className="flex md:flex-col items-center gap-4 md:gap-2 z-10 w-full md:w-auto">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 font-bold text-sm shrink-0 transition-colors ${
                      statusStep >= 1 ? 'bg-emerald-500 border-emerald-500 text-white shadow-[0_0_12px_rgba(16,185,129,0.3)]' : 'bg-white border-gray-200 text-gray-400'
                    }`}>
                      <Clock size={16} />
                    </div>
                    <div className="text-left md:text-center">
                      <div className="font-bold text-xs text-gray-900">Order Placed</div>
                      <div className="text-[10px] text-gray-400 mt-0.5">Approved & confirmed</div>
                    </div>
                  </div>

                  {/* Step 2: Processing */}
                  <div className="flex md:flex-col items-center gap-4 md:gap-2 z-10 w-full md:w-auto">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 font-bold text-sm shrink-0 transition-colors ${
                      statusStep >= 2 ? 'bg-emerald-500 border-emerald-500 text-white shadow-[0_0_12px_rgba(16,185,129,0.3)]' : 'bg-white border-gray-200 text-gray-400'
                    }`}>
                      <Package size={16} />
                    </div>
                    <div className="text-left md:text-center">
                      <div className="font-bold text-xs text-gray-900">Processing</div>
                      <div className="text-[10px] text-gray-400 mt-0.5">Packing items in warehouse</div>
                    </div>
                  </div>

                  {/* Step 3: Shipped */}
                  <div className="flex md:flex-col items-center gap-4 md:gap-2 z-10 w-full md:w-auto">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 font-bold text-sm shrink-0 transition-colors ${
                      statusStep >= 3 ? 'bg-emerald-500 border-emerald-500 text-white shadow-[0_0_12px_rgba(16,185,129,0.3)]' : 'bg-white border-gray-200 text-gray-400'
                    }`}>
                      <Truck size={16} />
                    </div>
                    <div className="text-left md:text-center">
                      <div className="font-bold text-xs text-gray-900">Shipped</div>
                      <div className="text-[10px] text-gray-400 mt-0.5">Handed over to carrier</div>
                    </div>
                  </div>

                  {/* Step 4: Delivered */}
                  <div className="flex md:flex-col items-center gap-4 md:gap-2 z-10 w-full md:w-auto">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 font-bold text-sm shrink-0 transition-colors ${
                      statusStep >= 4 ? 'bg-emerald-500 border-emerald-500 text-white shadow-[0_0_12px_rgba(16,185,129,0.3)]' : 'bg-white border-gray-200 text-gray-400'
                    }`}>
                      <CheckCircle2 size={16} />
                    </div>
                    <div className="text-left md:text-center">
                      <div className="font-bold text-xs text-gray-900">Delivered</div>
                      <div className="text-[10px] text-gray-400 mt-0.5">Successfully received</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Items inside Order */}
            <div className="space-y-4 pt-6 border-t border-gray-100">
              <h3 className="font-bold text-gray-900 text-sm">Order Items</h3>
              <div className="divide-y divide-gray-100">
                {orderData.order_items && orderData.order_items.map((item: any) => (
                  <div key={item.id} className="py-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gray-50 border border-gray-100 rounded-lg overflow-hidden flex items-center justify-center p-1 shrink-0">
                        {item.product_image ? (
                          <img src={item.product_image} alt={item.product_name} className="w-full h-full object-contain" />
                        ) : (
                          <Package size={20} className="text-gray-400" />
                        )}
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900 text-sm">{item.product_name}</h4>
                        <div className="text-xs text-gray-400 mt-0.5">Qty: {item.quantity}</div>
                      </div>
                    </div>
                    <div className="font-semibold text-gray-900 text-sm">
                      ৳{parseFloat(item.subtotal).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {searched && errorText && (
          <div className="bg-rose-50 border border-rose-100 p-6 rounded-2xl flex items-start gap-4 text-rose-950 animate-fade-in">
            <AlertTriangle size={22} className="text-rose-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h3 className="font-bold text-base">Tracking Unsuccessful</h3>
              <p className="text-rose-800 text-sm leading-relaxed">{errorText}</p>
            </div>
          </div>
        )}

      </div>

      <Footer />
    </main>
  );
}
