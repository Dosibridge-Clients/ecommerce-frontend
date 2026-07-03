"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useProductStore } from "@/store/productStore";
import { productAPI } from "@/services/productAPI";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { AlertTriangle, Loader2, X } from "lucide-react";

export function ProductDeleteModal() {
  const { data: session } = useSession();
  const queryClient = useQueryClient();
  
  const { isDeleteOpen, activeProduct, closeDelete } = useProductStore();

  const deleteMutation = useMutation({
    mutationFn: async (product: any) => {
      const token = (session as any)?.accessToken;
      if (!token) throw new Error("No token");
      return await productAPI.deleteProduct(product.slug || product.id, token);
    },
    onMutate: async (product: any) => {
      closeDelete();
      await queryClient.cancelQueries({ queryKey: ['products'] });
      
      queryClient.setQueriesData({ queryKey: ['products'] }, (old: any) => {
        if (!old) return old;
        const items = old.results || old;
        if (!Array.isArray(items)) return old;
        const newItems = items.filter((p: any) => p.id !== product?.id);
        if (old.results) {
          return { ...old, results: newItems, count: Math.max(0, old.count - 1) };
        }
        return newItems;
      });

      return {};
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (error: any) => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      alert("Failed to delete product: " + (error.response?.data?.detail || error.message));
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    }
  });

  if (!isDeleteOpen || !activeProduct) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-white dark:bg-[#111] border border-rose-500/20 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden flex flex-col"
        >
          <div className="p-6 text-center flex flex-col items-center">
            <div className="w-16 h-16 bg-rose-500/10 rounded-full flex items-center justify-center mb-4 border border-rose-500/20 text-rose-500">
              <AlertTriangle size={32} />
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Delete Product?</h2>
            <p className="text-sm text-neutral-400 mb-6">
              Are you sure you want to delete <span className="font-bold text-gray-900 dark:text-white">"{activeProduct.name}"</span>? This action cannot be undone.
            </p>
            
            <div className="flex w-full gap-3">
              <button 
                onClick={closeDelete}
                className="flex-1 bg-gray-100 dark:bg-white/5 hover:bg-white/5 border border-gray-200 dark:border-white/5 text-gray-900 dark:text-white px-4 py-2.5 rounded-xl font-medium transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={() => deleteMutation.mutate(activeProduct)}
                disabled={deleteMutation.isPending}
                className="flex-1 bg-rose-500 hover:bg-rose-600 text-gray-900 dark:text-white px-4 py-2.5 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              >
                {deleteMutation.isPending ? <Loader2 className="animate-spin" size={18} /> : null}
                Delete
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
