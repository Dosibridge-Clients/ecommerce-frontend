"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { backendAPI } from "@/services/backendAPI";
import { Search, ChevronLeft, ChevronRight, Plus, MoreHorizontal, Edit, Trash2, Loader2, Tags } from "lucide-react";
import { CategoryFormModal } from "@/components/dashboard/categories/CategoryFormModal";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";

export default function AdminCategoriesClient() {
  const { status } = useSession();
  const queryClient = useQueryClient();

  const ITEMS_PER_PAGE = 10;
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [currentPage, setCurrentPage] = useState(1);

  const { data: categoriesData, isLoading, isError, error } = useQuery({
    queryKey: ['admin-categories', currentPage, searchQuery, sortBy],
    queryFn: async () => {
      const params: Record<string, any> = {
        page: currentPage,
        page_size: ITEMS_PER_PAGE,
      };
      if (searchQuery) params.search = searchQuery;
      if (sortBy) params.ordering = sortBy;
      
      const data = await backendAPI.getCategories(params);
      return data;
    },
    enabled: status === "authenticated",
  });

  const categoriesRaw = categoriesData?.results || (Array.isArray(categoriesData) ? categoriesData : []);
  const totalItems = categoriesData?.count || categoriesRaw.length || 0;
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);
  const categories = Array.isArray(categoriesData) 
    ? categoriesRaw.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE)
    : categoriesRaw;

  // State moved above

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<any>(null);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, sortBy]);

  // Local filtering and sorting mapped to backend API

  const openCreateModal = () => {
    setEditingCategory(null);
    setIsModalOpen(true);
  };

  const openEditModal = (category: any) => {
    setEditingCategory(category);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-serif font-bold tracking-tight text-gray-900 dark:text-white">Categories</h1>
          <p className="text-neutral-500 mt-2 uppercase tracking-widest text-xs font-medium">Manage product categories</p>
        </div>
        <button 
          onClick={openCreateModal}
          className="bg-emerald-500 text-black px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-emerald-400 transition-all duration-300 shadow-[0_0_20px_rgba(16,185,129,0.2)] hover:shadow-[0_0_25px_rgba(16,185,129,0.4)]"
        >
          <Plus size={18} strokeWidth={2.5} /> Add Category
        </button>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between bg-white dark:bg-[#111] border border-gray-200 dark:border-white/5 p-4 rounded-2xl">
        <div className="flex flex-wrap items-center gap-4 w-full">
          <div className="relative w-full sm:w-96">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search size={16} className="text-neutral-500" />
            </div>
            <input 
              type="text" 
              placeholder="Search categories..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-white/5 focus:border-emerald-500/50 text-sm rounded-xl block w-full pl-9 p-2 transition-colors focus:outline-none focus:ring-1 focus:ring-emerald-500/50 text-gray-900 dark:text-white placeholder-neutral-500"
            />
          </div>

          <select 
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-white/5 focus:border-emerald-500/50 text-sm rounded-xl px-3 p-2 transition-colors focus:outline-none focus:ring-1 focus:ring-emerald-500/50 text-gray-900 dark:text-white sm:ml-auto"
          >
            <option value="name">Sort: Name A-Z</option>
            <option value="-name">Sort: Name Z-A</option>
            <option value="-created_at">Sort: Newest First</option>
            <option value="created_at">Sort: Oldest First</option>
          </select>
        </div>
      </div>

      <div className="bg-white dark:bg-[#111] shadow-2xl border border-gray-200 dark:border-white/5 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto relative min-h-[300px]">

          {isError && (
            <div className="absolute inset-0 flex items-center justify-center bg-white dark:bg-[#111]/50 z-10 backdrop-blur-sm">
              <p className="text-rose-500 font-bold text-center">
                Error loading categories.<br/>
                <span className="text-xs font-normal opacity-80">{error?.message}</span>
              </p>
            </div>
          )}

          <table className="w-full text-sm text-left">
            <thead className="text-[10px] uppercase tracking-widest bg-gray-50 dark:bg-[#141414]/50 text-neutral-500 border-b border-gray-200 dark:border-white/5">
              <tr>
                <th className="px-8 py-5 font-semibold">Category</th>
                <th className="px-8 py-5 font-semibold">Description</th>
                <th className="px-8 py-5 font-semibold">Date Created</th>
                <th className="px-8 py-5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-white/5 text-gray-600 dark:text-neutral-300">
              {categories && categories.map((category: any) => (
                <tr key={category.id} className="hover:bg-gray-50 dark:hover:bg-white/[0.02] transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-500 shrink-0 overflow-hidden">
                        {category.image || category.image_url ? (
                          <img src={category.image || category.image_url} alt={category.name} className="h-full w-full object-cover" />
                        ) : (
                          <Tags size={14} />
                        )}
                      </div>
                      <div>
                        <div className="font-bold text-base text-gray-900 dark:text-white group-hover:text-emerald-400 transition-colors">
                          {category.name}
                        </div>
                        <div className="text-xs text-neutral-500 mt-0.5 font-mono">
                          /{category.slug}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-5 max-w-xs">
                    <p className="text-sm text-gray-500 dark:text-neutral-400 truncate">
                      {category.description || <span className="italic opacity-50">No description</span>}
                    </p>
                  </td>
                  <td className="px-8 py-5 text-xs text-neutral-500 uppercase tracking-widest">
                    {new Date(category.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-8 py-5 text-right">
                    <button 
                      onClick={() => openEditModal(category)}
                      className="h-8 w-8 rounded-md bg-gray-100 dark:bg-white/5 text-gray-500 dark:text-neutral-400 hover:text-gray-900 dark:text-white hover:bg-gray-200 dark:bg-white/10 flex items-center justify-center transition-colors inline-flex"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {!isLoading && (!categories || categories.length === 0) && (
                <tr>
                  <td colSpan={4} className="px-8 py-16 text-center text-neutral-500">
                    <div className="flex flex-col items-center justify-center">
                      <p className="text-base font-medium">No categories found.</p>
                      <p className="text-xs mt-1">Try creating a new one.</p>
                    </div>
                  </td>
                </tr>
              )}
              {isLoading && (
                <tr>
                  <td colSpan={4} className="px-8 py-16 text-center">
                    <div className="flex justify-center items-center">
                      <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between bg-white dark:bg-[#111] border border-gray-200 dark:border-white/5 p-4 rounded-2xl">
          <p className="text-sm text-gray-500 dark:text-neutral-400">
            Showing <span className="text-white font-medium">{((currentPage - 1) * ITEMS_PER_PAGE) + 1}</span> to <span className="text-white font-medium">{Math.min(currentPage * ITEMS_PER_PAGE, totalItems)}</span> of <span className="text-white font-medium">{totalItems}</span> results
          </p>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-2 rounded-lg bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-white/5 text-gray-500 dark:text-neutral-400 hover:text-gray-900 dark:text-white hover:bg-gray-100 dark:bg-white/5 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft size={18} />
            </button>
            <span className="text-sm text-white px-4">
              Page {currentPage} of {totalPages}
            </span>
            <button 
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-2 rounded-lg bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-white/5 text-gray-500 dark:text-neutral-400 hover:text-gray-900 dark:text-white hover:bg-gray-100 dark:bg-white/5 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}

      {/* Modal */}
      <CategoryFormModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        category={editingCategory} 
      />
    </div>
  );
}
