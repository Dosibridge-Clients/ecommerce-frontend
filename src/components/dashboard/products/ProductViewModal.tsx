"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useProductStore } from "@/store/productStore";
import { X, Box, Tag, DollarSign, Activity } from "lucide-react";

export function ProductViewModal() {
  const { isViewOpen, activeProduct, closeView } = useProductStore();

  if (!isViewOpen || !activeProduct) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-200 dark:border-white/5 flex justify-between items-center bg-gray-50 dark:bg-gray-100 dark:bg-white/5/30 shrink-0">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Product Details</h2>
            <button onClick={closeView} className="text-neutral-500 hover:text-gray-900 dark:text-neutral-400 dark:hover:text-white transition-colors">
              <X size={20} />
            </button>
          </div>

          {/* Body */}
          <div className="p-6 overflow-y-auto custom-scrollbar flex-1 space-y-6">
            <div className="flex flex-col sm:flex-row gap-6">
              {/* Image */}
              <div className="w-full sm:w-48 h-48 rounded-xl bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/5 overflow-hidden shrink-0 flex items-center justify-center">
                {activeProduct.image_url ? (
                  <img src={activeProduct.image_url} alt={activeProduct.name} className="w-full h-full object-cover" />
                ) : (
                  <Box className="w-12 h-12 text-neutral-600" />
                )}
              </div>
              
              {/* Core Info */}
              <div className="space-y-4 flex-1">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{activeProduct.name}</h3>
                  <div className="flex items-center gap-2">
                    <span className="bg-emerald-500/10 text-emerald-500 text-xs px-2 py-0.5 rounded border border-emerald-500/20 font-medium">
                      {activeProduct.category?.name || "Uncategorized"}
                    </span>
                    {activeProduct.is_active ? (
                      <span className="bg-emerald-500/10 text-emerald-500 text-xs px-2 py-0.5 rounded border border-emerald-500/20 font-medium">Active</span>
                    ) : (
                      <span className="bg-neutral-500/10 text-neutral-400 text-xs px-2 py-0.5 rounded border border-neutral-500/20 font-medium">Draft</span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-100 dark:bg-white/5 rounded-lg p-3 border border-gray-200 dark:border-white/5 flex items-center gap-3">
                    <div className="bg-white/5 p-2 rounded-md"><DollarSign size={16} className="text-emerald-500"/></div>
                    <div>
                      <p className="text-[10px] text-neutral-500 font-bold uppercase">Price</p>
                      <p className="text-sm font-bold text-gray-900 dark:text-white">${parseFloat(activeProduct.price).toFixed(2)}</p>
                    </div>
                  </div>
                  <div className="bg-gray-100 dark:bg-white/5 rounded-lg p-3 border border-gray-200 dark:border-white/5 flex items-center gap-3">
                    <div className="bg-white/5 p-2 rounded-md"><Box size={16} className="text-amber-500"/></div>
                    <div>
                      <p className="text-[10px] text-neutral-500 font-bold uppercase">Stock</p>
                      <p className="text-sm font-bold text-gray-900 dark:text-white">{activeProduct.stock} units</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="bg-gray-100 dark:bg-white/5 rounded-xl p-5 border border-gray-200 dark:border-white/5">
              <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Tag size={16} className="text-neutral-500" /> Description
              </h4>
              <p className="text-sm text-neutral-400 leading-relaxed whitespace-pre-wrap">
                {activeProduct.description || "No description provided."}
              </p>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-100 dark:bg-white/5 rounded-xl p-5 border border-gray-200 dark:border-white/5">
                <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-1">Created At</h4>
                <p className="text-sm text-neutral-400">
                  {new Date(activeProduct.created_at).toLocaleDateString()}
                </p>
              </div>
              <div className="bg-gray-100 dark:bg-white/5 rounded-xl p-5 border border-gray-200 dark:border-white/5">
                <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-1">Updated At</h4>
                <p className="text-sm text-neutral-400">
                  {new Date(activeProduct.updated_at).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
