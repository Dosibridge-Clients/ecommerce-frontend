"use client";

import React, { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { ChevronDown, ChevronUp, HelpCircle, Truck, RotateCcw, CreditCard, ShoppingBag } from "lucide-react";

interface FAQItem {
  question: string;
  answer: string;
}

interface FAQCategory {
  title: string;
  icon: React.ReactNode;
  items: FAQItem[];
}

export default function FAQPage() {
  const [openIndex, setOpenIndex] = useState<string | null>(null);

  const toggleFAQ = (catIdx: number, itemIdx: number) => {
    const key = `${catIdx}-${itemIdx}`;
    setOpenIndex(openIndex === key ? null : key);
  };

  const faqCategories: FAQCategory[] = [
    {
      title: "Ordering & Products",
      icon: <ShoppingBag size={20} />,
      items: [
        {
          question: "How do I place an order on DosiShop?",
          answer: "To place an order, browse our collection, click on the product you wish to purchase, select quantity, and click 'Add to Cart'. Go to your Cart page and click 'Proceed to Checkout'. Fill in your details and payment method to complete the order."
        },
        {
          question: "Are the products authentic and original?",
          answer: "Yes, DosiShop only sources products directly from official manufacturers or authorized distributors. We guarantee 100% authenticity for all items listed on our platform."
        },
        {
          question: "Can I cancel or modify my order after placing it?",
          answer: "Orders can be modified or cancelled within 2 hours of placement. Please contact our support team immediately at support@dosishop.com with your Order ID."
        }
      ]
    },
    {
      title: "Shipping & Delivery",
      icon: <Truck size={20} />,
      items: [
        {
          question: "What are your delivery charges?",
          answer: "We offer standard delivery for 60 BDT inside Dhaka, and 120 BDT outside Dhaka. Free shipping is available for all orders over 2,500 BDT."
        },
        {
          question: "How long will it take to get my package?",
          answer: "Deliveries inside Dhaka typically take 1 to 2 business days. For locations outside Dhaka, deliveries take 3 to 5 business days."
        },
        {
          question: "Do you ship internationally?",
          answer: "Currently, DosiShop only ships to addresses within Bangladesh. We are looking forward to expanding international delivery services in the future."
        }
      ]
    },
    {
      title: "Returns & Exchanges",
      icon: <RotateCcw size={20} />,
      items: [
        {
          question: "What is your return policy?",
          answer: "We support a hassle-free 7-day return policy. If you receive a damaged, defective, or incorrect product, you can request a return or exchange within 7 days of delivery."
        },
        {
          question: "How do I request a refund?",
          answer: "To request a refund, go to your Profile order history or email returns@dosishop.com with your order details and photos of the item. Once approved, refunds are processed within 5-7 business days."
        }
      ]
    },
    {
      title: "Payments & Accounts",
      icon: <CreditCard size={20} />,
      items: [
        {
          question: "What payment options do you support?",
          answer: "We accept Cash on Delivery (COD), Mobile Banking (bKash, Nagad, Rocket), and major credit/debit cards during online checkout."
        },
        {
          question: "Is my payment information secure?",
          answer: "Absolutely. We use industry-standard SSL encryption and secure payment gateways. DosiShop never stores your card credentials or PIN codes on our servers."
        }
      ]
    }
  ];

  return (
    <main className="min-h-screen bg-[#f8f9fa] flex flex-col font-sans">
      <Header />

      <div className="flex-grow container mx-auto px-4 md:px-0 max-w-[900px] py-12">
        {/* Title */}
        <div className="text-center max-w-xl mx-auto mb-12">
          <h1 className="text-4xl font-bold text-gray-900 tracking-tight font-serif mb-4">Frequently Asked Questions</h1>
          <p className="text-gray-500 text-sm leading-relaxed">
            Find quick answers to common questions about shopping, shipping, refunds, and account management at DosiShop.
          </p>
        </div>

        {/* FAQ Accordions */}
        <div className="space-y-10">
          {faqCategories.map((category, catIdx) => (
            <div key={catIdx} className="space-y-4">
              {/* Category Header */}
              <div className="flex items-center gap-2 text-gray-900 border-b border-gray-200 pb-3">
                <div className="text-gray-700">{category.icon}</div>
                <h2 className="text-xl font-bold font-serif">{category.title}</h2>
              </div>

              {/* Category Questions */}
              <div className="space-y-3">
                {category.items.map((item, itemIdx) => {
                  const key = `${catIdx}-${itemIdx}`;
                  const isOpen = openIndex === key;
                  return (
                    <div 
                      key={itemIdx} 
                      className="bg-white rounded-xl border border-gray-100 shadow-[0_2px_8px_rgba(0,0,0,0.01)] overflow-hidden transition-all duration-300"
                    >
                      <button
                        onClick={() => toggleFAQ(catIdx, itemIdx)}
                        className="w-full flex items-center justify-between p-5 text-left font-semibold text-gray-800 hover:text-black transition-colors"
                      >
                        <span className="flex items-center gap-3 pr-4">
                          <HelpCircle size={18} className="text-gray-400 shrink-0" />
                          {item.question}
                        </span>
                        {isOpen ? <ChevronUp size={18} className="text-gray-500" /> : <ChevronDown size={18} className="text-gray-500" />}
                      </button>

                      {isOpen && (
                        <div className="px-5 pb-5 text-gray-500 text-sm leading-relaxed border-t border-gray-50/50 pt-4">
                          {item.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      <Footer />
    </main>
  );
}
