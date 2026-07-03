"use client";

import React from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Truck, ShieldCheck, MapPin, Clock, Info } from "lucide-react";

export default function ShippingPage() {
  return (
    <main className="min-h-screen bg-[#f8f9fa] flex flex-col font-sans">
      <Header />

      <div className="flex-grow container mx-auto px-4 md:px-0 max-w-[950px] py-12">
        {/* Title */}
        <div className="text-center max-w-xl mx-auto mb-16">
          <h1 className="text-4xl font-bold text-gray-900 tracking-tight font-serif mb-4">Shipping & Delivery</h1>
          <p className="text-gray-500 text-sm leading-relaxed">
            All details about our shipping rates, delivery timelines, carrier networks, and handling practices.
          </p>
        </div>

        {/* Content Section */}
        <div className="space-y-12">
          
          {/* Main Delivery rates */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-[0_4px_16px_rgba(0,0,0,0.01)] flex gap-4">
              <div className="p-3.5 bg-blue-50 text-blue-600 rounded-xl shrink-0 h-fit">
                <MapPin size={22} />
              </div>
              <div className="space-y-2">
                <h3 className="font-bold text-gray-900 text-base">Inside Dhaka</h3>
                <p className="text-gray-500 text-sm leading-relaxed">
                  We offer home delivery service inside Dhaka metropolitan areas via our designated in-house couriers.
                </p>
                <div className="text-gray-900 text-sm font-bold pt-1">
                  Delivery Charge: 60 BDT
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-[0_4px_16px_rgba(0,0,0,0.01)] flex gap-4">
              <div className="p-3.5 bg-purple-50 text-purple-600 rounded-xl shrink-0 h-fit">
                <Truck size={22} />
              </div>
              <div className="space-y-2">
                <h3 className="font-bold text-gray-900 text-base">Outside Dhaka</h3>
                <p className="text-gray-500 text-sm leading-relaxed">
                  For locations outside Dhaka, we deliver packages via authorized third-party courier services (e.g. Steadfast, SA Paribahan, Sundarban).
                </p>
                <div className="text-gray-900 text-sm font-bold pt-1">
                  Delivery Charge: 120 BDT
                </div>
              </div>
            </div>
          </div>

          {/* Delivery Timelines */}
          <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-[0_4px_20px_rgba(0,0,0,0.015)]">
            <h2 className="text-xl font-bold text-gray-900 font-serif mb-6 flex items-center gap-2">
              <Clock size={20} className="text-gray-600" />
              Delivery Timelines
            </h2>
            <div className="space-y-6 text-sm text-gray-600 leading-relaxed">
              <p>
                DosiShop processes and dispatches orders daily (excluding public holidays and Fridays). Please refer to the timelines below:
              </p>
              <div className="border border-gray-100 rounded-xl overflow-hidden">
                <div className="grid grid-cols-3 bg-gray-50 font-bold p-3 border-b border-gray-100 text-gray-800">
                  <div>Region</div>
                  <div>Delivery Method</div>
                  <div>Estimated Time</div>
                </div>
                <div className="grid grid-cols-3 p-3 border-b border-gray-100">
                  <div className="font-semibold text-gray-900">Dhaka City</div>
                  <div>Home Delivery</div>
                  <div>1 – 2 Business Days</div>
                </div>
                <div className="grid grid-cols-3 p-3">
                  <div className="font-semibold text-gray-900">Outside Dhaka</div>
                  <div>Courier Office / Home Delivery</div>
                  <div>3 – 5 Business Days</div>
                </div>
              </div>
              <div className="flex gap-2 bg-blue-50 border border-blue-100 p-4 rounded-xl text-blue-900">
                <Info size={16} className="shrink-0 mt-0.5" />
                <span className="text-xs">
                  <strong>Note:</strong> During seasonal campaigns, weather disruptions, or high-volume sales, delivery timelines may extend slightly. We appreciate your patience.
                </span>
              </div>
            </div>
          </div>

          {/* Safe Packaging & Rules */}
          <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-[0_4px_20px_rgba(0,0,0,0.015)] space-y-6">
            <h2 className="text-xl font-bold text-gray-900 font-serif flex items-center gap-2">
              <ShieldCheck size={20} className="text-gray-600" />
              Packaging & Insurance
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-gray-500 leading-relaxed">
              <div className="space-y-2">
                <h3 className="font-bold text-gray-900 text-sm">Secure Wrap</h3>
                <p>We pack all fragile and electronic items using multi-layered bubble wraps and custom cardboard boxes to avoid transport damage.</p>
              </div>
              <div className="space-y-2">
                <h3 className="font-bold text-gray-900 text-sm">Delivery Verification</h3>
                <p>Ensure you verify the parcel condition before signing/accepting. If the seal is broken or the box is heavily damaged, decline the package.</p>
              </div>
              <div className="space-y-2">
                <h3 className="font-bold text-gray-900 text-sm">Campaign Shipping</h3>
                <p>Free shipping eligibility is calculated automatically during checkout. Promotion rules apply to subtotal thresholds.</p>
              </div>
            </div>
          </div>

        </div>
      </div>

      <Footer />
    </main>
  );
}
