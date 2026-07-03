"use client";

import React from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { RotateCcw, ShieldAlert, Award, FileText, CheckCircle } from "lucide-react";

export default function ReturnsPage() {
  return (
    <main className="min-h-screen bg-[#f8f9fa] flex flex-col font-sans">
      <Header />

      <div className="flex-grow container mx-auto px-4 md:px-0 max-w-[950px] py-12">
        {/* Title */}
        <div className="text-center max-w-xl mx-auto mb-16">
          <h1 className="text-4xl font-bold text-gray-900 tracking-tight font-serif mb-4">Returns & Exchanges</h1>
          <p className="text-gray-500 text-sm leading-relaxed">
            Our straightforward guidelines for requesting product exchanges, refunds, and returns within our 7-day policy.
          </p>
        </div>

        {/* Content Section */}
        <div className="space-y-12">
          
          {/* Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-[0_4px_16px_rgba(0,0,0,0.01)] space-y-3">
              <div className="p-3 bg-red-50 text-red-600 rounded-xl w-fit">
                <RotateCcw size={20} />
              </div>
              <h3 className="font-bold text-gray-900 text-sm">7-Day Return Policy</h3>
              <p className="text-gray-500 text-xs leading-relaxed">
                If your purchase is damaged, defective, or mismatching, you can claim a return or exchange request within 7 days.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-[0_4px_16px_rgba(0,0,0,0.01)] space-y-3">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-xl w-fit">
                <ShieldAlert size={20} />
              </div>
              <h3 className="font-bold text-gray-900 text-sm">Valid Return Reasons</h3>
              <p className="text-gray-500 text-xs leading-relaxed">
                Valid reasons include damaged on arrival, package seal issues, product malfunction, wrong items, or missing parts.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-[0_4px_16px_rgba(0,0,0,0.01)] space-y-3">
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl w-fit">
                <Award size={20} />
              </div>
              <h3 className="font-bold text-gray-900 text-sm">Refund Guarantee</h3>
              <p className="text-gray-500 text-xs leading-relaxed">
                Approved returns will receive refunds back to the customer's original payment method or store wallet credits.
              </p>
            </div>
          </div>

          {/* Refund policy detail */}
          <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-[0_4px_20px_rgba(0,0,0,0.015)] space-y-6">
            <h2 className="text-xl font-bold text-gray-900 font-serif flex items-center gap-2">
              <FileText size={20} className="text-gray-600" />
              Return Conditions
            </h2>
            <div className="text-sm text-gray-600 space-y-4 leading-relaxed">
              <p>
                To ensure a successful return process, the product must satisfy the following conditions:
              </p>
              <ul className="space-y-3 text-gray-500 list-none pl-0">
                <li className="flex items-start gap-2.5">
                  <CheckCircle size={16} className="text-emerald-500 mt-0.5 shrink-0" />
                  <span>The item must be in its original packaging, complete with user manuals, warranty cards, tags, and all bundled accessories.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle size={16} className="text-emerald-500 mt-0.5 shrink-0" />
                  <span>The product must be unused, unwashed, and free of any physical damage or modifications since delivery.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle size={16} className="text-emerald-500 mt-0.5 shrink-0" />
                  <span>Returns must include the original invoice receipt or order number voucher received inside the parcel.</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Refund steps */}
          <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-[0_4px_20px_rgba(0,0,0,0.015)] space-y-6">
            <h2 className="text-xl font-bold text-gray-900 font-serif">Refund Timelines & Processing</h2>
            <div className="text-sm text-gray-600 space-y-4 leading-relaxed">
              <p>
                Once we receive the returned item, it will go through a quality control checking process (takes 1-2 business days). If approved:
              </p>
              <div className="border border-gray-100 rounded-xl overflow-hidden">
                <div className="grid grid-cols-2 bg-gray-50 font-bold p-3 border-b border-gray-100 text-gray-800">
                  <div>Payment Method</div>
                  <div>Estimated Refund Processing Time</div>
                </div>
                <div className="grid grid-cols-2 p-3 border-b border-gray-100">
                  <div className="font-semibold text-gray-900">Mobile Financial Services (bKash/Nagad)</div>
                  <div>2 – 3 Business Days</div>
                </div>
                <div className="grid grid-cols-2 p-3 border-b border-gray-100">
                  <div className="font-semibold text-gray-900">Card Payments (Visa/Mastercard)</div>
                  <div>5 – 7 Business Days</div>
                </div>
                <div className="grid grid-cols-2 p-3">
                  <div className="font-semibold text-gray-900">Cash on Delivery (COD)</div>
                  <div>Refunded via Mobile Wallet (MFS) in 2-3 Days</div>
                </div>
              </div>
              <p className="text-xs text-gray-400">
                * Note: Processing times are defined by the partner banks or payment gateways, and DosiShop has no direct control over banking clearance cycles.
              </p>
            </div>
          </div>

        </div>
      </div>

      <Footer />
    </main>
  );
}
