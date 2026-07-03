"use client";

import React, { useState, useEffect } from "react";
import { X, Loader2, Save, Trash2, AlertCircle, Upload } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { backendAPI } from "@/services/backendAPI";

interface CategoryFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  category?: any; // If provided, edit mode
}

export function CategoryFormModal({ isOpen, onClose, category }: CategoryFormModalProps) {
  const queryClient = useQueryClient();
  const isEditing = !!category;

  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (category) {
      setFormData({
        name: category.name || "",
        description: category.description || "",
      });
      setImageFile(null);
      setImagePreview(category.image_url || category.image || null);
    } else {
      setFormData({
        name: "",
        description: "",
      });
      setImageFile(null);
      setImagePreview(null);
    }
    setIsDeleting(false);
  }, [category, isOpen]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const mutation = useMutation({
    mutationFn: async (vars: { isEdit: boolean, slug?: string, data: typeof formData & { imageFile?: File | null } }) => {
      if (vars.isEdit) {
        return await backendAPI.updateCategory(vars.slug!, vars.data);
      } else {
        return await backendAPI.createCategory(vars.data);
      }
    },
    onMutate: async (vars) => {
      onClose();
      await queryClient.cancelQueries({ queryKey: ['admin-categories'] });
      
      queryClient.setQueriesData({ queryKey: ['admin-categories'] }, (old: any) => {
        if (!old) return old;
        const items = old.results || old;
        if (!Array.isArray(items)) return old;

        if (vars.isEdit) {
          const newItems = items.map((cat: any) => 
            cat.slug === vars.slug ? { ...cat, ...vars.data, image_url: imagePreview || cat.image_url } : cat
          );
          return old.results ? { ...old, results: newItems } : newItems;
        } else {
          const tempSlug = vars.data.name.toLowerCase().replace(/\s+/g, '-');
          const newCategory = {
            id: Math.random().toString(36).substr(2, 9),
            slug: tempSlug,
            name: vars.data.name,
            description: vars.data.description || '',
            image_url: imagePreview,
            created_at: new Date().toISOString()
          };
          const newItems = [newCategory, ...items];
          return old.results ? { ...old, results: newItems, count: old.count + 1 } : newItems;
        }
      });
    },
    onError: (err: any) => {
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      const detail = err.response?.data ? JSON.stringify(err.response.data) : err.message;
      alert("Failed to save category: " + detail);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (slug: string) => {
      return await backendAPI.deleteCategory(slug);
    },
    onMutate: async (slug: string) => {
      onClose();
      await queryClient.cancelQueries({ queryKey: ['admin-categories'] });
      
      queryClient.setQueriesData({ queryKey: ['admin-categories'] }, (old: any) => {
        if (!old) return old;
        const items = old.results || old;
        if (!Array.isArray(items)) return old;
        const newItems = items.filter((cat: any) => cat.slug !== slug);
        if (old.results) {
            return { ...old, results: newItems, count: Math.max(0, old.count - 1) };
        }
        return newItems;
      });
      return {};
    },
    onError: (err: any) => {
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      const detail = err.response?.data ? JSON.stringify(err.response.data) : err.message;
      alert("Failed to delete category: " + detail);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
    }
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-white/5 shrink-0 bg-gray-50 dark:bg-gray-100 dark:bg-white/5/30">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            {isEditing ? "Manage Category" : "Create New Category"}
          </h2>
          <button 
            onClick={onClose}
            className="text-neutral-500 hover:text-gray-900 dark:text-neutral-400 dark:hover:text-white transition-colors bg-gray-100 hover:bg-gray-200 dark:bg-white/5 dark:hover:bg-white/10 p-2 rounded-full"
          >
            <X size={20} />
          </button>
        </div>

        {!isDeleting ? (
          <>
            <div className="p-6 overflow-y-auto custom-scrollbar flex-1 space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-neutral-500">Category Name *</label>
                <input 
                  type="text" 
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/5 focus:border-emerald-500/50 rounded-xl p-3 text-gray-900 dark:text-white transition-colors focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                  placeholder="e.g. Electronics, Home & Kitchen"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-neutral-500">Category Image</label>
                <div className="flex items-center gap-4">
                  {imagePreview ? (
                    <div className="relative w-24 h-24 rounded-xl overflow-hidden border border-gray-200 dark:border-white/10 group shrink-0">
                      { }
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <button
                          type="button"
                          onClick={() => {
                            setImageFile(null);
                            setImagePreview(null);
                          }}
                          className="text-gray-900 dark:text-white bg-rose-500/80 p-1.5 rounded-lg hover:bg-rose-500 transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="w-24 h-24 rounded-xl border border-dashed border-white/20 bg-gray-100 dark:bg-white/5 flex flex-col items-center justify-center text-neutral-500 shrink-0">
                      <Upload size={24} className="mb-1 opacity-50" />
                    </div>
                  )}
                  <div className="flex-1">
                    <input
                      type="file"
                      accept="image/*"
                      id="category-image"
                      className="hidden"
                      onChange={handleImageChange}
                    />
                    <label
                      htmlFor="category-image"
                      className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-lg text-sm font-medium text-gray-900 dark:text-white hover:bg-white/5 transition-colors cursor-pointer"
                    >
                      <Upload size={16} />
                      Choose Image
                    </label>
                    <p className="text-xs text-neutral-500 mt-2">Recommended: Square image (e.g. 400x400px), Max 2MB.</p>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-neutral-500">Description</label>
                <textarea 
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/5 focus:border-emerald-500/50 rounded-xl p-3 text-gray-900 dark:text-white transition-colors focus:outline-none focus:ring-1 focus:ring-emerald-500/50 min-h-[100px]"
                  placeholder="Brief description of the category..."
                />
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 dark:border-white/5 shrink-0 bg-gray-50 dark:bg-gray-100 dark:bg-white/5/30 flex justify-between gap-3 items-center">
              {isEditing ? (
                <button 
                  type="button" 
                  onClick={() => setIsDeleting(true)}
                  className="px-4 py-2.5 rounded-xl bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 font-bold transition-colors flex items-center gap-2"
                >
                  <Trash2 size={18} />
                  Delete
                </button>
              ) : (
                <div /> // Placeholder to keep alignment
              )}
              <div className="flex gap-3">
                <button 
                  type="button" 
                  onClick={onClose}
                  className="px-6 py-2.5 rounded-xl border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white font-bold hover:bg-white/5 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="button"
                  disabled={mutation.isPending || !formData.name.trim()}
                  onClick={() => mutation.mutate({ isEdit: isEditing, slug: category?.slug, data: { ...formData, imageFile } })}
                  className="px-6 py-2.5 rounded-xl bg-emerald-500 text-black font-bold hover:bg-emerald-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_25px_rgba(16,185,129,0.4)]"
                >
                  {mutation.isPending ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                  {isEditing ? "Save Changes" : "Create Category"}
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="p-6 space-y-6">
            <div className="bg-rose-500/10 border border-rose-500/20 rounded-lg p-4 flex gap-3 text-rose-500">
              <AlertCircle className="h-6 w-6 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-base">Delete Category?</h4>
                <p className="text-sm mt-1 text-rose-500/80">
                  Are you sure you want to delete the category "{category?.name}"? Products in this category might be affected. This action cannot be undone.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <button 
                type="button" 
                onClick={() => setIsDeleting(false)}
                className="px-6 py-2.5 rounded-xl border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white font-bold hover:bg-white/5 transition-colors"
              >
                Cancel
              </button>
              <button 
                type="button"
                onClick={() => deleteMutation.mutate(category!.slug)}
                disabled={deleteMutation.isPending}
                className="px-6 py-2.5 rounded-xl bg-rose-600 text-gray-900 dark:text-white font-bold hover:bg-rose-700 transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                {deleteMutation.isPending ? <Loader2 size={18} className="animate-spin" /> : <Trash2 size={18} />}
                Yes, delete it
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
