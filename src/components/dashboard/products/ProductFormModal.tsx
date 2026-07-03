"use client";

import React, { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useProductStore } from "@/store/productStore";
import { productAPI } from "@/services/productAPI";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { backendAPI } from "@/services/backendAPI";
import { Loader2, Save, X, ImageIcon, Upload } from "lucide-react";

export function ProductFormModal() {
  const { data: session } = useSession();
  const queryClient = useQueryClient();

  const { isFormOpen, formMode, activeProduct, closeForm } = useProductStore();

  const [formData, setFormData] = useState({
    name: "",
    category_name: "",
    price: "",
    stock: "100",
    description: "",
    is_active: true,
  });

  // Separate state for image
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: categories } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: async () => await backendAPI.getCategories(),
    enabled: isFormOpen,
  });

  // Populate form on edit
  useEffect(() => {
    if (isFormOpen && formMode === 'edit' && activeProduct) {
      setFormData({
        name: activeProduct.name || "",
        category_name: activeProduct.category?.name || "",
        price: activeProduct.price?.toString() || "",
        stock: activeProduct.stock?.toString() || "100",
        description: activeProduct.description || "",
        is_active: activeProduct.is_active ?? true,
      });
      setImageFile(null);
      // Show existing image
      const existingImage = activeProduct.image_url || activeProduct.image || "";
      setImagePreview(existingImage);
    } else if (isFormOpen && formMode === 'add') {
      setFormData({
        name: "", category_name: "", price: "", stock: "100",
        description: "", is_active: true
      });
      setImageFile(null);
      setImagePreview("");
    }
  }, [isFormOpen, formMode, activeProduct]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const saveMutation = useMutation({
    mutationFn: async (vars: { formMode: string, activeProduct: any, formData: any, imageFile: any, imagePreview?: string | null }) => {
      const token = (session as any)?.accessToken;
      if (!token) throw new Error("No token");

      const payload: any = {
        name: vars.formData.name,
        price: parseFloat(vars.formData.price) || 0,
        stock: parseInt(vars.formData.stock, 10) || 0,
        description: vars.formData.description,
        is_active: vars.formData.is_active,
        category_name: vars.formData.category_name || "General",
      };

      if (vars.imageFile) {
        payload.imageFile = vars.imageFile;
      }

      if (vars.formMode === 'edit') {
        return await productAPI.updateProduct(vars.activeProduct.id, payload, token);
      } else {
        return await productAPI.createProduct(payload, token);
      }
    },
    onMutate: async (vars: any) => {
      closeForm();
      const payload = {
        name: vars.formData.name,
        price: parseFloat(vars.formData.price) || 0,
        stock: parseInt(vars.formData.stock, 10) || 0,
        description: vars.formData.description,
        is_active: vars.formData.is_active,
        category: { name: vars.formData.category_name || "General" }
      };

      await queryClient.cancelQueries({ queryKey: ['products'] });

      queryClient.setQueriesData({ queryKey: ['products'] }, (old: any) => {
        if (!old) return old;
        const items = old.results || old;
        if (!Array.isArray(items)) return old;
        
        if (vars.formMode === 'edit') {
          const newItems = items.map((p: any) => 
            (p.id === vars.activeProduct?.id) ? { ...p, ...payload, image_url: vars.imagePreview || p.image_url } : p
          );
          return old.results ? { ...old, results: newItems } : newItems;
        } else {
          const newItems = [{
            id: Math.random(),
            slug: payload.name.toLowerCase().replace(/\s+/g, '-'),
            image_url: vars.imagePreview || null,
            created_at: new Date().toISOString(),
            ...payload
          }, ...items];
          return old.results ? { ...old, results: newItems, count: old.count + 1 } : newItems;
        }
      });

      return {}; // Rollback can be tricky across all queries, relying on invalidate on error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (error: any, variables, context: any) => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      const detail = error.response?.data
        ? JSON.stringify(error.response.data)
        : error.message;
      alert("Failed to save: " + detail);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    }
  });

  if (!isFormOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-200 dark:border-white/5 flex justify-between items-center bg-gray-50 dark:bg-gray-100 dark:bg-white/5/30 shrink-0">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              {formMode === 'add' ? 'Add New Product' : 'Edit Product'}
            </h2>
            <button onClick={closeForm} className="text-neutral-500 hover:text-gray-900 dark:text-neutral-400 dark:hover:text-white transition-colors">
              <X size={20} />
            </button>
          </div>

          {/* Body */}
          <div className="p-6 overflow-y-auto custom-scrollbar flex-1 space-y-6">

            <div className="bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/5 rounded-xl p-5">
              <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-4">Core Details</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-neutral-400 mb-1.5">Product Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Samsung Galaxy S24"
                    className="w-full bg-black border border-gray-200 dark:border-white/5 focus:border-emerald-500/50 rounded-lg px-3 py-2 text-sm text-gray-900 dark:text-white outline-none placeholder:text-neutral-600"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-neutral-400 mb-1.5">Category</label>
                    <select
                      value={formData.category_name}
                      onChange={(e) => setFormData({ ...formData, category_name: e.target.value })}
                      className="w-full bg-black border border-gray-200 dark:border-white/5 focus:border-emerald-500/50 rounded-lg px-3 py-2 text-sm text-gray-900 dark:text-white outline-none"
                    >
                      <option value="">Select Category</option>
                      {(Array.isArray(categories) ? categories : ((categories as any)?.results || []))?.map((c: any) => (
                        <option key={c.id || c.name} value={c.name}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-neutral-400 mb-1.5">Price (৳)</label>
                    <input
                      type="number"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      placeholder="0.00"
                      className="w-full bg-black border border-gray-200 dark:border-white/5 focus:border-emerald-500/50 rounded-lg px-3 py-2 text-sm text-gray-900 dark:text-white outline-none placeholder:text-neutral-600"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-neutral-400 mb-1.5">Stock Quantity</label>
                    <input
                      type="number"
                      value={formData.stock}
                      onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                      className="w-full bg-black border border-gray-200 dark:border-white/5 focus:border-emerald-500/50 rounded-lg px-3 py-2 text-sm text-gray-900 dark:text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-neutral-400 mb-1.5">Status</label>
                    <select
                      value={formData.is_active ? "true" : "false"}
                      onChange={(e) => setFormData({ ...formData, is_active: e.target.value === "true" })}
                      className="w-full bg-black border border-gray-200 dark:border-white/5 focus:border-emerald-500/50 rounded-lg px-3 py-2 text-sm text-gray-900 dark:text-white outline-none"
                    >
                      <option value="true">Active</option>
                      <option value="false">Draft</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/5 rounded-xl p-5">
              <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-4">Description & Media</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-neutral-400 mb-1.5">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={4}
                    placeholder="Product description..."
                    className="w-full bg-black border border-gray-200 dark:border-white/5 focus:border-emerald-500/50 rounded-lg px-3 py-2 text-sm text-gray-900 dark:text-white outline-none resize-none placeholder:text-neutral-600"
                  />
                </div>

                {/* Image Upload */}
                <div>
                  <label className="block text-xs font-medium text-neutral-400 mb-1.5 flex items-center gap-1.5">
                    <ImageIcon size={14} /> Product Image (uploads to Cloudinary)
                  </label>

                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-gray-200 dark:border-white/10 hover:border-emerald-500/40 rounded-xl p-6 cursor-pointer transition-colors group flex flex-col items-center justify-center gap-2 min-h-[120px] relative"
                  >
                    {imagePreview ? (
                      <>
                        { }
                        <img
                          src={imagePreview}
                          alt="Preview"
                          className="max-h-40 max-w-full object-contain rounded-lg"
                        />
                        <span className="text-xs text-neutral-500 mt-1">Click to change image</span>
                      </>
                    ) : (
                      <>
                        <Upload size={24} className="text-neutral-600 group-hover:text-emerald-500 transition-colors" />
                        <span className="text-sm text-neutral-500 group-hover:text-neutral-300 transition-colors">
                          Click to upload image
                        </span>
                        <span className="text-xs text-neutral-600">PNG, JPG, WEBP up to 10MB</span>
                      </>
                    )}
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />

                  {imageFile && (
                    <p className="text-xs text-emerald-400 mt-2 flex items-center gap-1">
                      ✓ {imageFile.name} selected — will upload to Cloudinary on save
                    </p>
                  )}
                </div>
              </div>
            </div>

          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-gray-200 dark:border-white/5 bg-gray-50 dark:bg-gray-100 dark:bg-white/5/30 flex justify-end gap-3 shrink-0">
            <button
              onClick={closeForm}
              className="px-4 py-2 rounded-lg text-sm font-medium text-neutral-400 hover:text-gray-900 dark:text-white hover:bg-white/5 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => saveMutation.mutate({ formMode, activeProduct, formData, imageFile, imagePreview })}
              disabled={saveMutation.isPending}
              className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-black px-6 py-2 rounded-lg font-bold text-sm transition-colors shadow-[0_0_15px_rgba(16,185,129,0.2)] hover:shadow-[0_0_20px_rgba(16,185,129,0.4)] disabled:opacity-50"
            >
              {saveMutation.isPending ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
              {saveMutation.isPending
                ? (imageFile ? 'Uploading to Cloudinary...' : 'Saving...')
                : (formMode === 'add' ? 'Save Product' : 'Update Product')}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
